import * as React from 'react'
import { render } from '@react-email/render'
import { EmailAPIError, sendLovableEmail } from '@lovable.dev/email-js'
import { TEMPLATES } from './registry'

// Server-only: reads LOVABLE_API_KEY. Never import from client components.

// Configuration baked in at scaffold time
const SITE_NAME = "Every Business Leaks"
// SENDER_DOMAIN is the verified sender FQDN: a delegated subdomain (e.g., "notify.example.com"), or, on a
// domain registered through Lovable, the domain itself or a name under it (e.g., "example.com", "app.example.com").
// It MUST match the sender verified in Lovable's email setup.
const SENDER_DOMAIN = "josephtoneymsbaibm.com"
// FROM_DOMAIN is the domain shown in the From: header (e.g., "example.com").
// Can be the root domain when display_from_root is enabled — this is cosmetic only.
const FROM_DOMAIN = "josephtoneymsbaibm.com"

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
  if (/^(sender|sender_domain|domain)_(missing|invalid|not_found|unverified|not_verified|inactive|disabled|not_allowed|mismatch)$/.test(code) || code === 'emails_disabled') return 'sender'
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

/**
 * Renders a registered template and sends it through Lovable's managed email
 * API. Suppression, retries, and rate limits are enforced by Lovable
 * server-side. A suppressed recipient is an expected outcome
 * ({ sent: false }); other failures throw only controlled delivery diagnostics.
 */
export async function sendTemplateEmail(
  templateName: string,
  to: string,
  options: SendTemplateEmailOptions = {}
): Promise<SendTemplateEmailResult> {
  let stage: EmailDeliveryStage = 'configuration'
  try {
    const apiKey = process.env['LOVABLE_API_KEY']
    if (!apiKey) throw new EmailDeliveryError(stage, 'auth')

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
    const response = await sendLovableEmail(
      {
        to: recipient,
        from: { name: SITE_NAME, address: `noreply@${FROM_DOMAIN}` },
        sender_domain: SENDER_DOMAIN,
        subject,
        html,
        text,
        purpose: 'transactional',
        label: templateName,
        idempotency_key: options.idempotencyKey || crypto.randomUUID(),
        ...(options.replyTo ? { reply_to: options.replyTo } : {}),
      },
      { apiKey, sendUrl: process.env['LOVABLE_SEND_URL'] }
    )
    if (response.success === false) throw new EmailDeliveryError(stage)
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
