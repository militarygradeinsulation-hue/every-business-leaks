# Aetheris AI advisory delivery playbook

## Offer
Two 90-minute paid audits at $1,200 each: AI Business Audit and AI Setup Audit. No custom coding, live repairs, on-call support or automatic monitoring. The first audit is independent of subsequent training or advice. Do not change prior signed contracts.

## Required payment setup (not activated)
1. Create two one-time Stripe products at 1200 USD with separate hosted Payment Links. Verify in a Stripe sandbox first. Use a private paid-audit calendar, not the former free-discovery calendar.
2. Configure successful payment confirmation and private scheduling handoff. Before enabling checkout, implement verified signed webhook fulfillment for checkout.session.completed and checkout.session.async_payment_succeeded, gated on paid status, with idempotency, failure handling and reconciliation. A success redirect alone is not proof of payment. Do not publish a private calendar link or grant a slot without verified payment. Until this is in place, use the invoice request and manually verify payment.
3. Set STRIPE_BUSINESS_AUDIT_PAYMENT_LINK and STRIPE_SETUP_AUDIT_PAYMENT_LINK in server environment configuration. Set AUDIT_CHECKOUT_READY=true only after the correct prices, merchant, booking flow, privacy terms, webhook and test cases are verified. No credentials in Git.
4. Confirm recording consent from each participant, 24-hour rescheduling terms, permitted AI providers, model training settings off, retention and access before intake or recording. Record no call without consent.

## Pre-call preparation (manual template; no automatic AI spending)
Use only after explicit client consent and in an approved account with model training disabled. Remove private identifiers. Inputs: five intake answers, audit type and approved context.

Prompt: Extract confirmed facts, unsupported statements, missing metrics and gaps. For each gap, list one neutral question and evidence to request. For a business audit, order questions Found, Chosen, Delivered, Back. For a setup audit, check prompt libraries, data flows, privacy, permissions and risky configurations. Do not invent data. Do not propose live changes.

## 90-minute session
0–10: confirm scope, consent and business context. 10–55: identify first broken node or map existing AI configuration. 55–75: rank three priorities, including non-AI options. 75–90: confirm assumptions, owners and next steps. Ask: does this require AI? Can we state expected financial or time return in one plain sentence? Address the first broken node before downstream work. No live changes.

## Post-call pack (target within 60 minutes)
Inputs: approved transcript and intake. Prompt: produce executive summary, confirmed facts with references, first broken node, three ranked recommendations, what works, what to leave alone, non-AI alternatives, risks and assumptions. Show time and money math with units and source. Keep verified past losses, modeled future savings, potential sales and capacity gains separate. Give a 30/60/90 day roadmap with owners, measures and resources. Include recording and transcript only through agreed delivery channels. Mark unknowns. Do not guarantee ROI. Review every number and citation before sending.

This is an operational template, not an active Claude skill or automated delivery pipeline. Practice on consented sample data; validate turnaround and collect genuine feedback.

## Follow-on
Offer one-on-one founder training, enterprise team training (L&D buyers, virtual or on-site) or monthly strategic advice with a separate written quote. Refer heavy builds only after confirming a qualified partner and obtaining client permission. Request testimonials only after delivery; publish only with consent.
