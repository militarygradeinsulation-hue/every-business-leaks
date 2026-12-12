import * as React from 'react'
import { render } from '@react-email/render'
import { EmailAPIError, sendLovableEmail } from '@lovable.dev/email-js'
import { TEMPLATES } from './registry'

// Server-only. Reads LOVABLE_API_KEY, MAILGUN_API_KEY or RESEND_API_KEY from the
// environment. Never import from client components.

// Configuration. Set EMAIL_SENDER_DOMAIN / EMAIL_FROM_DOMAIN to the sender that is
// actually verified with the mail provider; the scaffold default is a placeholder
// and will be rejected (403) until a real sender is configured.
const SITE_NAME = process.env["EMAIL_SITE_NAME"] || "Every Business Leaks"
// SENDER_DOMAIN is the verified sender FQDN: a delegated subdomain (e.g., "notify.example.com"), or, on a
// domain registered through Lovable, the domain itself or a name under it (e.g., "example.com", "app.example.com").
// It MUST match the sender verified in Lovable's email setup.
const SENDER_DOMAIN = process.env["EMAIL_SENDER_DOMAIN"] || "josephtoneymsbaibm.com"
// FROM_DOMAIN is the domain shown in the From: header (e.g., "example.com").
// Can be the root domain when display_from_root is enabled — this is cosmetic only.
const FROM_DOMAIN = process.env["EMAIL_FROM_DOMAIN"] || SENDER_DOMAIN
const FROM_ADDRESS = process.env["EMAIL_FROM_ADDRESS"] || `noreply@${FROM_DOMAIN}`

export type EmailDeliveryStage =
  | 'configuration'
  | 'render_html'
  | 'render_text'
  | 'subject'
  | 'provider'
  | 'prepare_delivery'

export type EmailDeliveryCategory = 'auth' | 'sender' | 'rate_limit' | 'suppressed' | 'other'

export interface EmailDeliveryDiagnostics {
  stage: EmailDeliveryStage
  category: EmailDeliveryCategory
  providerStatus?: number | undefined
}

// Never retain the original error: provider messages can contain private data.
export class EmailDeliveryError extends Error implements EmailDeliveryDiagnostics {
  constructor(
    readonly stage: EmailDeliveryStage,
    readonly category: EmailDeliveryCategory = 'other',
    readonly providerStatus?: number,
  ) {
    super('Email delivery failed')
    this.name = 'EmailDeliveryError'
  }
}

function providerCategory(error: EmailAPIError): EmailDeliveryCategory {
  const code = error.code ?? ''
  if (code === 'recipient_suppressed') return 'suppressed'
  if (error.status === 429 || /^(rate_limited|rate_limit_exceeded)$/.test(code)) return 'rate_limit'
  if (error.status === 401 || /^(unauthorized|authentication_failed|(invalid|missing|expired)_(api_key|token))$/.test(code)) return 'auth'
  if (/^(sender|sender_domain|domain)_(missing|invalid|not_found|unverified|not_verified|inactive|disabled|not_allowed|mismatch|not_owned|forbidden|restricted)$/.test(code)) return 'sender'
  if (/^(forbidden|insufficient_scope|missing_scope|emails_disabled|email_disabled|project_disabled|plan_required|subscription_required)$/.test(code)) return 'sender'
  return 'other'
}

/** Categories for plain HTTP failures from Mailgun or Resend. */
function httpCategory(status: number): EmailDeliveryCategory {
  if (status === 429) return 'rate_limit'
  if (status === 401) return 'auth'
  if (status === 403) return 'sender'
  return 'other'
}

function safeProviderStatus(status: number): number | undefined {
  return Number.isInteger(status) && status >= 100 && status <= 599 ? status : undefined
}

export type SendTemplateEmailResult =
  | { sent: true }
  | { sent: false; reason: 'recipient_suppressed'; diagnostics: EmailDeliveryDiagnostics }

export interface SendTemplateEmailOptions {
  templateData?: Record<string, any>
  /** Dedupes retries of the same logical send; defaults to a random UUID (no dedupe). */
  idempotencyKey?: string
  replyTo?: string
}

interface OutgoingMail {
  to: string
  subject: string
  html: string
  text: string
  replyTo?: string | undefined
  idempotencyKey: string
  label: string
}

/**
 * Transport order: Mailgun, then Resend, then Lovable's managed API.
 * Any provider can be selected explicitly with EMAIL_TRANSPORT. Lovable only
 * delivers for a sender domain that is verified and Active in its dashboard,
 * so an unset or unverified EMAIL_SENDER_DOMAIN returns 403 from the provider.
 */
type Transport = 'lovable' | 'mailgun' | 'resend' | 'gmail'

function selectTransport(): Transport {
  const explicit = process.env['EMAIL_TRANSPORT']
  if (explicit === 'lovable' || explicit === 'mailgun' || explicit === 'resend' || explicit === 'gmail') return explicit
  // The owner's connected Gmail account sends notifications without a verified sender domain.
  if (process.env['GOOGLE_MAIL_API_KEY'] && process.env['LOVABLE_API_KEY']) return 'gmail'
  if (process.env['MAILGUN_API_KEY']) return 'mailgun'
  if (process.env['RESEND_API_KEY']) return 'resend'
  return 'lovable'
}

