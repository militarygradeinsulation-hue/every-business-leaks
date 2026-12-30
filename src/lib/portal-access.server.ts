/** Server-only Aetheris portal gate. Configure PORTAL_ACCESS_CODE (12+ chars)
 * and PORTAL_SESSION_SECRET (32+ chars) as PRIVATE server environment variables.
 * A code unlocks this website's link directory, NOT the linked applications.
 */
import { PORTAL_LINKS } from "./portalLinks";

// SHA-256 of a cryptographically random 192-bit access credential. The credential
// itself is never stored in GitHub or exposed to client JavaScript.
const ACTIVATION_CODE_SHA256 = "60ebbafdab2f150d61bef3a1747e12578876c4f878669916bfc4379fd6ab93de";
const PIN_API = "https://xcjvcmdehyybyhkwnnhs.supabase.co/functions/v1/bfl-portal-pin";
const COOKIE = "__Host-aetheris_portal";
const CSRF_COOKIE = "__Host-aetheris_portal_csrf";
const LIFE = 8 * 60 * 60;
const LIMIT = 5;
const WINDOW = 15 * 60 * 1000;
const failures = new Map<string, { count: number; until: number }>();

function envValue(env: unknown, key: "PORTAL_ACCESS_CODE" | "PORTAL_SESSION_SECRET"): string {
  const found = env && typeof env === "object" ? (env as Record<string, unknown>)[key] : undefined;
  return (typeof found === "string" ? found : (process.env[key] ?? "")).trim();
}
function privateSecretsReady(env: unknown): boolean {
  return envValue(env, "PORTAL_ACCESS_CODE").length >= 12 && envValue(env, "PORTAL_SESSION_SECRET").length >= 32;
}
function ready(env: unknown): boolean {
  return privateSecretsReady(env) || /^[a-f0-9]{64}$/.test(ACTIVATION_CODE_SHA256);
}
function bytes(s: string): Uint8Array<ArrayBuffer> {
  return new TextEncoder().encode(s);
}
function hex(a: Uint8Array): string {
  return [...a].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function constantEqual(a: Uint8Array, b: Uint8Array): boolean {
  let difference = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) difference |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return difference === 0;
}
async function digest(value: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", bytes(value)));
}
/** The checked-in verifier is safe against offline guessing because the code has 192 random bits. */
async function matchesActivationCode(candidate: string): Promise<boolean> {
  if (!/^[A-Za-z0-9_-]{20,128}$/.test(candidate)) return false;
  return constantEqual(bytes(hex(await digest(candidate))), bytes(ACTIVATION_CODE_SHA256));
}
async function hmac(value: string, env: unknown): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    bytes(envValue(env, "PORTAL_SESSION_SECRET")),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return hex(new Uint8Array(await crypto.subtle.sign("HMAC", key, bytes(value))));
}
async function createSession(env: unknown): Promise<string> {
  const payload = "v1." + Math.floor(Date.now() / 1000) + "." + crypto.randomUUID();
  return payload + "." + (await hmac(payload, env));
}
/** The PIN itself and the Supabase service-role key are never in the website bundle. */
async function pinService(
  action: "issue" | "verify" | "revoke",
  tokenHash: string,
  pin?: string,
  source?: string,
): Promise<boolean | null> {
  try {
    const r = await fetch(PIN_API, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        action,
        tokenHash,
        ...(pin === undefined ? {} : { pin }),
        ...(source === undefined ? {} : { source }),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) return null;
    const result = (await r.json()) as { ok?: boolean };
    return typeof result.ok === "boolean" ? result.ok : null;
  } catch {
    return null;
  }
}
function pinCookieValue(request: Request): string | undefined {
  const token = request.headers
    .get("cookie")
    ?.split(";")
    .map((v) => v.trim())
    .find((v) => v.startsWith(COOKIE + "="))
    ?.slice(COOKIE.length + 1);
  if (!token?.startsWith("v3.")) return undefined;
  const value = token.slice(3);
  return /^[0-9a-f]{64}$/.test(value) ? value : undefined;
}
async function revokePinSession(request: Request): Promise<void> {
  const token = pinCookieValue(request);
  if (token) await pinService("revoke", hex(await digest(token)));
}
async function sessionIsValid(request: Request, env: unknown): Promise<boolean> {
  const token = request.headers
    .get("cookie")
    ?.split(";")
    .map((v) => v.trim())
    .find((v) => v.startsWith(COOKIE + "="))
    ?.slice(COOKIE.length + 1);
  if (!token) return false;
  if (token.startsWith("v3.")) {
    const value = pinCookieValue(request);
    return value ? (await pinService("verify", hex(await digest(value)))) === true : false;
  }
  // Offline activation mode: the strong credential itself is an HttpOnly bearer
  // cookie. It is verified on every request without a public signing key or DB.
  // The browser expires the cookie after eight hours; the server also checks
  // its issue time. Rotating the verifier revokes all existing cookies.
  if (token.startsWith("v2.")) {
    const parts = token.split(".");
    if (parts.length !== 3 || !parts[1] || !parts[2]) return false;
    const issued = Number(parts[1]);
    const now = Math.floor(Date.now() / 1000);
    if (!Number.isSafeInteger(issued) || issued > now + 60 || issued <= now - LIFE) return false;
    return matchesActivationCode(parts[2]);
  }
  if (!privateSecretsReady(env)) return false;
  const parts = token.split(".");
  if (parts.length !== 4 || parts[0] !== "v1") return false;
  const [, issuedText, nonce, mac] = parts;
  if (!issuedText || !nonce || !mac || !/^[0-9a-f-]{36}$/.test(nonce) || !/^[0-9a-f]{64}$/.test(mac)) return false;
  const now = Math.floor(Date.now() / 1000),
    issued = Number(issuedText);
  if (!Number.isSafeInteger(issued) || issued > now + 60 || issued <= now - LIFE) return false;
  return constantEqual(bytes(await hmac("v1." + issuedText + "." + nonce, env)), bytes(mac));
}
function sessionCookie(token: string, age: number): string {
  return COOKIE + "=" + token + "; Path=/; Max-Age=" + age + "; Secure; HttpOnly; SameSite=Strict";
}
function headers(): Headers {
  return new Headers({
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "private, no-store, max-age=0",
    "Referrer-Policy": "same-origin",
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy":
      "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  });
}
function esc(s: string): string {
  return s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c,
  );
}
function frame(title: string, content: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>${esc(title)} | Aetheris</title>
<style>
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;min-height:100vh;background:radial-gradient(ellipse at 85% 5%,#c3364d22,transparent 40%),radial-gradient(ellipse at 12% 90%,#3668a322,transparent 55%),#07101d;color:#f5f6fb;font-family:system-ui,-apple-system,Arial,sans-serif}
header{padding:22px clamp(20px,5vw,72px);display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px;border-bottom:1px solid #ffffff25}a{color:inherit;text-decoration:none}header a:first-child{font-weight:900;letter-spacing:.15em;color:#f36f7a}header a:last-child{color:#c1cedd}
main{max-width:1210px;padding:clamp(58px,8vw,106px) 24px 100px;margin:auto}.tag{color:#f8828d;font:750 12px ui-monospace,monospace;letter-spacing:.16em}h1{font-size:clamp(42px,6.2vw,87px);line-height:1.02;letter-spacing:-.055em;text-transform:uppercase;margin:18px 0 22px}h1 span{color:#ee5965}p{max-width:740px;color:#bdc9da;line-height:1.6;font-size:16px}
.gate{margin-top:37px;padding:clamp(24px,4vw,42px);max-width:540px;background:linear-gradient(150deg,#1d2b42d9,#0b1728ed);border:1px solid #ffffff35;border-radius:22px;box-shadow:0 24px 65px #0005}
label{display:block;margin-bottom:12px;font-weight:750}input{min-height:55px;width:100%;padding:14px;border-radius:10px;border:1px solid #ffffff66;background:#080e19;color:white;font-size:18px}
button,.action{display:inline-flex;justify-content:center;align-items:center;padding:14px 22px;min-height:49px;border-radius:999px;border:1px solid #ee8991;background:#c73f4c;color:white;font-weight:750;font-size:14px;cursor:pointer}
button:hover,.action:hover{background:#e14f5c}a:focus-visible,button:focus-visible,input:focus-visible{outline:2px solid white;outline-offset:4px}.gate button{width:100%;margin-top:20px}.error{color:#ffafb7}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin:36px 0}.card{display:flex;flex-direction:column;min-height:260px;padding:27px;background:linear-gradient(150deg,#192943e8,#0d182ad9);border:1px solid #ffffff33;border-radius:20px}
.card h2{font-size:26px;text-transform:uppercase;line-height:1.07;margin:18px 0 12px}.card p{font-size:14px;margin:3px 0 17px}.card .action{margin-top:auto}.small{font-size:13px;color:#9fb1c7}.logout button{background:transparent;border-color:#ffffff66}
@media(max-width:960px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:610px){.grid{grid-template-columns:1fr}}
</style></head><body><header><a href="/">AETHERIS TECHNOLOGY</a><a href="/">Back to Business Leaks</a></header>${content}</body></html>`;
}
function csrfCookieValue(request: Request): string | undefined {
  const value = request.headers
    .get("cookie")
    ?.split(";")
    .map((v) => v.trim())
    .find((v) => v.startsWith(CSRF_COOKIE + "="))
    ?.slice(CSRF_COOKIE.length + 1);
  return value && /^[0-9a-f]{64}$/.test(value) ? value : undefined;
}
function csrfField(token: string): string {
  return `<input type="hidden" name="csrf" value="${esc(token)}">`;
}
function csrfMatches(request: Request, data: FormData | null): boolean {
  const cookie = csrfCookieValue(request),
    supplied = data?.get("csrf");
  return (
    !!cookie &&
    typeof supplied === "string" &&
    /^[0-9a-f]{64}$/.test(supplied) &&
    constantEqual(bytes(cookie), bytes(supplied))
  );
}
/** A fresh host-only random token binds the HTML form to this browser. The
 * hosting proxy may strip or rewrite Origin / Sec-Fetch-Site; the token is
 * an independent CSRF defense and avoids trusting forwarded host headers. */
function portalHtml(request: Request, render: (csrf: string) => string, status = 200): Response {
  const existing = csrfCookieValue(request);
  const csrf = existing ?? hex(crypto.getRandomValues(new Uint8Array(32)));
  const response = html(render(csrf), status);
  if (!existing)
    response.headers.append(
      "Set-Cookie",
      CSRF_COOKIE + "=" + csrf + "; Path=/; Max-Age=" + LIFE + "; Secure; HttpOnly; SameSite=Strict",
    );
  return response;
}
function gate(message = "", disabled = false, csrf = ""): string {
  return frame(
    "Private Portal",
    `<main><div class="tag">PRIVATE PORTAL / CODE REQUIRED</div><h1>Private tools.<br><span>One access code.</span></h1>
<p>Enter your four-digit PIN or longer access code to see the Aetheris portal links.</p><div class="gate">
${message ? '<p class="error" role="alert">' + esc(message) + "</p>" : ""}
${
  disabled
    ? '<p class="error" role="alert">This portal is not configured. Contact the site owner.</p>'
    : '<form method="post" action="/portal">' +
      csrfField(csrf) +
      '<label for="code">PIN or access code</label><input id="code" type="password" name="code" minlength="4" maxlength="128" autocomplete="off" required autofocus><button type="submit">Unlock Portal</button></form>'
}
</div></main>`,
  );
}
function directory(csrf: string): string {
  const cards = PORTAL_LINKS.map(
    (
      link,
      i,
    ) => `<article class="card"><div class="tag">${String(i + 1).padStart(2, "0")} / ${link.kind === "quick" ? "QUICK ACCESS" : "ACCOUNT LOGIN"}</div>
<h2>${esc(link.title)}</h2><p><strong>${esc(link.subtitle)}</strong></p><p>${esc(link.details)}</p>
<a class="action" href="${esc(link.href)}" target="_blank" rel="noopener noreferrer">${esc(link.label)} ↗</a></article>`,
  ).join("");
  return frame(
    "Portal",
    `<main><div class="tag">PRIVATE PORTAL / UNLOCKED</div><h1>All your tools.<br><span>One place.</span></h1>
<p>Your access code unlocks this directory. Each linked service still has its own login and security rules.</p>
<div class="grid">${cards}</div><p><a class="action" href="/admin/seo">SEO Opportunities ↗</a></p><form class="logout" method="post" action="/portal/logout">${csrfField(csrf)}<button type="submit">Lock this portal</button></form>
<p class="small">Session expires after eight hours. Do not share your code.</p></main>`,
  );
}
function html(content: string, status = 200): Response {
  return new Response(content, { status, headers: headers() });
}
function redirect(cookie: string): Response {
  const hs = headers();
  hs.set("Location", "/portal");
  hs.append("Set-Cookie", cookie);
  return new Response(null, { status: 303, headers: hs });
}
function sameOrigin(request: Request): boolean {
  // Browsers may see the public custom domain while the hosting adapter sees
  // an internal origin. Do not trust arbitrary forwarded host headers.
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
  const origin = request.headers.get("origin");
  if (!origin || origin === "null") return false;
  try {
    if (origin === new URL(request.url).origin) return true;
    return site === "same-origin" && origin === "https://businessforensics.tech";
  } catch {
    return false;
  }
}
function denied(request: Request): boolean {
  const key = request.headers.get("cf-connecting-ip") ?? "unknown";
  const record = failures.get(key);
  if (!record) return false;
  if (record.until < Date.now()) {
    failures.delete(key);
    return false;
  }
  return record.count >= LIMIT;
}
function recordFailure(request: Request): void {
  const key = request.headers.get("cf-connecting-ip") ?? "unknown";
  const record = failures.get(key),
    now = Date.now();
  if (failures.size > 2000) failures.clear();
  if (!record || record.until < now) failures.set(key, { count: 1, until: now + WINDOW });
  else record.count += 1;
}
export async function handlePortalRequest(request: Request, env: unknown): Promise<Response | null> {
  const pathname = new URL(request.url).pathname;
  if (!["/portal", "/portal/", "/portal/logout"].includes(pathname)) return null;
  if (request.method === "HEAD") return new Response(null, { status: ready(env) ? 200 : 503, headers: headers() });
  if (!ready(env)) return html(gate("", true), 503); // Fail closed, never show links without secrets.
  if (request.method === "GET") {
    // GET never revokes a session; logout is a protected POST.
    const unlocked = await sessionIsValid(request, env);
    return portalHtml(request, (csrf) => (unlocked ? directory(csrf) : gate("", false, csrf)));
  }
  if (request.method !== "POST") return html(gate("Unsupported request."), 405);
  if (Number(request.headers.get("content-length") ?? 0) > 2048)
    return portalHtml(request, (csrf) => gate("Code not accepted.", false, csrf), 413);
  const data = await request.formData().catch(() => null);
  // Preserve trusted same-origin access, and accept a form-bound token when
  // the hosting adapter changes request metadata. No token means no fallback.
  if (!sameOrigin(request) && !csrfMatches(request, data))
    return portalHtml(
      request,
      (csrf) => gate("Request not accepted. Reload the portal and try again.", false, csrf),
      403,
    );
  if (pathname === "/portal/logout") {
    await revokePinSession(request);
    return redirect(sessionCookie("", 0));
  }
  if (denied(request))
    return portalHtml(request, (csrf) => gate("Too many attempts. Try again later.", false, csrf), 429);
  const supplied = data?.get("code");
  const input = typeof supplied === "string" && supplied.length <= 128 ? supplied : "";
  if (/^[0-9]{4}$/.test(input)) {
    const session = hex(crypto.getRandomValues(new Uint8Array(32)));
    const sessionHash = hex(await digest(session));
    const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-real-ip") ?? "unknown";
    const source = hex(await digest(ip));
    const result = await pinService("issue", sessionHash, input, source);
    if (result === null)
      return portalHtml(
        request,
        (csrf) => gate("PIN verification is temporarily unavailable. Try again shortly.", false, csrf),
        503,
      );
    if (result) {
      failures.delete(request.headers.get("cf-connecting-ip") ?? "unknown");
      return redirect(sessionCookie("v3." + session, LIFE));
    }
    recordFailure(request);
    return portalHtml(
      request,
      (csrf) => gate("That code was not accepted. Try again later if attempts are limited.", false, csrf),
      401,
    );
  }
  const matchesConfiguredCode =
    privateSecretsReady(env) && constantEqual(await digest(input), await digest(envValue(env, "PORTAL_ACCESS_CODE")));
  const matchesOfflineCode = await matchesActivationCode(input);
  if (!matchesConfiguredCode && !matchesOfflineCode) {
    recordFailure(request);
    return portalHtml(request, (csrf) => gate("That code was not accepted.", false, csrf), 401);
  }
  failures.delete(request.headers.get("cf-connecting-ip") ?? "unknown");
  const token = matchesConfiguredCode ? await createSession(env) : "v2." + Math.floor(Date.now() / 1000) + "." + input;
  return redirect(sessionCookie(token, LIFE));
}
