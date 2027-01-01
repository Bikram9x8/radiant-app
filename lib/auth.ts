import "dotenv/config";
import { randomBytes } from "crypto";
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

// "Continue with Google" exists only when both keys are set in the environment. The button itself is
// behind NEXT_PUBLIC_SHOW_GOOGLE_SIGNIN (lib/features.ts).
const googleKeys =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET }
    : null;

// Sent back to the login page when a Google email belongs to a company or admin account
export const GOOGLE_USE_EMAIL_LOGIN = "UseEmailLogin";

// Emails were saved as typed at sign-up, so a Google email is matched without caring about capitals
function findUserByEmail(email: string) {
  return prisma.user.findFirst({ where: { email: { equals: email, mode: "insensitive" } } });
}

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login", error: "/login" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({ where: { email: credentials.email } });
        if (!user) return null;

        const valid = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!valid) return null;

        if (user.status === "BLOCKED" || user.status === "REJECTED") return null;

        return { id: user.id, email: user.email, role: user.role, status: user.status };
      },
    }),
    ...(googleKeys ? [GoogleProvider(googleKeys)] : []),
  ],
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider !== "google") return true;

      // Only an email that Google has checked belongs to this person
      const email = profile?.email?.toLowerCase();
      const verified = (profile as { email_verified?: boolean } | undefined)?.email_verified === true;
      if (!email || !verified) return false;

      const existing = await findUserByEmail(email);
      if (existing) {
        // Google sign-in is for students only; company and admin accounts keep email and password
        if (existing.role !== "STUDENT") return `/login?error=${GOOGLE_USE_EMAIL_LOGIN}`;
        if (existing.status === "BLOCKED" || existing.status === "REJECTED") return false;
        return true;
      }

      // New student. passwordHash stays required: a hash of random bytes nobody knows, so this account
      // can't be opened with a password, only with Google.
      const passwordHash = await bcrypt.hash(randomBytes(32).toString("hex"), 10);
      await prisma.user.create({
        data: {
          email,
          passwordHash,
          role: "STUDENT",
          status: "APPROVED",
          emailVerified: new Date(),
          studentProfile: { create: { fullName: profile?.name ?? "" } },
        },
      });
      return true;
    },
    async jwt({ token, user, account }) {
      if (account?.provider === "google") {
        // id, role and status always come from our database, never from Google
        const dbUser = token.email ? await findUserByEmail(token.email) : null;
        if (dbUser) {
          token.id = dbUser.id;
          token.role = dbUser.role;
          token.status = dbUser.status;
        }
      } else if (user) {
        token.role = user.role;
        token.status = user.status;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        // Same values as before; the casts only tell TypeScript they are set (types/next-auth.d.ts)
        session.user.role = token.role as string;
        session.user.status = token.status as string;
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
