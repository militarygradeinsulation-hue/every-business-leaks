# Aetheris Red homepage release

The public homepage renders the built Aetheris Red design from militarygradeinsulation-hue/Aetheris-Red-Website commit a670624df0b6c9b6c86194be9f47416145a7f47b. Build the source with `npm run build -- --base=/red-release/`. Copy only the referenced compiled CSS, JS, imported images, and used public artwork into public/red-release/assets, then update redRelease in src/site/forensics/red-home.server.ts. Keep a GitHub PR and test results for each release.

The original homepage remains available at /?design=classic; existing pricing, checkout, inquiry, actual leak scanner, public reports, guides, podcast and portal routes are untouched. Incoming historical section anchors are redirected to the original page. No duplicate backend or authentication mechanism is introduced. Source applications hosted separately should forward inquiries to the actual existing site's form.

Rollback: revert the homepage integration commit or use /?design=classic. Do not change the domain, database, authentication, or Lovable AI configuration.

December 30 Studio parity: compared the deployed AI Studio bundle index-Xov4zAFB.js (SHA256 prefix 08737e994767ca7) and restored the unsynced Command demo, podcast beam, depth layers, autonomous Mindprint and combined checkpoint section. Existing secure and transactional links are preserved.

Command access CTA: primary button opens the real inquiry form with Command focus; established clients have a secondary portal sign-in.

Real inquiry CTAs: removed the two-minute scan simulation, fake progress/findings, and public Command demo. Scan requests and the six pricing cards open the Red inquiry form with the selected service and existing backend topic; client sign-in and real contact links remain. The classic tool and service routes are preserved for existing links.

December 31 methodology marquee: founder-provided LinkedIn list consolidated to 30 degree, credential, training, recognition and service cards. Compact single left-moving rail in the footer; 28 issuer marks and two custom credential tiles, pause/resume and reduced-motion support; no credential IDs or issuer endorsement claims.

December 31 case folder: four existing public report PDFs (Stay Dry Roofing, GPD Group, 1795 Group and Hamida Architects), using actual first-page cover thumbnails and direct PDF links, not new case claims. Red folder opens/closes with keyboard support and reduced motion. Footer resource links precede the credential rail and the copyright/legal line is last.
