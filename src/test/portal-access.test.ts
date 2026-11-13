import { beforeAll, afterAll, describe, expect, it, vi } from "vitest";
import { webcrypto } from "node:crypto";
import { handlePortalRequest } from "@/lib/portal-access.server";

const host = "https://test.example";
const settings = {
  PORTAL_ACCESS_CODE: "example-secure-code-not-for-production",
  PORTAL_SESSION_SECRET: "example-long-secret-for-automated-tests-only-2026",
};

function submit(code: string, ip: string): Request {
  return new Request(host + "/portal", {
    method: "POST",
    headers: {
      origin: host,
      "Content-Type": "application/x-www-form-urlencoded",
      "cf-connecting-ip": ip,
    },
    body: new URLSearchParams({ code }),
  });
}

beforeAll(() => vi.stubGlobal("crypto", webcrypto));
afterAll(() => vi.unstubAllGlobals());

describe("Private portal gate", () => {
  it("shows the code-entry form without requiring hosting environment secrets", async () => {
    const response = await handlePortalRequest(new Request(host + "/portal"), {});
    expect(response?.status).toBe(200);
    const page = await response?.text();
    expect(page).toContain('type="password"');
    expect(page).toContain("Unlock Portal");
    expect(page).not.toContain("not configured");
    expect(page).not.toContain("forensicai.technology");
  });

  it("rejects invalid offline codes and does not issue a session", async () => {
    const response = await handlePortalRequest(submit("incorrect-portal-access-phrase", "offline-invalid"), {});
    expect(response?.status).toBe(401);
    expect(response?.headers.get("Set-Cookie")).toBeNull();
    expect(await response?.text()).not.toContain("aetheriscommand.lovable.app");
  });

  it("does not reveal destination links before the code is supplied", async () => {
    const response = await handlePortalRequest(new Request(host + "/portal"), settings);
    const page = await response?.text();
    expect(response?.status).toBe(200);
    expect(page).toContain('type="password"');
    expect(page).not.toContain("forensicai.technology");
    expect(page).not.toContain("aetheriscommand.lovable.app");
    expect(response?.headers.get("Cache-Control")).toContain("no-store");
  });

  it("grants a signed, HTTP-only session for the correct code", async () => {
    const response = await handlePortalRequest(submit(settings.PORTAL_ACCESS_CODE, "portal-valid-user"), settings);
    expect(response?.status).toBe(303);
    expect(response?.headers.get("Location")).toBe("/portal");
    const cookie = response!.headers.get("Set-Cookie")!;
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Strict");
    expect(cookie).toContain("Secure");
    const auth = new Request(host + "/portal", { headers: { cookie: cookie.split(";")[0]! } });
    const unlocked = await handlePortalRequest(auth, settings);
    const page = await unlocked?.text();
    expect(page).toContain("https://aetheriscommand.lovable.app/command");
    expect(page).toContain("https://forensicai.technology");
    expect((page?.match(/class="card"/g) ?? []).length).toBe(5);
  });

  it("rejects an incorrect code and keeps the links hidden", async () => {
    const response = await handlePortalRequest(submit("not-the-code", "portal-invalid-user"), settings);
    expect(response?.status).toBe(401);
    expect(response?.headers.get("Set-Cookie")).toBeNull();
    expect(await response?.text()).not.toContain("forensicai.technology");
  });
});
