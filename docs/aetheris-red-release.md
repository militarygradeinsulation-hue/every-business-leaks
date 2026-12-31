# Aetheris Red homepage release

The public homepage renders the built Aetheris Red design from militarygradeinsulation-hue/Aetheris-Red-Website commit 9c1e6af8524f9833a05da994d7286bbeb3026ac1. Build the source with `npm run build -- --base=/red-release/`. Copy only the referenced compiled CSS, JS, imported images, and used public artwork into public/red-release/assets, then update redRelease in src/site/forensics/red-home.server.ts. Keep a GitHub PR and test results for each release.

The original homepage remains available at /?design=classic; existing pricing, checkout, inquiry, actual leak scanner, public reports, guides, podcast and portal routes are untouched. Incoming historical section anchors are redirected to the original page. No duplicate backend or authentication mechanism is introduced. Source applications hosted separately should forward inquiries to the actual existing site's form.

Rollback: revert the homepage integration commit or use /?design=classic. Do not change the domain, database, authentication, or Lovable AI configuration.
