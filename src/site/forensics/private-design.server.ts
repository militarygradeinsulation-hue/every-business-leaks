import { createHmac, timingSafeEqual } from "node:crypto";
import clientScript from "./private-design-client.js?raw";

const COOKIE = "aetheris-private-design";
const ADMIN_COOKIE = "aetheris-seo-admin";
const MAX_AGE = 8 * 60 * 60;

function cookie(request: Request, name: string) {
  return request.headers.get("cookie")?.split(";").map((v) => v.trim())
    .find((v) => v.startsWith(name + "="))?.slice(name.length + 1) ?? "";
}

export function designPinMatches(input: string) {
  const expected = process.env["PRIVATE_DESIGN_PIN"] ?? "";
  if (!/^\d{4}$/.test(input) || !/^\d{4}$/.test(expected)) return false;
  return timingSafeEqual(Buffer.from(input), Buffer.from(expected));
}
function signature(adminCookie: string, expiry: number) {
  const secret = process.env["SEO_SESSION_SECRET"] ?? "";
  const password = process.env["SEO_ADMIN_PASSWORD"] ?? "";
  const pin = process.env["PRIVATE_DESIGN_PIN"] ?? "";
  if (secret.length < 32 || password.length < 16 || !adminCookie || !/^\d{4}$/.test(pin)) return "";
  return createHmac("sha256", secret)
    .update(JSON.stringify(["private-design-v2", adminCookie, expiry, password, pin]))
    .digest("hex");
}

// Call only after the existing SEO admin authorization check succeeds.
export function issueDesignCookie(request: Request, pin: string) {
  if (!designPinMatches(pin)) throw new Error("Design code not accepted.");
  const expiry = Math.floor(Date.now() / 1000) + MAX_AGE;
  const sig = signature(cookie(request, ADMIN_COOKIE), expiry);
  if (!sig) throw new Error("Administrator session is unavailable.");
  return COOKIE + "=" + expiry + "." + sig + "; Path=/; Max-Age=" + MAX_AGE +
    "; HttpOnly; Secure; SameSite=Strict";
}
export function clearDesignCookie() {
  return COOKIE + "=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict";
}
export function isPrivateDesign(request: Request) {
  const token = cookie(request, COOKIE);
  const match = /^(\d{10})\.([a-f0-9]{64})$/.exec(token);
  if (!match || !match[2]) return false;
  const expiry = Number(match[1]);
  const now = Math.floor(Date.now() / 1000);
  if (expiry <= now || expiry > now + MAX_AGE) return false;
  const sig = signature(cookie(request, ADMIN_COOKIE), expiry);
  return !!sig && timingSafeEqual(Buffer.from(sig, "hex"), Buffer.from(match[2], "hex"));
}

export function designExit(request: Request) {
  if (request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "POST" } });
  if (request.headers.get("origin") !== new URL(request.url).origin)
    return new Response(null, { status: 403 });
  return new Response(null, { status: 303, headers: {
    Location: "/", "Set-Cookie": clearDesignCookie(), "Cache-Control": "private, no-store"
  } });
}

