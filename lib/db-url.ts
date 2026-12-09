// The database URL handed to pg (via @prisma/adapter-pg). pg-connection-string treats sslmode=prefer, require and
// verify-ca as aliases for verify-full, and prints a "SECURITY WARNING: The SSL modes 'prefer', 'require', and
// 'verify-ca' are treated as aliases for 'verify-full'…" on every new connection (it was in every Vercel request log).
// Writing sslmode=verify-full explicitly keeps exactly the current behaviour (TLS with full certificate and host
// checks) and stops the warning. Nothing is loosened: an URL with uselibpqcompat, sslmode=verify-full, disable or no
// sslmode at all is left exactly as it is. Pure; never logs the URL.
const ALIASES = new Set(["prefer", "require", "verify-ca"]);

export function secureDbUrl(url: string | undefined): string | undefined {
  if (!url) return url;
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return url; // not a URL pg would parse the same way: leave it alone
  }
  const mode = u.searchParams.get("sslmode");
  if (!mode || !ALIASES.has(mode.toLowerCase()) || u.searchParams.has("uselibpqcompat")) return url;
  u.searchParams.set("sslmode", "verify-full");
  return u.toString();
}
