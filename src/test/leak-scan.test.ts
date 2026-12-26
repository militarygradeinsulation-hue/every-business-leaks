import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const mail = vi.hoisted(() => vi.fn(async (..._a: unknown[]) => ({ sent: true })));
vi.mock("@/lib/email-templates/send-email", () => ({ sendTemplateEmail: mail, EmailDeliveryError: class extends Error {} }));
vi.mock("@/lib/command-bridge.server", () => ({ sendCommandEvent: vi.fn(async () => true) }));
import { checks, inspectMail, inspectPages, leakScan, mailDomain, privateAddress, targetHost } from "@/lib/leak-scan.server";

const page = (html: string, url = "https://acme.com/", headers = {}) => ({ url, html, headers: new Headers(headers) });
const ids = (html: string, url?: string, headers?: object) => inspectPages([page(html, url, headers)]).map((f) => f.id);
const key = "sk_" + "live_" + "a1B2c3D4e5F6g7H8i9J0k1L2";
let site: Record<string, { status?: number; body?: string; headers?: Record<string, string> }>;
let records: Record<string, { type: number; data: string }[]>;
const fetched: string[] = [];

beforeEach(() => {
  mail.mockClear();
  fetched.length = 0;
  site = { "https://acme.com/": { body: `<html><body><a href="/contact?x=1">Contact</a> gtag GTM-ABCDE1</body></html>` }, "https://acme.com/contact": { body: "<html><form method=get><input name=email></form></html>" } };
  records = { "acme.com A": [{ type: 1, data: "93.184.216.34" }], "acme.com MX": [{ type: 15, data: "10 mx.acme.com." }], "acme.com TXT": [{ type: 16, data: '"v=spf1 -all"' }] };
  vi.stubGlobal("fetch", vi.fn(async (input: URL | string) => {
    const url = new URL(String(input));
    if (url.hostname === "cloudflare-dns.com") {
      const found = records[url.searchParams.get("name") + " " + url.searchParams.get("type")];
      return Response.json(found ? { Status: 0, Answer: found } : { Status: 3 });
    }
    fetched.push(url.href);
    const hit = site[url.href];
    if (!hit) throw new TypeError("no route");
    return new Response(hit.status && hit.status >= 300 && hit.status < 400 ? null : (hit.body ?? ""), { status: hit.status ?? 200, headers: hit.headers ?? {} });
  }));
});
afterEach(() => vi.unstubAllGlobals());

