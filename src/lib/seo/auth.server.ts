import { createHash, timingSafeEqual } from "node:crypto";
export function passwordMatches(input: string, expected: string) {
  if (expected.length < 16) return false;
  return timingSafeEqual(
    createHash("sha256").update(input).digest(),
    createHash("sha256").update(expected).digest(),
  );
}
export function sessionConfig(secret: string, secure: boolean) {
  if (secret.length < 32) throw new Error("Administrator access is not configured.");
  return {
    password: secret,
    name: "aetheris-seo-admin",
    maxAge: 60 * 60 * 8,
    cookie: { httpOnly: true, secure, sameSite: "strict" as const, path: "/" },
  };
}
