import { sendCommandEvent } from './command-bridge.server';
import { z } from "zod";
import { auditNames, auditOffers } from "@/site/forensics/advisory";
import { inbox } from "@/site/forensics/contact";
import { subjects, formOnlySubjects, fit, priorityRevenue, priorityTimeline } from "@/site/forensics/inquiry";
import { readForm, tooFrequent } from "./inquiry-guard.server";
import {
  EmailDeliveryError,
  sendTemplateEmail,
} from "./email-templates/send-email";

const line = z
  .string()
  .trim()
  .max(100)
  .regex(/^[^\p{Cc}\u2028\u2029]*$/u);
const inquiry = z.object({
  name: line.min(1),
  email: z.string().trim().email().max(254),
  company: line.optional(),
  topic: z.enum([...subjects, ...formOnlySubjects]),
  message: z.string().trim().min(1).max(1500),
  trade: z.enum(fit.trade).optional(),
  revenue: z.enum(fit.revenue).optional(),
  problem: z.enum(fit.problem).optional(),
  timeline: z.enum(fit.timeline).optional(),
  tried: z.string().trim().max(600).optional(),
  auditType: z.enum(auditNames).optional(),
  receipt: line.optional(),
  businessModel: z.string().trim().max(1000).optional(),
  tools: z.string().trim().max(1000).optional(),
  timeSinks: z.string().trim().max(1000).optional(),
  aiConcerns: z.string().trim().max(1000).optional(),
  priorAttempts: z.string().trim().max(1000).optional(),
  recordConsent: z.literal("yes").optional(),
  aiConsent: z.literal("yes").optional(),
  fax: z.literal("").optional(),
});

const responses = {
  200: "Thanks for getting in touch. We will reply to the email you provided.",
  400: "Check your name, email, topic and message. Please use up to 1,500 characters.",
  403: "Please send your request from our website.",
  413: "Please shorten your message to 1,500 characters or fewer.",
  429: "Please wait a few minutes or contact us directly.",
  503: "We could not confirm delivery. Please use the email link below or call us.",
} as const;

export async function businessInquiry(request: Request) {
  let next: "book" | "tools" | undefined;
  let note: string | undefined;
  function reply(
    status: keyof typeof responses,
    diagnostics?: EmailDeliveryError,
  ) {
    const sent = status === 200;
    const headers = new Headers({
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    });
    if (diagnostics) {
      headers.set("X-Inquiry-Stage", diagnostics.stage);
      headers.set("X-Inquiry-Category", diagnostics.category);
      if (diagnostics.providerStatus)
        headers.set("X-Inquiry-Status", String(diagnostics.providerStatus));
    }
    const message = sent && note ? note : responses[status];
    if (request.headers.get("accept")?.includes("application/json")) {
      return Response.json(sent && next ? { sent, message, next } : { sent, message }, { status, headers });
    }
    headers.set("Content-Type", "text/html; charset=utf-8");
    const heading = sent ? "Request sent" : "Check your request";
    return new Response(
      `<!doctype html><html lang="en"><head><meta charset="utf-8">
      <meta name="viewport" content="width=device-width,initial-scale=1"><title>${heading} | Aetheris</title>
      <link rel="stylesheet" href="/forensics/style.css"><link rel="stylesheet" href="/forensics/story.css"></head>
      <body><main class="wrap chapter"><h1>${heading}</h1><p>${message}</p>
      <p><a class="guideLink" href="mailto:${inbox}">${inbox}</a></p>
      <a class="guideLink" href="/#contact">Return to Aetheris</a></main></body></html>`,
      { status, headers },
    );
  }

  const origin = request.headers.get("origin");
  if (
    (origin && origin !== new URL(request.url).origin) ||
    request.headers.get("sec-fetch-site") === "cross-site"
  ) {
    return reply(403);
  }
  if (
    request.headers.get("content-type")?.split(";")[0]?.trim() !==
    "application/x-www-form-urlencoded"
  )
    return reply(400);
  const body = await readForm(request).catch(() => null);
  if (!body) return reply(413);
  const parsed = inquiry.safeParse(Object.fromEntries(body));
  if (!parsed.success) return reply(400);
  if (tooFrequent(request.headers.get("cf-connecting-ip"))) return reply(429);
  const { name, email, company, topic, trade, revenue, problem, timeline, tried } = parsed.data;
  const answered = Boolean(trade && revenue && problem && timeline);
  if (answered) next = topic === "Enterprise AI Team Training" && priorityRevenue.includes(revenue!) && priorityTimeline.includes(timeline!) ? "book" : "tools";
  const d = parsed.data;
  if (topic === "Audit intake" && !(d.auditType && d.receipt && d.company && d.businessModel && d.tools && d.timeSinks && d.aiConcerns && d.priorAttempts && d.recordConsent)) return reply(400);
  if (topic === "Audit intake") note = "Intake received. Payment and scheduling are verified separately. We will contact you by email.";
  if (topic === "Owner Score results")
    note = "Sent. Check your inbox for your results and three self-checks. If you do not see it in a few minutes, check your spam folder.";
  const fitLines = answered
    ? [
        "Fit: " + (next === "book" ? "ENTERPRISE, review introductory call" : "Nurture, send tools"),
        "Trade: " + trade,
        "Revenue: " + revenue,
        "Biggest problem: " + problem,
        "Timeline: " + timeline,
        ...(tried ? ["Already tried: " + tried] : []),
      ].join("\n") + "\n\n"
    : "";
  const message = topic === "Audit intake" ? ["Audit: "+d.auditType,"Invoice or receipt reference (not verified): "+d.receipt,"Business model: "+d.businessModel,"Paid tools: "+d.tools,"Time sinks: "+d.timeSinks,"AI concerns: "+d.aiConcerns,"Prior attempts: "+d.priorAttempts,"Recording consent: yes; confirm with all participants","AI processing consent: "+(d.aiConsent === "yes" ? "yes; confirm approved account and terms" : "NO; do not use AI processing")].join("\n\n") : fitLines + parsed.data.message;
  let commandReceived = false;
  try {
    const key = JSON.stringify([
      name,
      email,
      company,
      topic,
      message,
      Math.floor(Date.now() / 3600000),
    ]);
    const digest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(key),
    );
    const hash = Array.from(new Uint8Array(digest), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
    commandReceived = await sendCommandEvent({key:"business-"+hash,kind:"inquiry",name,email,...(company ? {organization:company} : {}),topic,summary:topic==="Audit intake"?"Audit intake received; payment and consent require separate verification.":message.slice(0,2000)});
    const result = await sendTemplateEmail("business-inquiry", inbox, {
      templateData: { name, email, company, topic, message },
      replyTo: email,
      idempotencyKey: "business-" + hash,
    });
    if (result.sent && topic !== "Audit intake") await sendLeadReply({ name, email, topic, trade, revenue, problem, timeline, raw: parsed.data.message, hash });
    return reply(result.sent || (commandReceived && topic !== "Audit intake" && topic !== "Owner Score results") ? 200 : 503);
  } catch (error) {
    return commandReceived && topic !== "Audit intake" && topic !== "Owner Score results" ? reply(200) : reply(503, error instanceof EmailDeliveryError ? error : undefined);
  }
}

