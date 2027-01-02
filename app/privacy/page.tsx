import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  path: "/privacy",
  title: "Privacy policy | UrNextMove",
  description: "What UrNextMove collects, why, how long it is kept and how to ask for it to be removed.",
});

import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <div className="glass rounded-[18px] p-8">
        <h1 className="mb-3 font-display text-[40px] leading-[0.95] font-extrabold uppercase text-ink sm:text-5xl">Privacy <span className="font-serif font-normal normal-case italic text-teal">policy</span></h1>
        <p className="text-sm text-muted mb-2">Last updated: January 2027</p>
        <p className="text-sm text-ink-2 mb-8">UrNextMove is operated by Radiant Educations.</p>

        <div className="flex flex-col gap-6 text-ink-2 text-sm leading-relaxed">
          <section>
            <h2 className="mb-2 font-display text-[22px] leading-tight font-extrabold uppercase tracking-[0.01em] text-ink">1. Information We Collect</h2>
            <p>
              When you create a student account, we collect your name, email, phone number, and any profile
              details you choose to add (college, degree, skills, bio, resume, links). When you create a company
              account, we collect your company name, email, and any profile details you provide.
            </p>
          </section>

          <section>
            <h2 className="mb-2 font-display text-[22px] leading-tight font-extrabold uppercase tracking-[0.01em] text-ink">2. How We Use Your Information</h2>
            <p>
              We use your information to operate the Platform: to authenticate your account, display your profile
              to companies when you apply to an opportunity, process test and application submissions, and
              communicate with you about your account.
            </p>
          </section>

          <section>
            <h2 className="mb-2 font-display text-[22px] leading-tight font-extrabold uppercase tracking-[0.01em] text-ink">3. Who Can See Your Information</h2>
            <p>
              When you apply to an internship or job opportunity, your profile information and resume are shared
              with the company that posted it. Companies cannot see your information unless you apply, or as
              otherwise required for the Platform to function.
            </p>
          </section>

          <section>
            <h2 className="mb-2 font-display text-[22px] leading-tight font-extrabold uppercase tracking-[0.01em] text-ink">4. Data Storage</h2>
            <p>
              Your data is stored securely and is only accessible to authorized administrators for the purpose of
              operating and moderating the Platform.
            </p>
          </section>

          <section>
            <h2 className="mb-2 font-display text-[22px] leading-tight font-extrabold uppercase tracking-[0.01em] text-ink">5. Your Choices</h2>
            <p>
              You can update or correct your profile information at any time from your account settings. To
              request deletion of your account and associated data, please contact us.
            </p>
          </section>

          <section>
            <h2 className="mb-2 font-display text-[22px] leading-tight font-extrabold uppercase tracking-[0.01em] text-ink">6. Cookies</h2>
            <p>
              We use essential cookies to keep you logged in and to maintain your session. We do not use
              third-party advertising cookies. We count page visits with Vercel Web Analytics, without cookies, to see
              which pages are used.
            </p>
          </section>

          <section>
            <h2 className="mb-2 font-display text-[22px] leading-tight font-extrabold uppercase tracking-[0.01em] text-ink">7. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. We will post any changes on this page.
            </p>
          </section>

          <section>
            <h2 className="mb-2 font-display text-[22px] leading-tight font-extrabold uppercase tracking-[0.01em] text-ink">8. Contact</h2>
            <p>
              For privacy-related questions or data deletion requests, please reach out via our{" "}
              <Link href="/contact" className="text-teal-dark hover:underline">
                Contact page
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
