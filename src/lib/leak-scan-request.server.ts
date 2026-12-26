import { z } from "zod";
import { sendCommandEvent } from "./command-bridge.server";
import { sendTemplateEmail } from "./email-templates/send-email";
import { readForm, tooFrequent } from "./inquiry-guard.server";
import { inbox } from "@/site/forensics/contact";
import { leakScan, mailDomain, ScanError, type Scan } from "./leak-scan.server";

const input = z.object({
  site: z.string().trim().min(4).max(253),
  email: z.string().trim().toLowerCase().email().max(254),
  permission: z.literal("yes"),
  fax: z.literal("").optional(),
});
// A safety limit for each server worker. The scan uses no paid service, so this guards against misuse, not cost.
export const dailyLimit = 25;
let day = "",
  used = 0;
function dayFull() {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    used = 0;
  }
  return ++used > dailyLimit;
}
const say = {
  input: "Check the web address and your email. Then confirm that you can scan this company.",
  origin: "Please start the scan from our website.",
  often: "You have run several scans. Wait 10 minutes, then try again.",
  full: "Today's free scans are gone. Try again tomorrow or send us a question.",
  address: "We cannot scan that address. Enter a public website, such as yourcompany.com.",
  unreachable: "We could not open that website, so we have no result. Check the address and try again.",
  blocked: "That website blocks automated visits, so we have no result. Contact us and a person will look.",
} as const;
const reply = (status: number, body: object) =>
  Response.json(body, { status, headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" } });
const fail = (status: number, reason: keyof typeof say) => reply(status, { error: say[reason] });

export async function leakScanRequest(request: Request) {
  const origin = request.headers.get("origin");
  if ((origin && origin !== new URL(request.url).origin) || request.headers.get("sec-fetch-site") === "cross-site") return fail(403, "origin");
  if (request.headers.get("content-type")?.split(";")[0]?.trim() !== "application/x-www-form-urlencoded") return fail(400, "input");
  const body = await readForm(request).catch(() => null);
  const parsed = input.safeParse(body ? Object.fromEntries(body) : {});
  if (!parsed.success) return fail(400, "input");
  if (tooFrequent(request.headers.get("cf-connecting-ip"))) return fail(429, "often");
  if (dayFull()) return fail(429, "full");
  const { site, email } = parsed.data;
  let scan: Scan;
  try {
    scan = await leakScan(site);
  } catch (e) {
    const reason = e instanceof ScanError ? e.reason : "unreachable";
    return fail(reason === "address" ? 400 : 502, reason);
  }
  const shown = scan.findings.filter((f) => !f.ownerOnly);
  const secret = scan.findings.filter((f) => f.ownerOnly);
  const owner = mailDomain(email.split("@")[1]!) === mailDomain(scan.host);
  const id = crypto.randomUUID();
  const summary = [
    `Website: ${scan.host}`,
    `Email domain matches website: ${owner ? "yes" : "no"}`,
    `Findings: ${scan.findings.length} of ${scan.checks.length} checks`,
    ...scan.findings.map((f) => `- [${f.level}] ${f.title} ${f.evidence}${f.ownerOnly ? " OWNER ONLY. Do not open, test or publish it." : ""}`),
  ].join("\n");
  const jobs: Promise<unknown>[] = [
    sendCommandEvent({ key: "scan-" + id, kind: "inquiry", topic: "Website leak scan", email, organization: scan.host.slice(0, 100), summary: summary.slice(0, 2000) }),
    sendTemplateEmail("business-inquiry", inbox, {
      templateData: { name: scan.host.slice(0, 100), email, company: scan.host.slice(0, 100), topic: "Website leak scan", message: summary },
      replyTo: email,
      idempotencyKey: "scan-" + id,
    }),
  ];
  // Delivery to an address at the scanned domain is the ownership check. The browser is never told.
  if (owner && secret.length)
    jobs.push(
      sendTemplateEmail("leak-scan-owner", email, {
        templateData: { host: scan.host, findings: secret.map(({ title, evidence, fix }) => ({ title, evidence, fix })) },
        idempotencyKey: "scan-owner-" + id,
      }),
    );
  await Promise.allSettled(jobs);
  const top = shown[0];
  return reply(200, {
    host: scan.host,
    seconds: scan.seconds,
    pages: scan.pages,
    checks: scan.checks.length,
    found: shown.length,
    top: top ? { area: top.area, title: top.title, evidence: top.evidence, why: top.why, fix: top.fix } : null,
    more: shown.slice(1).map((f) => f.area),
  });
}
