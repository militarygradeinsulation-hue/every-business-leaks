import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { designExit, designResponse, isPrivateDesign, issueDesignCookie, designPinMatches } from "./private-design.server";

const original = '<!doctype html><html lang="en"><head></head><body><header>Existing header</header><main id="home" tabindex="-1"><section class="hero">Existing hero</section><section id="scan">Scan</section></main><script src="/forensics/app.js"></script></body></html>';
const session = "aetheris-seo-admin=example-opaque-session";
const base = "https://businessforensics.tech";
const request = (cookies = "", url = base + "/") => new Request(url, { headers: { cookie: cookies } });
const response = () => new Response(original, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public" } });
beforeEach(() => {
  process.env["SEO_SESSION_SECRET"] = "test-only-session-secret-0123456789";
  process.env["SEO_ADMIN_PASSWORD"] = "test-only-password-12345";
  process.env["PRIVATE_DESIGN_PIN"] = "3141";
});
afterEach(() => {
  delete process.env["SEO_SESSION_SECRET"];
  delete process.env["SEO_ADMIN_PASSWORD"];
  delete process.env["PRIVATE_DESIGN_PIN"];
});
describe("private design", () => {
  it("rejects incorrect or missing PIN and revokes cookies on rotation", () => {
    expect(designPinMatches("3141")).toBe(true);
    expect(designPinMatches("0000")).toBe(false);
    expect(() => issueDesignCookie(request(session), "0000")).toThrow();
    const signed = issueDesignCookie(request(session), "3141").split(";")[0]!;
    process.env["PRIVATE_DESIGN_PIN"] = "2718";
    expect(isPrivateDesign(request(session + "; " + signed))).toBe(false);
    delete process.env["PRIVATE_DESIGN_PIN"];
    expect(designPinMatches("3141")).toBe(false);
  });
  it("keeps public markup exactly unchanged", async () => {
    const r = await designResponse(request(), response());
    expect(await r.text()).toBe(original);
    expect(r.headers.get("vary")).toContain("Cookie");
  });
  it("requires signed mode AND matching admin cookie", () => {
    const signed = issueDesignCookie(request(session), "3141").split(";")[0]!;
    expect(isPrivateDesign(request(session + "; " + signed))).toBe(true);
    expect(isPrivateDesign(request(signed))).toBe(false);
    expect(isPrivateDesign(request("aetheris-seo-admin=other; " + signed))).toBe(false);
    expect(isPrivateDesign(request(session + "; " + signed.replace(/.$/, (c) => c === "0" ? "1" : "0")))).toBe(false);
  });
  it("blocks mode after admin configuration rotation", () => {
    const signed = issueDesignCookie(request(session), "3141").split(";")[0]!;
    process.env["SEO_ADMIN_PASSWORD"] = "rotated-test-password-123";
    expect(isPrivateDesign(request(session + "; " + signed))).toBe(false);
  });
  it("only transforms authorized marketing documents and never drops original scan", async () => {
    const signed = issueDesignCookie(request(session), "3141").split(";")[0]!;
    const r = await designResponse(request(session + "; " + signed), response());
    const body = await r.text();
    expect(body).toContain('data-private-design="true"');
    expect(body).toContain('id="ad-private-cover"');
    expect(body).toContain('id="scan"');
    expect(r.headers.get("cache-control")).toContain("no-store");
    expect(r.headers.get("x-robots-tag")).toContain("noindex");
    const admin = await designResponse(request(session + "; " + signed, base + "/admin/seo"), response());
    expect(await admin.text()).toBe(original);
  });
  it("rejects cross-origin exit and clears the mode on same-origin POST", () => {
    expect(designExit(new Request(base + "/__design/exit", {method:"POST",headers:{origin:"https://elsewhere.test"}})).status).toBe(403);
    const r = designExit(new Request(base + "/__design/exit", {method:"POST",headers:{origin:base}}));
    expect(r.status).toBe(303);
    expect(r.headers.get("set-cookie")).toContain("Max-Age=0");
  });
});
