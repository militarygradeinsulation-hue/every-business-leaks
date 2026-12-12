import { webcrypto } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { submitGuestInquiry } from "@/lib/podcast-guest.server";
import { EmailAPIError, sendLovableEmail } from "@lovable.dev/email-js";
import { render } from "@react-email/render";
import { inbox } from "@/site/forensics/contact";

vi.mock("@lovable.dev/email-js", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@lovable.dev/email-js")>()),
  sendLovableEmail: vi.fn(),
}));
vi.mock("@react-email/render", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@react-email/render")>();
  return { ...actual, render: vi.fn(actual.render) };
});
const send = vi.mocked(sendLovableEmail);
const renderer = vi.mocked(render);
const origin = "https://businessforensics.tech";
const pitch = {
  name: "Test Guest",
  email: "guest@example.com",
  story: "The moment I chose to start a new business.",
};
function submit(
  changes: Record<string, string> = {},
  headers: Record<string, string> = {},
) {
  return submitGuestInquiry(
    new Request(origin + "/podcast-guest", {
      method: "POST",
      headers: { origin, accept: "application/json", ...headers },
      body: new URLSearchParams({ ...pitch, ...changes }),
    }),
  );
}

describe("Podcast guest inquiries", () => {
  beforeEach(() => {
    vi.stubEnv("LOVABLE_API_KEY", "test-placeholder");
    vi.stubEnv("GOOGLE_MAIL_API_KEY", "");
    vi.stubEnv("EMAIL_TRANSPORT", "lovable");
    vi.stubGlobal("crypto", webcrypto);
    send.mockReset().mockResolvedValue({ success: true });
    renderer.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("sends only to the site inbox, directs replies to the guest and escapes submitted HTML", async () => {
    const response = await submit({
      story: "My story <strong>starts here</strong>",
      to: "unrelated@example.com",
    });
    expect(await response.json()).toMatchObject({ sent: true });
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("x-podcast-delivery-stage")).toBeNull();
    expect(send).toHaveBeenCalledTimes(1);
    const mail = send.mock.calls[0]![0];
    expect(mail.to).toEqual(inbox);
    expect(mail.reply_to).toEqual(pitch.email);
    expect(mail.subject).toBe("Podcast guest inquiry | Test Guest");
    expect(mail.text).toContain("My story");
    expect(mail.html).toContain("&lt;strong&gt;");
    expect(mail.html).not.toContain("<strong>starts here");
  });

  it("reuses the delivery key on retry and renders a plain form confirmation without JavaScript", async () => {
    const native = await submit({}, { accept: "text/html" });
    expect(await native.text()).toContain("Guest inquiry sent");
    await submit();
    const key = send.mock.calls[0]![0].idempotency_key;
    expect(key).toMatch(/^podcast-[0-9a-f]{64}$/);
    expect(send.mock.calls[1]![0].idempotency_key).toBe(key);
  });

  it("rejects incomplete, oversized, spam and cross site submissions before sending", async () => {
    for (const bad of [
      { name: " " },
      { story: " " },
      { story: "a".repeat(1501) },
      { email: "not-an-address" },
      { name: "Name\nBcc: other@example.com" },
      { fax: "spam" },
    ]) {
      expect((await submit(bad)).status).toBe(400);
    }
    expect((await submit({ story: "a".repeat(26000) })).status).toBe(413);
    expect(
      (await submit({}, { origin: "https://elsewhere.example" })).status,
    ).toBe(403);
    expect(send).not.toHaveBeenCalled();
  });

  it("reports failures accurately without exposing internal details", async () => {
    send
      .mockRejectedValueOnce(new Error("Private error details"))
      .mockResolvedValueOnce({ success: false });
    for (let attempt = 0; attempt < 2; attempt++) {
      const response = await submit();
      expect(response.status).toBe(503);
      const result = await response.json();
      expect(result.sent).toBe(false);
      expect(result.message).toContain("email");
      expect(result.message).not.toContain("Private");
    }
  });

  it("limits repeated submissions from the same source", async () => {
    const headers = { "cf-connecting-ip": "192.0.2.9" };
    for (let i = 0; i < 4; i++) await submit({}, headers);
    expect((await submit({}, headers)).status).toBe(429);
    expect(send).toHaveBeenCalledTimes(4);
  });

  it("distinguishes configuration and render failures without exposing private errors", async () => {
    vi.stubEnv("LOVABLE_API_KEY", "");
    const configuration = await submit();
    expect(configuration.status).toBe(503);
    expect(configuration.headers.get("x-podcast-delivery-stage")).toBe("configuration");
    expect(configuration.headers.get("x-podcast-delivery-category")).toBe("auth");

    vi.stubEnv("LOVABLE_API_KEY", "private-key-sentinel");
    renderer.mockRejectedValueOnce(new Error("private-render-sentinel"));
    const htmlFailure = await submit();
    expect(htmlFailure.headers.get("x-podcast-delivery-stage")).toBe("render_html");
    renderer
      .mockResolvedValueOnce("<html><body>Local test</body></html>")
      .mockRejectedValueOnce(new Error("private-render-sentinel"));
    const textFailure = await submit();
    expect(textFailure.headers.get("x-podcast-delivery-stage")).toBe("render_text");
    for (const response of [configuration, htmlFailure, textFailure]) {
      expect(response.status).toBe(503);
      expect(response.headers.get("x-podcast-provider-status")).toBeNull();
      expect(await response.json()).toEqual({
        sent: false,
        message: "We couldn’t confirm your submission. Try again or email your story directly.",
      });
    }
    expect(send).not.toHaveBeenCalled();
    const logs = JSON.stringify(vi.mocked(console.error).mock.calls);
    for (const value of ["private-key-sentinel", "private-render-sentinel", ...Object.values(pitch)]) {
      expect(logs).not.toContain(value);
    }
  });

  it("exposes only mapped provider categories and bounded HTTP status, including suppression", async () => {
    const cases = [
      [401, "invalid_api_key", "auth"],
      [403, "sender_domain_unverified", "sender"],
      [429, "rate_limit_exceeded", "rate_limit"],
      [403, "recipient_suppressed", "suppressed"],
      [502, "private-provider-code@example.com", "other"],
      [9999, "private-provider-code@example.com", "other"],
    ] as const;
    for (const [status, code, category] of cases) {
      send.mockRejectedValueOnce(new EmailAPIError(status, "private-provider-message", null, code));
      const response = await submit();
      expect(response.status).toBe(503);
      expect(response.headers.get("x-podcast-delivery-stage")).toBe("provider");
      expect(response.headers.get("x-podcast-delivery-category")).toBe(category);
      expect(response.headers.get("x-podcast-provider-status")).toBe(status <= 599 ? String(status) : null);
      expect(await response.json()).toEqual({
        sent: false,
        message: "We couldn’t confirm your submission. Try again or email your story directly.",
      });
      expect(JSON.stringify([...response.headers])).not.toContain(code);
    }
    const logs = JSON.stringify(vi.mocked(console.error).mock.calls);
    for (const value of ["private-provider", "test-placeholder", ...Object.values(pitch)]) {
      expect(logs).not.toContain(value);
    }
  });

  it("marks preparation failure without attempting delivery or leaking the cause", async () => {
    vi.stubGlobal("crypto", {
      subtle: { digest: vi.fn().mockRejectedValue(new Error("private-crypto-sentinel")) },
    });
    const response = await submit({}, { accept: "text/html" });
    expect(response.status).toBe(503);
    expect(response.headers.get("x-podcast-delivery-stage")).toBe("prepare_delivery");
    expect(response.headers.get("x-podcast-delivery-category")).toBe("other");
    expect(response.headers.get("x-podcast-provider-status")).toBeNull();
    expect(await response.text()).not.toContain("private-crypto-sentinel");
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("private-crypto-sentinel");
    expect(send).not.toHaveBeenCalled();
  });
});

describe("Podcast guest inquiries through the connected Gmail account", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });
  it("sends to the site inbox with the guest as reply-to", async () => {
    vi.stubEnv("LOVABLE_API_KEY", "k");
    vi.stubEnv("GOOGLE_MAIL_API_KEY", "g");
    vi.stubEnv("EMAIL_TRANSPORT", "");
    const fetcher = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetcher);
    const response = await submit({}, { "cf-connecting-ip": "198.51.100.7" });
    expect(response.status).toBe(200);
    const raw = JSON.parse(fetcher.mock.calls[0]![1].body).raw as string;
    const decoded = Buffer.from(raw.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString();
    expect(decoded).toContain(`To: ${inbox}`);
    expect(decoded).toContain(`Reply-To: ${pitch.email}`);
  });
});
