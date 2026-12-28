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
    expect(page).not.toContain("mindsteal.lovable.app");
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
    expect(page).not.toContain("mindsteal.lovable.app");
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
    expect(page).toContain("https://mindsteal.lovable.app/");
    expect((page?.match(/class="card"/g) ?? []).length).toBe(5);
  });

  it("rejects an incorrect code and keeps the links hidden", async () => {
    const response = await handlePortalRequest(submit("not-the-code", "portal-invalid-user"), settings);
    expect(response?.status).toBe(401);
    expect(response?.headers.get("Set-Cookie")).toBeNull();
    expect(await response?.text()).not.toContain("mindsteal.lovable.app");
  });
  it("issues, verifies, and revokes a server-backed session for a four digit PIN", async () => {
    const activeSessions = new Set<string>();
    const requests: string[] = [];
    const fake = vi.fn(async (_input: unknown, options: { body: string }) => {
      const body = JSON.parse(options.body) as { action: string; pin?: string; tokenHash: string };
      requests.push(body.action);
      let ok = false;
      if (body.action === "issue" && body.pin === "1234") {
        activeSessions.add(body.tokenHash);
        ok = true;
      } else if (body.action === "verify") ok = activeSessions.has(body.tokenHash);
      else if (body.action === "revoke") ok = activeSessions.delete(body.tokenHash);
      return Response.json({ ok });
    });
    vi.stubGlobal("fetch", fake);
    try {
      const accepted = await handlePortalRequest(submit("1234", "test-pin-login"), {});
      expect(accepted?.status).toBe(303);
      const cookie = accepted!.headers.get("Set-Cookie")!;
      expect(cookie).toContain("HttpOnly");
      expect(cookie).toContain("SameSite=Strict");
      expect(cookie).not.toContain("1234");
      const cookieValue = cookie.split(";")[0]!;
      const opened = await handlePortalRequest(new Request(host + "/portal", { headers: { cookie: cookieValue } }), {});
      expect(await opened?.text()).toContain("Open Mindprint");
      const signedOut = await handlePortalRequest(new Request(host + "/portal/logout", {
        method: "POST", headers: { origin: host, cookie: cookieValue },
      }), {});
      expect(signedOut?.status).toBe(303);
      const old = await handlePortalRequest(new Request(host + "/portal", { headers: { cookie: cookieValue } }), {});
      const signedOutPage = await old?.text();
      expect(signedOutPage).toContain('type="password"');
      expect(signedOutPage).toContain("Unlock Portal");
      expect(signedOutPage).not.toContain("mindsteal.lovable.app");
      expect(signedOutPage).not.toContain("aetheriscommand.lovable.app");
      expect(requests).toEqual(["issue", "verify", "revoke", "verify"]);
    } finally {
      vi.unstubAllGlobals();
      vi.stubGlobal("crypto", webcrypto);
    }
  });

  it("never grants portal access when the PIN service cannot verify a code", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ ok: false })));
    try {
      const denied = await handlePortalRequest(submit("1234", "test-pin-denied"), {});
      expect(denied?.status).toBe(401);
      expect(denied?.headers.get("Set-Cookie")).toBeNull();
    } finally {
      vi.unstubAllGlobals();
      vi.stubGlobal("crypto", webcrypto);
    }
  });

  it("accepts a browser POST from the public custom domain behind the hosting proxy", async () => {
    const mock = vi.fn(async () => Response.json({ ok: true }));
    vi.stubGlobal("fetch", mock);
    try {
      const request = new Request("https://internal-host.example/portal", {
        method: "POST",
        headers: {
          origin: "https://businessforensics.tech", "sec-fetch-site": "same-origin",
          "cf-connecting-ip": "custom-domain-test",
        },
        body: new URLSearchParams({ code: "1234" }),
      });
      const response = await handlePortalRequest(request, {});
      expect(response?.status).toBe(303);
      expect(response?.headers.get("Set-Cookie")).toContain("HttpOnly");
      expect(mock).toHaveBeenCalledTimes(1);
    } finally {
      vi.unstubAllGlobals();
      vi.stubGlobal("crypto", webcrypto);
    }
  });

  it("rejects cross-origin and untrusted proxy requests before checking credentials", async () => {
    const mock = vi.fn();
    vi.stubGlobal("fetch", mock);
    try {
      for (const [origin, site] of [
        ["https://evil.example", "same-origin"],
        ["https://businessforensics.tech", "cross-site"],
        ["null", "same-origin"],
        ["https://businessforensics.tech", ""],
      ]) {
        const headers = new Headers({ origin: origin!, "x-forwarded-host": "businessforensics.tech" });
        if (site) headers.set("sec-fetch-site", site);
        const response = await handlePortalRequest(new Request("https://internal-host.example/portal", {
          method: "POST", headers, body: new URLSearchParams({ code: "1234" }),
        }), {});
        expect(response?.status).toBe(403);
        expect(response?.headers.get("Set-Cookie")).toBeNull();
      }
      expect(mock).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
      vi.stubGlobal("crypto", webcrypto);
    }
  });

  it("stays locked on backend outage without consuming incorrect-PIN attempts", async () => {
    const mock = vi.fn(async () => new Response(null, { status: 503 }));
    vi.stubGlobal("fetch", mock);
    try {
      for (let i = 0; i < 6; i++) {
        const response = await handlePortalRequest(submit("1234", "pin-backend-outage"), {});
        expect(response?.status).toBe(503);
        expect(response?.headers.get("Set-Cookie")).toBeNull();
      }
      expect(mock).toHaveBeenCalledTimes(6);
    } finally {
      vi.unstubAllGlobals();
      vi.stubGlobal("crypto", webcrypto);
    }
  });
});
