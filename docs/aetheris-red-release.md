# Aetheris Red homepage release

The public homepage renders the built Aetheris Red design from militarygradeinsulation-hue/Aetheris-Red-Website commit e2996a3f2c26dfec2281ee4239c2eb57a49317b8. Build the source with `npm run build -- --base=/red-release/`. Copy only the referenced compiled CSS, JS, imported images, and used public artwork into public/red-release/assets, then update redRelease in src/site/forensics/red-home.server.ts. Keep a GitHub PR and test results for each release.

The original homepage remains available at /?design=classic; existing pricing, checkout, inquiry, actual leak scanner, public reports, guides, podcast and portal routes are untouched. Incoming historical section anchors are redirected to the original page. No duplicate backend or authentication mechanism is introduced. Source applications hosted separately should forward inquiries to the actual existing site's form.

Rollback: revert the homepage integration commit or use /?design=classic. Do not change the domain, database, authentication, or Lovable AI configuration.

December 30 Studio parity: compared the deployed AI Studio bundle index-Xov4zAFB.js (SHA256 prefix 08737e994767ca7) and restored the unsynced Command demo, podcast beam, depth layers, autonomous Mindprint and combined checkpoint section. Existing secure and transactional links are preserved.

Command access CTA: primary button opens the real inquiry form with Command focus; established clients have a secondary portal sign-in.