describe("leak scan checks", () => {
  it("rejects private, local and malformed targets", () => {
    for (const bad of ["localhost", "127.0.0.1", "http://10.0.0.1", "[::1]", "acme.com:8080", "user:pw@acme.com", "printer.local", "db.internal", "ftp://acme.com", "acme", "", "2130706433"]) expect(() => targetHost(bad), bad).toThrow();
    expect(targetHost(" https://WWW.Acme.com/about ")).toBe("www.acme.com");
    for (const ip of ["10.1.1.1", "127.0.0.1", "169.254.169.254", "172.20.0.1", "192.168.1.1", "100.64.0.1", "::1", "fd00::1", "fe80::1"]) expect(privateAddress(ip), ip).toBe(true);
    for (const ip of ["93.184.216.34", "2606:4700::1111"]) expect(privateAddress(ip), ip).toBe(false);
  });
  it("reports form problems only with evidence", () => {
    const form = (a: string, f = '<input type="email" name="e">') => `<html><form ${a}>${f}</form>GTM-ABCDE1`;
    expect(ids(form('method="get"'))).toEqual(["form-get"]);
    expect(ids(form('method="post" action="http://acme.com/x"'))).toEqual(["form-http"]);
    expect(ids(form('method="post"'))).toEqual([]);
    // A script often handles a form with no method, so that alone is not evidence.
    expect(ids(form('class="js"'))).toEqual([]);
    expect(ids(form('method="get" role="search"', '<input type="search" name="q">'))).toEqual([]);
  });
  it("finds code leaks and leaves publishable keys alone", () => {
    expect(ids("<html>GTM-ABCDE1<!-- TODO remove --><script src='http://cdn.x.com/a.js'></script><a href='https://staging.acme.com/'>")).toEqual(["mixed", "test-site", "comment"]);
    expect(ids("<html>GTM-ABCDE1 pk_" + "live_abcdefghijklmnopqrstuvwxyz AIzaSyA1234567890abcdefghijklmnopqrstuv")).toEqual([]);
    expect(ids('<html>GTM-ABCDE1<meta name="generator" content="WordPress 6.1">')).toEqual(["version"]);
    expect(ids("<html>GTM-ABCDE1 © 2019 Acme")).toEqual(["stale"]);
    expect(ids(`<html>GTM-ABCDE1 © 2019-${new Date().getUTCFullYear()} Acme`)).toEqual([]);
    expect(ids("<html>GTM-ABCDE1", "http://acme.com/")).toEqual(["no-https"]);
    const [secret] = inspectPages([page("<html>GTM-ABCDE1 " + key)]);
    expect(secret).toMatchObject({ id: "secret", ownerOnly: true });
    expect(JSON.stringify(secret)).not.toContain(key);
  });
  it("does not treat a failed lookup or a domain without mail as a leak", () => {
    const mx = [{ type: 15, data: "10 mx." }];
    expect(inspectMail("a.com", mx, null, null)).toEqual([]);
    expect(inspectMail("a.com", [], [], [])).toEqual([]);
    expect(inspectMail("a.com", mx, [], []).map((f) => f.id)).toEqual(["dmarc", "spf"]);
    expect(inspectMail("a.com", mx, [{ type: 16, data: '"v=spf1 -all"' }], [{ type: 16, data: '"v=DMARC1; p=none"' }]).map((f) => f.id)).toEqual(["dmarc-none"]);
    expect(inspectMail("a.com", mx, [{ type: 16, data: '"v=spf1 -all"' }], [{ type: 16, data: '"v=DMARC1; p=reject"' }])).toEqual([]);
    expect([mailDomain("www.acme.com"), mailDomain("shop.acme.co.uk")]).toEqual(["acme.com", "acme.co.uk"]);
  });
  it("reads only the homepage and a linked contact page", async () => {
    const scan = await leakScan("acme.com");
    expect(fetched).toEqual(["https://acme.com/", "https://acme.com/contact"]);
    expect(scan.findings.map((f) => f.id)).toEqual(["form-get", "dmarc"]);
    expect(scan.checks).toHaveLength(checks.length);
    const answer = globalThis.fetch;
    vi.stubGlobal("fetch", (input: URL | string) => (/type=(MX|TXT)/.test(String(input)) ? Promise.reject(new Error("down")) : answer(input)));
    const partial = await leakScan("acme.com");
    expect(partial.checks).toHaveLength(checks.length - 2);
    expect(partial.findings.map((f) => f.id)).toEqual(["form-get"]);
  });
  it("checks every redirect and returns no result when a site cannot be read", async () => {
    site["https://acme.com/"] = { status: 302, headers: { location: "http://169.254.169.254/latest" } };
    await expect(leakScan("acme.com")).rejects.toMatchObject({ reason: "unreachable" });
    records["inside.acme.com A"] = [{ type: 1, data: "10.0.0.5" }];
    await expect(leakScan("inside.acme.com")).rejects.toMatchObject({ reason: "unreachable" });
    expect(fetched.some((u) => /169\.254|inside/.test(u))).toBe(false);
    site["https://acme.com/"] = { status: 403 };
    await expect(leakScan("acme.com")).rejects.toMatchObject({ reason: "blocked" });
  });
});

describe("leak scan request", () => {
  const post = async (data: Record<string, string>, headers = {}) => {
    const { leakScanRequest } = await import("@/lib/leak-scan-request.server");
    return leakScanRequest(new Request("https://businessforensics.tech/api/leak-scan", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", ...headers }, body: new URLSearchParams(data).toString() }));
  };
  const good = { site: "acme.com", email: "joe@acme.com", permission: "yes" };
  beforeEach(() => vi.resetModules());

  it("needs permission, a valid email and our own origin", async () => {
    expect((await post({ site: "acme.com", email: "joe@acme.com" })).status).toBe(400);
    expect((await post({ ...good, email: "no" })).status).toBe(400);
    expect((await post({ ...good, fax: "x" })).status).toBe(400);
    expect((await post(good, { origin: "https://evil.test" })).status).toBe(403);
    expect(fetched).toEqual([]);
  });
  it("shows the top finding, names the other areas and alerts our inbox", async () => {
    const body = await (await post(good)).json();
    expect(body).toMatchObject({ host: "acme.com", found: 2, more: ["Email domain"], top: { area: "Lead forms" } });
    expect(mail.mock.calls.map((c) => c[0])).toEqual(["business-inquiry"]);
  });
  it("keeps a possible key out of the browser and emails only an address at that site", async () => {
    site["https://acme.com/"] = { body: "<html>GTM-ABCDE1 " + key };
    const own = await (await post(good)).text();
    expect(own).not.toMatch(/private key|page code|sk_/i);
    expect(mail.mock.calls.find((c) => c[0] === "leak-scan-owner")?.[1]).toBe("joe@acme.com");
    expect(JSON.stringify(mail.mock.calls)).not.toContain(key);
    mail.mockClear();
    const other = await (await post({ ...good, email: "rival@gmail.com" })).text();
    expect(JSON.parse(other).found).toBe(JSON.parse(own).found);
    expect(mail.mock.calls.some((c) => c[0] === "leak-scan-owner")).toBe(false);
  });
  it("stops at the daily limit", async () => {
    const { dailyLimit } = await import("@/lib/leak-scan-request.server");
    for (let i = 0; i < dailyLimit; i++) expect((await post(good)).status).toBe(200);
    expect((await post(good)).status).toBe(429);
  });
});