// Automatic reply to the visitor. Built only from fixed text and values parsed here,
// never from free text the visitor typed. A failed reply never fails the request.
const calendar = "https://businessforensics.tech/#audit";
const bands: [number, string][] = [
  [100, "Your team can work independently"],
  [70, "Built to run without you"],
  [40, "Part asset, part job"],
  [0, "Your team relies on you"],
];
const gaps: Record<string, string> = {
  "Owner bottleneck": "owner-bottleneck",
  "Subscription tax": "subscription-tax",
  "Broken handoffs": "broken-handoffs",
};
export function bookingUrl(_name: string, _email: string, _notes?: string) {
  return calendar;
}
async function sendLeadReply(d: {
  name: string;
  email: string;
  topic: string;
  trade?: string | undefined;
  revenue?: string | undefined;
  problem?: string | undefined;
  timeline?: string | undefined;
  raw: string;
  hash: string;
}) {
  const first = d.name.trim().split(/\s+/)[0] ?? "";
  const greeting = /^[\p{L}'-]{1,30}$/u.test(first) ? `Hi ${first},` : "Hi there,";
  const fitNote = d.trade ? [d.trade, d.revenue, d.problem, d.timeline].filter(Boolean).join(" · ") : d.topic;
  const offer = auditOffers.find(o => o.name === d.topic);
  const bookUrl = offer ? "https://businessforensics.tech/" + offer.slug : bookingUrl(d.name, d.email, fitNote);
  let data: Record<string, unknown>;
  if (d.topic === "Owner Score results") {
    const m = /Owner Score:\s*(\d{1,3})\s*\/\s*100/.exec(d.raw);
    if (!m) return;
    const score = Math.min(100, Number(m[1]));
    const band = bands.find(([min]) => score >= min)![1];
    const gapName = Object.keys(gaps).find((g) => new RegExp("Biggest gap:[^\\n]*" + g, "i").test(d.raw));
    data = { greeting, kind: "score", bookUrl, score, band, gap: gapName, gapUrl: gapName ? "https://businessforensics.tech/learn/" + (gaps[gapName] === "broken-handoffs" ? "system-disconnect" : gaps[gapName]) : undefined };
  } else {
    const priority = d.topic === "Enterprise AI Team Training" && d.revenue && d.timeline && priorityRevenue.includes(d.revenue) && priorityTimeline.includes(d.timeline);
    data = { greeting, kind: priority ? "book" : "tools", bookUrl: priority ? "https://businessforensics.tech/enterprise-training" : bookUrl };
  }
  try {
    await sendTemplateEmail("lead-reply", d.email, { templateData: data, idempotencyKey: "reply-" + d.hash });
  } catch {
    // The request already reached our inbox; a missed auto-reply is not a failure for the visitor.
  }
}
