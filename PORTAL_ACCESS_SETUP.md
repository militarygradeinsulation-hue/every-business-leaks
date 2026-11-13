# Short PIN unlock

The website now supports a four-digit PIN checked **only by the server** using the
Aetheris Supabase project's private database. The PIN is not committed to
GitHub or bundled into the public website.

- PIN is stored as a salted bcrypt hash in `bfl_private.portal_pin`.
- A Supabase Edge Function `bfl-portal-pin` verifies login requests and
  checks private sessions. It holds the Supabase service-role credential only
  in the Supabase runtime.
- Per-source and global login attempt limits are enforced in PostgreSQL.
- A successful PIN grants a random 256-bit session token. The browser receives
  an 8-hour Secure, HttpOnly, SameSite=Strict cookie.
- The database stores **only SHA-256 hashes** of the random session tokens.
- Logging out revokes the database session.
- If the database or verification endpoint fails, PIN login remains locked.
- The original longer access code remains available as a separate backup.

The code gate protects only the **portal's five quick links**. The external
applications require their own separate logins. A four-digit PIN is unsuitable
for confidential business documents or private client data. Consider individual
accounts or SSO if the portal grows beyond link access.

The verification service is deployed to Supabase project
`xcjvcmdehyybyhkwnnhs` and called from `src/lib/portal-access.server.ts`.
No client-side JavaScript or VITE secrets are used to verify the PIN.

---

# Portal login is activated without Lovable secrets

The **Every Business Leaks** portal uses a high-entropy, one-time-provisioned shared access code. The site stores **only its SHA-256 verifier** in the GitHub code. The actual credential was given privately to the site owner and must never be published in the repository.

## Usage

1. Open https://businessforensics.tech/portal or the site's /portal route.
2. Enter the private access code provided to the owner.
3. The code unlocks the five quick links. Each external service still has its own separate login.
4. The site remembers authorization in a Secure, HttpOnly, SameSite=Strict cookie with an eight-hour expiration.
5. Choose **Lock this portal** to clear the cookie.

The server compares the submitted code to the SHA-256 verifier. The portal is not a public client-side code comparison.

## Security and limitations

- This is a **shared code for a link directory**, not a replacement for individual user accounts or SSO. Do not put confidential documents behind this shared gate.
- The provisioned code has at least 192 bits of random entropy; a public one-way SHA-256 verifier is not realistically reversible.
- When no server-side session secret exists, the secure HttpOnly cookie carries the access credential as a bearer value. The server checks it on each request and rejects cookies older than eight hours. Protect the device, never disclose the code, and use HTTPS.
- Changing the verifier in the server-only source module revokes existing shared access credentials. Rotate immediately if the code is exposed.
- A basic in-memory rate limiter protects each active runtime instance. Enable hosting-level rate limiting on POST /portal for stronger protection.
- All portal responses have no-store, noindex, restrictive CSP, and frame protections.
- External apps linked from this directory enforce their own login rules.

## Optional upgrade to separately managed secrets

The server also supports these private environment variables if later supplied through supported hosting controls:

- `PORTAL_ACCESS_CODE` (12+ characters)
- `PORTAL_SESSION_SECRET` (32+ high-entropy characters)

With both variables configured, that code uses a HMAC-signed session without storing the credential in a cookie. The provisioned fallback code remains active until its hash is removed or rotated.

Never put actual secrets in `VITE_*` variables, the browser, or public GitHub files.

## Quick links

- Owner / Admin
- Rep / Partner
- Client Account
- Aetheris Command: https://aetheriscommand.lovable.app/command
- Forensic AI: https://forensicai.technology