async function sendWithMailgun(mail: OutgoingMail) {
  const key = process.env['MAILGUN_API_KEY']!
  const domain = process.env['MAILGUN_DOMAIN'] || FROM_DOMAIN
  // EU domains live on a separate host; default to it unless told otherwise.
  const region = (process.env['MAILGUN_REGION'] || '').toLowerCase()
  const base = process.env['MAILGUN_BASE_URL'] || (region === 'us' ? 'https://api.mailgun.net' : 'https://api.eu.mailgun.net')
  const form = new URLSearchParams({
    from: `${SITE_NAME} <${FROM_ADDRESS}>`,
    to: mail.to,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
    'o:tag': mail.label,
  })
  if (mail.replyTo) form.set('h:Reply-To', mail.replyTo)
  const response = await fetch(`${base}/v3/${encodeURIComponent(domain)}/messages`, {
    method: 'POST',
    headers: { authorization: `Basic ${btoa(`api:${key}`)}` },
    body: form,
  })
  if (!response.ok) throw new EmailDeliveryError('provider', httpCategory(response.status), response.status)
}

const b64 = (s: string) =>
  btoa(Array.from(new TextEncoder().encode(s), (b) => String.fromCharCode(b)).join(''))
const mimeHeader = (v: string) => (/^[\x20-\x7E]*$/.test(v) ? v : `=?UTF-8?B?${b64(v)}?=`)
const noBreaks = (v: string) => v.replace(/[\r\n]+/g, ' ')

async function sendWithGmail(mail: OutgoingMail) {
  const boundary = crypto.randomUUID()
  const lines = [
    // Gmail fills in the connected account's address; only the display name is set here.
    `From: ${mimeHeader(SITE_NAME)}`,
    `To: ${noBreaks(mail.to)}`,
    `Subject: ${mimeHeader(noBreaks(mail.subject))}`,
    ...(mail.replyTo ? [`Reply-To: ${noBreaks(mail.replyTo)}`] : []),
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    b64(mail.text),
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    b64(mail.html),
    `--${boundary}--`,
  ]
  const raw = b64(lines.join('\r\n')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  const response = await fetch('https://connector-gateway.lovable.dev/google_mail/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${process.env['LOVABLE_API_KEY']}`,
      'x-connection-api-key': process.env['GOOGLE_MAIL_API_KEY']!,
      'content-type': 'application/json',
    },
    body: JSON.stringify({ raw }),
  })
  if (!response.ok) throw new EmailDeliveryError('provider', httpCategory(response.status), safeProviderStatus(response.status))
}

async function sendWithResend(mail: OutgoingMail) {
  const key = process.env['RESEND_API_KEY']!
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: `${SITE_NAME} <${FROM_ADDRESS}>`,
      to: [mail.to],
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
      ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
    }),
  })
  if (!response.ok) throw new EmailDeliveryError('provider', httpCategory(response.status), response.status)
}

/**
 * Renders a registered template and sends it through the configured transport.
 * Suppression, retries, and rate limits are enforced provider-side. A suppressed
 * recipient is an expected outcome ({ sent: false }); other failures throw only
 * controlled delivery diagnostics.
 */
export async function sendTemplateEmail(
  templateName: string,
  to: string,
  options: SendTemplateEmailOptions = {}
): Promise<SendTemplateEmailResult> {
  let stage: EmailDeliveryStage = 'configuration'
  try {
    const transport = selectTransport()
    const template = TEMPLATES[templateName]
    if (!template) throw new EmailDeliveryError(stage)

    // Template-level `to` takes precedence — notification templates always
    // send to their fixed address.
    const recipient = template.to || to
    if (!recipient) throw new EmailDeliveryError(stage)

    const templateData = options.templateData ?? {}
    stage = 'render_html'
    const element = React.createElement(template.component, templateData)
    const html = await render(element)
    stage = 'render_text'
    const text = await render(element, { plainText: true })
    stage = 'subject'
    const subject =
      typeof template.subject === 'function'
        ? template.subject(templateData)
        : template.subject

    stage = 'provider'
    const mail: OutgoingMail = {
      to: recipient,
      subject,
      html,
      text,
      replyTo: options.replyTo,
      idempotencyKey: options.idempotencyKey || crypto.randomUUID(),
      label: templateName,
    }

    if (transport === 'gmail') {
      await sendWithGmail(mail)
    } else if (transport === 'mailgun') {
      await sendWithMailgun(mail)
    } else if (transport === 'resend') {
      await sendWithResend(mail)
    } else {
      const apiKey = process.env['LOVABLE_API_KEY']
      if (!apiKey) throw new EmailDeliveryError('configuration', 'auth')
      const response = await sendLovableEmail(
        {
          to: recipient,
          from: { name: SITE_NAME, address: FROM_ADDRESS },
          sender_domain: SENDER_DOMAIN,
          subject,
          html,
          text,
          purpose: 'transactional',
          label: templateName,
          idempotency_key: mail.idempotencyKey,
          ...(options.replyTo ? { reply_to: options.replyTo } : {}),
        },
        { apiKey, sendUrl: process.env['LOVABLE_SEND_URL'] }
      )
      if (response.success === false) throw new EmailDeliveryError(stage)
    }
  } catch (error) {
    const failure = error instanceof EmailDeliveryError
      ? error
      : error instanceof EmailAPIError
        ? new EmailDeliveryError(stage, providerCategory(error), safeProviderStatus(error.status))
        : new EmailDeliveryError(stage)
    const diagnostics: EmailDeliveryDiagnostics = {
      stage: failure.stage,
      category: failure.category,
      ...(failure.providerStatus === undefined ? {} : { providerStatus: failure.providerStatus }),
    }
    // Only fixed labels and a bounded HTTP status. Do not log the error or input.
    console.error('[email-delivery]', { event: 'template_email_failed', ...diagnostics })
    if (error instanceof EmailAPIError && error.code === 'recipient_suppressed') {
      return { sent: false, reason: 'recipient_suppressed', diagnostics }
    }
    throw failure
  }

  return { sent: true }
}