const styles = `
html[data-private-design]{--o:#ed2029;--line:#412626;color-scheme:dark}
html[data-private-design] body{background:#090808}
html[data-private-design] .btn:not(.outline){background:#d41119;color:#fff;border:1px solid #ff424a;border-radius:3px}
html[data-private-design] .btn:not(.outline):hover{background:#f52e39;color:#fff}
html[data-private-design] :focus-visible{outline:3px solid #ff7075;outline-offset:3px}
html[data-private-design] .glass{border-color:#593032}
.ad-design-toolbar{position:relative;z-index:4;display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:center;padding:12px;background:#151010;border-bottom:1px solid #61262b;color:#fff;font:13px Arial,sans-serif}
.ad-design-toolbar a,.ad-design-toolbar button{padding:8px 12px;border:1px solid #8a4044;border-radius:3px;color:#fff;background:#281719;cursor:pointer}
.ad-design-toolbar form{margin:0}
.ad-design-toolbar input{accent-color:#ed2029;max-width:105px}
.ad-design-toolbar label{display:flex;gap:7px;align-items:center}
#ad-private-cover{width:100%;background:#080808}
#ad-frame{position:relative;width:100%;aspect-ratio:16/9;display:none;overflow:hidden;touch-action:pan-y}
#ad-frame img,#ad-frame canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none}
#ad-frame canvas{opacity:0}
#ad-frame a{position:absolute;display:block;z-index:2;background:transparent}
#ad-frame a:focus-visible,#ad-frame a:hover{outline:2px solid #fff;outline-offset:-2px;background:#dc172022}
#ad-frame a span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
html.ad-art-ready #ad-frame{display:block}
html.ad-art-ready body>header,html.ad-art-ready main#home>.hero,html.ad-art-ready main#home>.stage{display:none!important}
html.ad-art-ready #ad-private-loading{display:none}
#ad-private-loading{padding:20px;text-align:center;font:14px Arial,sans-serif;color:#fff}
#ad-private-links{display:flex;justify-content:center;flex-wrap:wrap;gap:9px;background:#100b0b;padding:14px}
#ad-private-links a{border:1px solid #73363a;padding:8px 13px;border-radius:3px;color:white;font:13px Arial,sans-serif}
#ad-private-links a:hover{background:#a70d13}
@media(min-width:800px){html.ad-art-ready #ad-private-links{display:none}}
`;
const links = [
  ["Home", "/", 61.4, 1.2, 4.7, 4.5],
  ["Solutions", "/#audit", 66.1, 1.2, 5.5, 4.5],
  ["Command", "https://build-craft-wonder.lovable.app/command", 72, 1.2, 5.1, 4.5],
  ["Reports", "/#reports", 78.2, 1.2, 4, 4.5],
  ["About", "/#leadership", 83.1, 1.2, 4.1, 4.5],
  ["Request review", "/#audit", 88, 1, 10, 5],
  ["Request a Forensic Review", "/#audit", 8.7, 32.2, 18.4, 5.3],
  ["Find", "/#scan", 56.8, 10.6, 7.7, 13.2],
  ["Fix", "/margin-leak-audit", 65.7, 10.6, 7.5, 13.2],
  ["Watch", "https://build-craft-wonder.lovable.app/command", 75, 10.6, 7.5, 13.2],
  ["Grow", "/#audit", 84.4, 10.6, 9.5, 13.2],
  ["Golden Report", "/#reports", 13.7, 77.2, 17, 13],
  ["Aetheris Command", "https://build-craft-wonder.lovable.app/command", 32.6, 77.2, 17.5, 13],
  ["Mindprint", "https://yourbrain.technology/", 52.4, 77.2, 16.6, 13],
  ["Discovery — free scan", "/#speed", 71, 77.2, 15.2, 13],
  ["Contact", "/#contact", 40, 94.6, 4.3, 4.1],
] as const;
const cover = `<section id="ad-private-cover" aria-label="Private forensic design">
<div id="ad-private-loading">Import the original artwork in the design toolbar. It stays in this browser, not on the public website.</div>
<div id="ad-frame"><img id="ad-art" alt="Aetheris forensic intelligence original design"><canvas id="ad-canvas" aria-hidden="true"></canvas>
${links.map(([label, href, x, y, w, h])=>`<a href="${href}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" aria-label="${label}"><span>${label}</span></a>`).join("")}</div>
<div id="ad-private-links">${links.filter((l)=>["Request review","Golden Report","Aetheris Command","Mindprint","Discovery — free scan","Contact","About"].includes(l[0])).map(([label,href])=>`<a href="${href}">${label}</a>`).join("")}</div>
</section>`;
function toolbar(home: boolean) {
  return `<div class="ad-design-toolbar"><strong>PRIVATE DESIGN</strong><a href="/admin/seo">Administrator</a><form method="post" action="/__design/exit"><button type="submit">Use current design</button></form>${home ? '<label>Original artwork <input id="ad-file" type="file" accept="image/jpeg,image/png,image/webp"></label><label>Depth <input id="ad-strength" type="range" min="0" max="200" value="125"><output id="ad-value">125%</output></label><button id="ad-auto" type="button" aria-pressed="false">Auto motion</button><span id="ad-status" role="status"></span>' : '<a href="/">View private homepage</a>'}</div>`;
}
export async function designResponse(request: Request, response: Response) {
  if (request.method !== "GET" || response.status !== 200 ||
      !response.headers.get("content-type")?.includes("text/html")) return response;
  const path = new URL(request.url).pathname;
  if (path.startsWith("/admin/") || path.startsWith("/api/") || path.startsWith("/lovable/") ||
      ["/portal","/audit-intake","/audit-payment"].includes(path)) return response;
  // Vary on browser cookies even in the current design so a shared cache cannot mix views.
  const headers = new Headers(response.headers);
  const vary = headers.get("Vary");
  if (!vary || !vary.split(",").some((v)=>v.trim().toLowerCase()==="cookie")) headers.set("Vary", vary ? vary + ", Cookie" : "Cookie");
  if (!isPrivateDesign(request)) return new Response(response.body, {status:response.status, headers});
  const original = await response.text();
  if (!original.includes("/forensics/app.js") || !original.includes("</head>") || !original.includes("<body>"))
    return new Response(original, {status:response.status, headers});
  const home = path === "/";
  const html = original.replace(/<html(?=[\s>])/, '<html data-private-design="true"')
    .replace("</head>", '<meta name="robots" content="noindex,nofollow"><style>' + styles + '</style></head>')
    .replace("<body>", "<body>" + toolbar(home))
    .replace('<main id="home" tabindex="-1">', '<main id="home" tabindex="-1">' + (home ? cover : ""))
    .replace("</body>", (home ? '<script>' + clientScript + '</script>' : "") + "</body>");
  headers.set("Cache-Control", "private, no-store, max-age=0");
  headers.set("X-Robots-Tag", "noindex, nofollow");
  headers.delete("Content-Length"); headers.delete("ETag"); headers.delete("Last-Modified");
  return new Response(html, {status:response.status,headers});
}
