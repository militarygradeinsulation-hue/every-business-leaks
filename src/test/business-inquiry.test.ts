import { webcrypto } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sendLovableEmail } from "@lovable.dev/email-js";
import { businessInquiry } from "@/lib/business-inquiry.server";
import { inbox } from "@/site/forensics/contact";
import { subjects } from "@/site/forensics/inquiry";

vi.mock("@/lib/command-bridge.server", () => ({
  sendCommandEvent: vi.fn().mockResolvedValue(false),
}));

vi.mock("@lovable.dev/email-js", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@lovable.dev/email-js")>()),
  sendLovableEmail: vi.fn(),
}));
const send = vi.mocked(sendLovableEmail);
const toInbox = () => send.mock.calls.map((c) => c[0]).filter((m) => m.to === inbox);
const toVisitor = () => send.mock.calls.map((c) => c[0]).filter((m) => m.to !== inbox);
const origin = "https://businessforensics.tech";
const inquiry = {
  name: "Example Contractor",
  email: "contact@example.com",
  topic: "Business question",
  message: "Check invoice <test> for extra work.",
  fax: "",
};
function submit(
  changes: Record<string, string> = {},
  headers: Record<string, string> = {},
) {
  return businessInquiry(
    new Request(origin + "/", {
      method: "POST",
      headers: { origin, accept: "application/json", ...headers },
      body: new URLSearchParams({ ...inquiry, ...changes }),
    }),
  );
}

describe("Business contact form", () => {
  beforeEach(() => {
    vi.stubEnv("LOVABLE_API_KEY", "mock");
    vi.stubEnv("EMAIL_TRANSPORT", "lovable");
    vi.stubGlobal("crypto", webcrypto);
    send.mockReset().mockResolvedValue({ success: true });
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("sends each listed service to the fixed inbox with the visitor as the reply address", async () => {
    for (const topic of subjects) {
      const r = await submit({
        topic,
        company: "Test company",
        to: "someone@example.org",
      });
      expect(await r.json()).toMatchObject({ sent: true });
      expect(r.headers.get("cache-control")).toContain("no-store");
      const message = toInbox().at(-1)!;
      expect(message.to).toBe(inbox);
      expect(message.reply_to).toBe(inquiry.email);
      expect(message.subject).toBe(
        "Aetheris | " + topic + " | " + inquiry.name,
      );
      expect(message.html).toContain("&lt;test&gt;");
      expect(message.text).toContain("Test company");
    }
    expect(toInbox()).toHaveLength(subjects.length);
    expect(toVisitor()).toHaveLength(subjects.length);
    for (const m of toVisitor()) expect(m.html).not.toContain("&lt;test&gt;");
  });
  it.each(["Full Website Report","Digital Snapshot","Strategy Blueprint"])("accepts public requests for %s without payment or account",async(topic)=>{
    const r=await submit({topic});
    expect(await r.json()).toMatchObject({sent:true});
    expect(toInbox().at(-1)?.subject).toContain(topic);
    expect(toInbox().at(-1)?.reply_to).toBe(inquiry.email);
  });
  it("supports native form posts and stable delivery keys", async () => {
    const html = await submit({}, { accept: "text/html" });
    expect(await html.text()).toContain("Request sent");
    await submit();
    const keys = toInbox().map((m) => m.idempotency_key);
    expect(keys[0]).toMatch(/^business-[0-9a-f]{64}$/);
    expect(keys[1]).toBe(keys[0]);
  });
  it("rejects invalid input, injection, oversized bodies and cross site requests", async () => {
    for (const data of [
      { name: " " },
      { name: "one\r\nBcc: two" },
      { email: "x" },
      { company: "name\ntwo" },
      { message: "" },
      { message: "a".repeat(1501) },
      { topic: "unknown" },
      { fax: "spam" },
    ])
      expect((await submit(data)).status).toBe(400);
    expect((await submit({ message: "a".repeat(25000) })).status).toBe(413);
    expect(
      (await submit({}, { origin: "https://elsewhere.example" })).status,
    ).toBe(403);
    expect(send).not.toHaveBeenCalled();
  });
  it("never confirms delivery when the provider fails", async () => {
    send.mockRejectedValueOnce(new Error("internal error"));
    const r = await submit();
    expect(r.status).toBe(503);
    expect(await r.json()).toMatchObject({
      sent: false,
      message: expect.stringContaining("email"),
    });
  });
  it("limits repeated submissions from the same address", async () => {
    const h = { "cf-connecting-ip": "192.0.2.13" };
    for (let i = 0; i < 4; i++) await submit({}, h);
    expect((await submit({}, h)).status).toBe(429);
    expect(toInbox()).toHaveLength(4);
  });
  it("adds the fit check to the email and returns the next step", async () => {
    const book = await submit({ topic: "Enterprise AI Team Training", trade: "HVAC", revenue: "$5M to $15M", problem: "Lost between office and field", timeline: "Now", tried: "Hired an office manager" });
    expect(await book.json()).toMatchObject({ sent: true, next: "book" });
    expect(toInbox().at(-1)!.text).toContain("Fit: ENTERPRISE, review introductory call");
    expect(toInbox().at(-1)!.text).toContain("Already tried: Hired an office manager");
    const reply = toVisitor().at(-1)!;
    expect(reply.subject).toContain("Enterprise training");
    expect(reply.html).toContain("https://businessforensics.tech/enterprise-training");
    expect(reply.html).not.toContain("Hired an office manager");
    const tools = await submit({ trade: "Roofing", revenue: "$1M to $5M", problem: "Not sure yet", timeline: "Just looking" });
    expect(await tools.json()).toMatchObject({ sent: true, next: "tools" });
    const bad = await submit({ revenue: "a billion" });
    expect(bad.status).toBe(400);
  });
  it("requires structured audit intake and retains explicit consent", async () => {
    expect((await submit({topic:"Audit intake"})).status).toBe(400);
    const r = await submit({topic:"Audit intake", company:"Example Co", auditType:"Combined AI Audit",receipt:"INV-123",businessModel:"Services",tools:"ChatGPT",timeSinks:"Invoices",aiConcerns:"Privacy",priorAttempts:"None",recordConsent:"yes"});
    expect(r.status).toBe(200);
    expect(toInbox().at(-1)!.text).toContain("Audit: Combined AI Audit");
    expect(toInbox().at(-1)!.text).toContain("AI processing consent: NO");
    expect(toVisitor()).toHaveLength(0);
  });
  it("accepts Owner Score results without showing them in the dropdown", async () => {
    const r = await submit({ topic: "Owner Score results", message: "Owner Score: 40 / 100 (spam text)\nBiggest gap: Owner bottleneck\nBuy cheap pills" });
    const data = await r.json();
    expect(data).toMatchObject({ sent: true });
    expect(data.message).toContain("Check your inbox");
    const reply = toVisitor().at(-1)!;
    expect(reply.subject).toContain("Owner Score");
    expect(reply.html).toContain("40 / 100");
    expect(reply.html).toContain("Part asset, part job");
    expect(reply.html).toContain("/learn/owner-bottleneck");
    expect(reply.html).not.toContain("pills");
  });
});
