# Aetheris Red homepage release

The public homepage renders the built Aetheris Red design from militarygradeinsulation-hue/Aetheris-Red-Website commit 5179889823954a3d2174558c2aea1aab7b9e862d. Build the source with `npm run build -- --base=/red-release/`. Copy only the referenced compiled CSS, JS, imported images, and used public artwork into public/red-release/assets, then update redRelease in src/site/forensics/red-home.server.ts. Keep a GitHub PR and test results for each release.

The original homepage remains available at /?design=classic; existing pricing, checkout, inquiry, actual leak scanner, public reports, guides, podcast and portal routes are untouched. Incoming historical section anchors are redirected to the original page. No duplicate backend or authentication mechanism is introduced. Source applications hosted separately should forward inquiries to the actual existing site's form.

Rollback: revert the homepage integration commit or use /?design=classic. Do not change the domain, database, authentication, or Lovable AI configuration.

December 30 Studio parity: compared the deployed AI Studio bundle index-Xov4zAFB.js (SHA256 prefix 08737e994767ca7) and restored the unsynced Command demo, podcast beam, depth layers, autonomous Mindprint and combined checkpoint section. Existing secure and transactional links are preserved.

Command access CTA: primary button opens the real inquiry form with Command focus; established clients have a secondary portal sign-in.

Real inquiry CTAs: removed the two-minute scan simulation, fake progress/findings, and public Command demo. Scan requests and the six pricing cards open the Red inquiry form with the selected service and existing backend topic; client sign-in and real contact links remain. The classic tool and service routes are preserved for existing links.

December 31 methodology marquee: founder-provided LinkedIn list consolidated to 30 degree, credential, training, recognition and service cards. Compact single left-moving rail in the footer; 28 issuer marks and two custom credential tiles, pause/resume and reduced-motion support; no credential IDs or issuer endorsement claims.

December 31 case folder: four existing public report PDFs (Stay Dry Roofing, GPD Group, 1795 Group and Hamida Architects), using actual first-page cover thumbnails and direct PDF links, not new case claims. Red folder opens/closes with keyboard support and reduced motion. Footer resource links precede the credential rail and the copyright/legal line is last.

December 31 Command consolidation: removed duplicate ecosystem showcase before pricing and restored the original interactive public Command demo, confined to the Command section. Sample company/figures explicitly disclosed; inquiry and portal remain real. Expand and direct-demo link retain access.

December 31 adaptive performance: initial main script decreased from 963 KB to 388 KB before gzip by loading Three.js only near Mindprint. The browser locally observes frame intervals and uses full, balanced and lite tiers; sustained slow windows step down quality without oscillation. Hidden/offscreen effects stop, canvas pixel density and work are capped, device hints and reduced motion are honored, and lite renders the original brain art plus native scroll controls. The original interactive Command demo loads on demand on constrained devices; approved inquiry and portal links unchanged. No performance telemetry is transmitted.

December 31 scanner restoration: photo-to-ASCII clipping remains active at full, balanced and lite quality. Only visible cards are clipped, geometry is cached, particles are full-tier only and offscreen work pauses. Explicit reduced-motion preference still enables native horizontal scrolling.
December 31 INP: memoized the major visual sections, case archive, credential rail and modal shells, with stable callbacks and cursor configuration. The Solutions menu owns its open state, and the custom cursor uses event-target hit testing instead of per-frame page queries. Pointer, menu and modal updates no longer re-render unrelated sections; each section keeps its own interactions and adaptive quality behavior.

December 31 Signal Capture: the independent lightweight visitor offer is mounted alongside the Golden Report and Mindprint sections without rebuilding or regressing the separate INP-tuned homepage bundle. Visitors choose a genuine free tool and submit a normalized company or personal LinkedIn reference. Native Aetheris systems handle mailbox verification, report generation, secure delivery, and consented follow-up; URLs never carry email or report data. Owner Score is the existing real diagnostic.

The marketing preference defaults to no tracking, can be withdrawn, and optional return-interest event data contains only category and random event identifier. Existing signed Command intake records opted-in anonymous interests separately from verified leads. Retargeting is dormant until approved public tag identifiers are configured server-side as SIGNAL_GOOGLE_ADS_ID (AW-numeric) or SIGNAL_LINKEDIN_PARTNER_ID (numeric); no ad campaign, budget, audience upload, or personal match is created. Advertising tags load only on the clean home URL after opt-in. Do not put private records or access codes in tag parameters.
