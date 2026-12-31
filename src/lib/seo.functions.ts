import { createServerFn } from "@tanstack/react-start";
import { getRequest, useSession, setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { analysisInput } from "./seo/data";
import { passwordMatches, sessionConfig } from "./seo/auth.server";
import { runAnalysis } from "./seo/analysis.server";
import { designPinMatches, issueDesignCookie } from "@/site/forensics/private-design.server";

async function adminSession() {
  setResponseHeader("Cache-Control", "private, no-store");
  const secret = process.env["SEO_SESSION_SECRET"] ?? "";
  const secure = new URL(getRequest().url).protocol === "https:";
  return useSession<{ admin?: boolean; credentialHash?: string }>(sessionConfig(secret, secure));
}
async function fingerprint(password: string) {
  return Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password))),
  )
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
async function authorized() {
  const expected = process.env["SEO_ADMIN_PASSWORD"] ?? "";
  if (expected.length < 16) return false;
  const session = await adminSession();
  return (
    session.data.admin === true && session.data.credentialHash === (await fingerprint(expected))
  );
}
export const seoAccess = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "private, no-store");
  return { admin: await authorized() };
});
export const seoLogin = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ password: z.string().max(256) }).parse(d))
  .handler(async ({ data }) => {
    const expected = process.env["SEO_ADMIN_PASSWORD"] ?? "";
    if (expected.length < 16)
      throw new Error("Administrator password configuration needs to be refreshed.");
    if ((process.env["SEO_SESSION_SECRET"] ?? "").length < 32)
      throw new Error("Administrator session configuration needs to be refreshed.");
    if (!passwordMatches(data.password, expected)) return { ok: false };
    const session = await adminSession();
    await session.update({ admin: true, credentialHash: await fingerprint(expected) });
    return { ok: true };
  });
export const enablePrivateDesign = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ pin: z.string().regex(/^\d{4}$/) }).strict().parse(d))
  .handler(async ({ data }) => {
  const request = getRequest();
  if (request.headers.get("origin") !== new URL(request.url).origin)
    throw new Error("Invalid request origin.");
  if (!(await authorized())) throw new Error("Administrator sign-in required.");
  if (!designPinMatches(data.pin)) return { ok: false };
  setResponseHeader("Set-Cookie", issueDesignCookie(request, data.pin));
  return { ok: true };
});
export const seoLogout = createServerFn({ method: "POST" }).handler(async () => {
  await (await adminSession()).clear();
  return { ok: true };
});
export const analyzeSeo = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => analysisInput.parse(d))
  .handler(async ({ data }) => {
    if (!(await authorized())) throw new Error("Administrator sign-in required.");
    return runAnalysis(data);
  });
