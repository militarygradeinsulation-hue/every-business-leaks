import { sendCommandEvent } from './command-bridge.server';
import { readForm, tooFrequent } from "./inquiry-guard.server";
import { z } from "zod";
import {
  EmailDeliveryError,
  sendTemplateEmail,
  type EmailDeliveryDiagnostics,
} from "./email-templates/send-email";
import { guestMailto, inbox } from "@/site/forensics/contact";

const details = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(90)
    .regex(/^[^\p{Cc}\u2028\u2029]+$/u),
  email: z.string().trim().email().max(254),
  story: z.string().trim().min(1).max(1500),
  // Leave the visually hidden spam trap empty.
  fax: z.literal("").optional(),
});

const messages = {
  200: "Thank you. Your guest inquiry is on its way to the podcast team. We’ll use your email to follow up if your story fits an episode.",
  400: "Check your name, email and story. Then try again.",
  403: "Please use the guest form on our website.",
  413: "Please use 1,500 characters or fewer.",
  429: "Please wait a few minutes before trying again, or email your story directly.",
  503: "We couldn’t confirm your submission. Try again or email your story directly.",
} as const;

function respond(
  request: Request,
  status: keyof typeof messages,
  diagnostics?: EmailDeliveryDiagnostics,
) {
  const message = messages[status];
  const headers: Record<string, string> = {
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex",
  };
  if (status === 503 && diagnostics) {
    headers["X-Podcast-Delivery-Stage"] = diagnostics.stage;
    headers["X-Podcast-Delivery-Category"] = diagnostics.category;
    if (diagnostics.providerStatus !== undefined) {
      headers["X-Podcast-Provider-Status"] = String(diagnostics.providerStatus);
    }
  }
  if (request.headers.get("accept")?.includes("application/json")) {
    return Response.json(
      { sent: status === 200, message },
      { status, headers },
    );
  }
  // Standard form submissions also work when JavaScript is disabled.
  const title = status === 200 ? "Guest inquiry sent" : "Check your inquiry";
  return new Response(
    `<!doctype html><html lang="en"><head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${title} | The ExtraOrdinary Podcast</title>
    <link rel="stylesheet" href="/forensics/style.css">
    <link rel="stylesheet" href="/forensics/story.css"></head>
    <body><main class="wrap chapter"><div class="tag">The ExtraOrdinary Podcast</div>
    <h1>${title}</h1><p>${message}</p>
    <p><a class="guideLink" href="${guestMailto}">${inbox}</a></p>
    <a class="guideLink" href="/podcast">Back to the podcast</a></main></body></html>`,
    {
      status,
      headers: { ...headers, "Content-Type": "text/html; charset=utf-8" },
    },
  );
}

export async function submitGuestInquiry(request: Request): Promise<Response> {
  const origin = request.headers.get("origin");
  if (
    (origin && origin !== new URL(request.url).origin) ||
    request.headers.get("sec-fetch-site") === "cross-site"
  ) {
    return respond(request, 403);
  }
  if (
    request.headers.get("content-type")?.split(";")[0]?.trim() !==
    "application/x-www-form-urlencoded"
  ) {
    return respond(request, 400);
  }
  const form = await readForm(request).catch(() => null);
  if (!form) return respond(request, 413);
  const parsed = details.safeParse(Object.fromEntries(form));
  if (!parsed.success) return respond(request, 400);
  if (tooFrequent(request.headers.get("cf-connecting-ip")))
    return respond(request, 429);

  const { name, email, story } = parsed.data;
  let commandReceived = false;
  try {
    // A retry of the same pitch within this hour should only send one message.
    const data = JSON.stringify([
      name,
      email,
      story,
      Math.floor(Date.now() / 3_600_000),
    ]);
    const hash = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(data),
    );
    const id = Array.from(new Uint8Array(hash), (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("");
    commandReceived=await sendCommandEvent({key:"podcast-"+id,kind:"podcast",name,email,topic:"Podcast guest inquiry",summary:story});
    const result = await sendTemplateEmail("podcast-guest", inbox, {
      templateData: { name, email, story },
      replyTo: email,
      idempotencyKey: "podcast-" + id,
    });
    return result.sent || commandReceived
      ? respond(request, 200)
      : respond(request, 503, result.diagnostics);
  } catch (error) {
    if(commandReceived)return respond(request,200);
    if (error instanceof EmailDeliveryError) {
      return respond(request, 503, error);
    }
    // Failures before the mail helper also expose only a fixed stage label.
    const diagnostics: EmailDeliveryDiagnostics = {
      stage: "prepare_delivery",
      category: "other",
    };
    console.error("[podcast-guest]", {
      event: "podcast_guest_failed",
      ...diagnostics,
    });
    return respond(request, 503, diagnostics);
  }
}
