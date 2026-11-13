# Private portal access configuration

The public website stays open. Only `/portal` is behind an access-code gate.

## Required private server environment variables

Set both variables in the **server environment** of the Every Business Leaks project:

- `PORTAL_ACCESS_CODE`: a unique, random code with **at least 12 characters**. Share only with authorized users.
- `PORTAL_SESSION_SECRET`: a separate random signing secret with **at least 32 characters**.

Do not put either secret in GitHub, a `VITE_` variable, public source code, the browser, or shared documentation.

The linked applications remain independent: the website access code unlocks only the private directory. Each destination still enforces its own login.

## Behavior

- Without both secrets, `/portal` **fails closed (HTTP 503)**. No quick links are shown.
- The user enters the access code in a password field. The server verifies it.
- Successful entry creates an eight-hour HMAC-signed, Secure, HttpOnly, SameSite=Strict cookie.
- Invalid codes are rejected. Five failed attempts trigger a 15-minute, **per-worker** cooldown.
- There is a visible **Lock this portal** option and the cookie expires automatically.
- Portal pages are sent with no-store, noindex, CSP, frame and content-type protections.
- Access codes are not stored in browser storage or sent to linked sites.
- Session revocation: change `PORTAL_SESSION_SECRET` to invalidate existing sessions.

## Additional production security

The in-memory login-attempt cooldown is not shared across server instances or deployments. For stronger protection, enable platform-wide / Cloudflare edge rate limiting on POST `/portal`. Consider a formal identity provider or individual user accounts for production-grade access control. Do not use a short numeric PIN.

## Deployment

1. Merge code in GitHub.
2. Configure both private environment variables in the website's production hosting/project settings. This cannot be performed through the currently connected Lovable API.
3. Publish the synced GitHub build through Lovable's publish operation only (no AI-building prompt).
4. Test: unauthenticated GET `/portal` shows the code form, bad code is denied, correct code shows all five options, logout removes access.
5. Confirm both new external destinations work and retain their own login protections.

## Quick access links

- Aetheris Command: https://aetheriscommand.lovable.app/command
- Forensic AI: https://forensicai.technology

Also kept: owner/admin, team/partner, and client account login options.
