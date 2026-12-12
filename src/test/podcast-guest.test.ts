import { webcrypto } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { submitGuestInquiry } from "@/lib/podcast-guest.server";
import { sendLovableEmail } from "@lovable.dev/email-js";
import { inbox } from "@/site/forensics/contact";

vi.mock("@lovable.dev/email-js", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@lovable.dev/email-js")>()),
  sendLovableEmail: vi.fn(),
}));
const send = vi.mocked(sendLovableEmail);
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
    vi.stubGlobal("crypto", webcrypto);
    send.mockReset().mockResolvedValue({ success: true });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("sends only to the site inbox, directs replies to the guest and escapes submitted HTML", async () => {
    const response = await submit({
      story: "My story <strong>starts here</strong>",
      to: "unrelated@example.com",
    });
    expect(await response.json()).toMatchObject({ sent: true });
    expect(response.headers.get("cache-control")).toBe("no-store");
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
});
