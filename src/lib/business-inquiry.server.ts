import { z } from "zod";
import { inbox } from "@/site/forensics/contact";
import { subjects } from "@/site/forensics/inquiry";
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
  topic: z.enum(subjects),
  message: z.string().trim().min(1).max(1500),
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
    const message = responses[status];
    if (request.headers.get("accept")?.includes("application/json")) {
      return Response.json({ sent, message }, { status, headers });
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
  const { name, email, company, topic, message } = parsed.data;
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
    const result = await sendTemplateEmail("business-inquiry", inbox, {
      templateData: { name, email, company, topic, message },
      replyTo: email,
      idempotencyKey: "business-" + hash,
    });
    return reply(result.sent ? 200 : 503);
  } catch (error) {
    return reply(503, error instanceof EmailDeliveryError ? error : undefined);
  }
}
