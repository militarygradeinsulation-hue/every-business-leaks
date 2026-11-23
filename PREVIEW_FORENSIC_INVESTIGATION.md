# Forensic investigation branch preview

Preview branch: `preview/forensic-investigation-redesign-20261123`
Preview branch homepage: `/` (redesigned)
Additional preview route: `/investigate`
Original site comparison: `/original`
Production `main` branch: unchanged

## Purpose

This is a **review-only, interactive design preview** built on a separate GitHub branch. Its homepage now displays the redesigned experience. The original branch homepage has been preserved at `/original`. Nothing has been merged or published to the existing production website. No Lovable credits or external scanning services were used.

## Included

- Focused homepage concept with one website-entry action
- Six-stage clickable Business X-Ray investigation
- Missing Information Triangulation: clues, alternative explanations, unknown records, disproof and next tests
- Report-integrity panel highlighting contradictions and gaps in the 22 Nov 2026 historical archive
- Client-input-only economic scenario calculator that does not claim to discover lost revenue
- Deterministic example output from three Ask This Report prompts
- Clear draft offer cards (Free, $100 Report, $200 bundle, $300 Command Center)
- Mobile and reduced-motion responsive design
- Unit tests for source status, URL parsing, opportunity model and evidence gate
- Noindex metadata for the preview

## What is intentionally **not** connected

- A live company scan or crawler. Typing a URL **does not perform a scan**.
- Real financial figures, verified customer evidence, CRM, or Mindprint records.
- AI output generation, email delivery, payments, booking, or Command Center writes.
- Live report/PDF evidence reconciliation. The quality gate demonstrates how validation should work; it does not fix the existing report-generation backend.

## Preview locally

```sh
git fetch origin
git switch preview/forensic-investigation-redesign-20261123
bun install --frozen-lockfile
bun run test
bun run build
bun run dev
```

Open `http://localhost:5173/` (or the port printed by Vite) to see the redesign. Open `/original` to compare with the original and `/investigate` as an alternate preview path.

For a public staging URL, deploy **this branch** to a separate preview environment. Do not deploy the default branch, change the production domain, merge the pull request, or share production credentials. A GitHub branch alone does not automatically create a public preview URL.

## Report source and integrity

Source: the user's uploaded 92-page historical archive generated Nov 22, 2026. The document explicitly says **NOT VERIFIED**. It identifies 21 claims, 18 findings (2 marked verified), and 16 inferred or unverified findings. It describes only 3 financial estimates as sufficiently evidenced while also listing 12 priced items in the ledger, and it contains missing evidence links and monetary mismatches. The design intentionally holds dollar claims for review rather than calling them confirmed losses.

## Recommended production follow-up

1. Wire the public-site scan through a server-side approved scanning endpoint with authentication, rate limiting, and SSRF protections. Do not use the browser to crawl arbitrary sites.
2. Add source-level snapshot URLs, timestamps, collected values, and claim IDs to each observation. Cross-check against live DOM and known booking links before labeling absences.
3. Replace canned triangulation evidence with separately sourced observations and a human-review workflow.
4. Reconcile all priced items and report totals against a canonical ledger. Keep unknowns unpriced until actual baseline data is available.
5. Connect Ask This Report to a permissioned provider, with evidence references and explicit approval for external actions.
6. Run user testing on desktop, iPhone and Android; confirm no lost data, usability issues, or unverified financial claims.
