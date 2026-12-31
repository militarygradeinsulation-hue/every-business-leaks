import { createHmac, timingSafeEqual, randomBytes } from "node:crypto";
import clientScript from "./private-design-client.js?raw";

const COOKIE = "__Host-aetheris-private-design";
const CSRF = "__Host-aetheris-design-form";
const MAX_AGE = 8 * 60 * 60;
const WINDOW = 15 * 60 * 1000;
const attempts = new Map<string, { count: number; expires: number }>();
let globalAttempts = { count: 0, expires: 0 };

function cookie(request: Request, name: string) {
  return request.headers.get("cookie")?.split(";").map((v) => v.trim())
    .find((v) => v.startsWith(name + "="))?.slice(name.length + 1) ?? "";
}
function equal(a: string, b: string) {
  return a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
}
function configured() {
  return (process.env["SEO_SESSION_SECRET"] ?? "").length >= 32 &&
    /^\d{4}$/.test(process.env["PRIVATE_DESIGN_PIN"] ?? "");
}
export function designPinMatches(input: string) {
  const expected = process.env["PRIVATE_DESIGN_PIN"] ?? "";
  return /^\d{4}$/.test(input) && /^\d{4}$/.test(expected) && equal(input, expected);
}
function signature(nonce: string, expiry: number) {
  if (!configured()) return "";
  return createHmac("sha256", process.env["SEO_SESSION_SECRET"]!)
    .update(JSON.stringify(["private-design-v3", nonce, expiry, process.env["PRIVATE_DESIGN_PIN"]]))
    .digest("hex");
}
export function issueDesignCookie(_request: Request, pin: string) {
  if (!configured() || !designPinMatches(pin)) throw new Error("Design code not accepted.");
  const expiry = Math.floor(Date.now() / 1000) + MAX_AGE;
  const nonce = randomBytes(32).toString("hex");
  return COOKIE + "=" + expiry + "." + nonce + "." + signature(nonce, expiry) +
    "; Path=/; Max-Age=" + MAX_AGE + "; HttpOnly; Secure; SameSite=Strict";
}
export function clearDesignCookie() {
  return COOKIE + "=off; Path=/; Max-Age=" + MAX_AGE + "; HttpOnly; Secure; SameSite=Strict";
}
export function isPrivateDesign(request: Request) {
  const match = /^(\d{10})\.([a-f0-9]{64})\.([a-f0-9]{64})$/.exec(cookie(request, COOKIE));
  if (!match || !match[2] || !match[3]) return false;
  const expiry = Number(match[1]), now = Math.floor(Date.now() / 1000);
  if (expiry <= now || expiry > now + MAX_AGE) return false;
  const sig = signature(match[2], expiry);
  return !!sig && equal(sig, match[3]);
}
function protectedHeaders(extra: Record<string,string> = {}) {
  return new Headers({ "Cache-Control":"private, no-store, max-age=0", "X-Robots-Tag":"noindex, nofollow, noarchive",
    "X-Content-Type-Options":"nosniff", "Referrer-Policy":"no-referrer", ...extra });
}
function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  return (!origin && request.headers.get("sec-fetch-site") === "same-origin") || origin === new URL(request.url).origin ||
    (request.headers.get("sec-fetch-site") === "same-origin" &&
     ["https://businessforensics.tech","https://every-business-leaks.lovable.app"].includes(origin ?? ""));
}
function redirect(setCookie: string) {
  return new Response(null, { status:303, headers:protectedHeaders({Location:"/","Set-Cookie":setCookie}) });
}
export async function designExit(request: Request) {
  if (request.method !== "POST") return new Response(null, { status:405, headers:protectedHeaders({Allow:"POST"}) });
  const form = await request.formData().catch(()=>null);
  const supplied=form?.get("csrf"), expected=exitToken(request);
  if (request.headers.get("sec-fetch-site")==="cross-site" ||
      (!sameOrigin(request) && !(expected && typeof supplied==="string" && /^[a-f0-9]{64}$/.test(supplied) && equal(supplied,expected))))
    return new Response(null,{status:403,headers:protectedHeaders()});
  return redirect(clearDesignCookie());
}
function exitToken(request: Request) {
  const mode=cookie(request,COOKIE);
  return isPrivateDesign(request) ? createHmac("sha256",process.env["SEO_SESSION_SECRET"]!).update("design-exit:"+mode).digest("hex") : "";
}
function gate(request: Request, message = "", status = 200) {
  const existing = cookie(request, CSRF);
  const token = /^[a-f0-9]{64}$/.test(existing) ? existing : randomBytes(32).toString("hex");
  const headers = protectedHeaders({"Content-Type":"text/html; charset=utf-8","Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"});
  headers.append("Set-Cookie", CSRF+"="+token+"; Path=/; Max-Age=900; Secure; HttpOnly; SameSite=Strict");
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Private design | Aetheris</title><style>body{background:#090808;color:#f7f2f0;font:16px Arial,sans-serif;min-height:100vh;margin:0;display:grid;place-items:center}main{max-width:380px;width:calc(100% - 64px);padding:32px;border:1px solid #723038;background:#161010}h1{font-size:32px;margin:15px 0}small{color:#ec5b61;letter-spacing:3px}label{display:block;margin:24px 0 8px}input,button{box-sizing:border-box;width:100%;padding:13px;font:inherit;border:1px solid #9e3438;background:#090808;color:white;border-radius:3px}button{margin-top:16px;background:#c81922;font-weight:bold;cursor:pointer}a{color:#f5b8b9}p{line-height:1.5}</style></head><body><main><small>AETHERIS TECHNOLOGY</small><h1>Private design</h1><p>Enter the four-digit design code.</p>${message?'<p role="alert">'+message+'</p>':""}<form method="post" action="/private-design"><input type="hidden" name="csrf" value="${token}"><label for="pin">Access code</label><input id="pin" name="pin" type="password" inputmode="numeric" pattern="[0-9]{4}" minlength="4" maxlength="4" required autofocus autocomplete="off"><button>Unlock private design</button></form><p><a href="/">Back to public website</a></p></main></body></html>`, {status,headers});
}
export async function designGate(request: Request) {
  if (request.method === "GET") return isPrivateDesign(request) ? new Response(null,{status:303,headers:protectedHeaders({Location:"/"})}) : gate(request);
  if (request.method !== "POST") return new Response(null,{status:405,headers:protectedHeaders({Allow:"GET, POST"})});
  if (!configured()) return gate(request,"Private design is temporarily unavailable.",503);
  if (Number(request.headers.get("content-length") ?? 0)>2048) return gate(request,"Request not accepted.",413);
  const data = await request.formData().catch(()=>null);
  const token = cookie(request,CSRF), submitted = data?.get("csrf");
  // The hosting adapter can rewrite the origin or omit form cookies. Accept either
  // a trusted same-origin request or a matching unguessable form-bound token.
  const formMatches=/^[a-f0-9]{64}$/.test(token) && typeof submitted==="string" &&
    /^[a-f0-9]{64}$/.test(submitted) && equal(token,submitted);
  if (request.headers.get("sec-fetch-site")==="cross-site" || (!sameOrigin(request) && !formMatches))
    return gate(request,"Reload the page and try again.",403);
  const now = Date.now();
  const source = request.headers.get("cf-connecting-ip") ?? "unknown";
  if (globalAttempts.expires <= now) globalAttempts={count:0,expires:now+WINDOW};
  if (attempts.size > 2000) for (const [key,value] of attempts) if(value.expires<=now) attempts.delete(key);
  let record=attempts.get(source);
  if (!record || record.expires<=now) { record={count:0,expires:now+WINDOW}; if(attempts.size < 4000) attempts.set(source,record); }
  if (record.count>=5 || globalAttempts.count>=20 || attempts.size>=4000) return gate(request,"Too many attempts. Try again in 15 minutes.",429);
  const pin=data?.get("pin");
  if(typeof pin!=="string" || !designPinMatches(pin)) {
    record.count++; globalAttempts.count++;
    return gate(request,"That code was not accepted.",401);
  }
  attempts.delete(source);
  return redirect(issueDesignCookie(request,pin));
}
export function designArtwork(request: Request) {
  if (request.method !== "GET" || !isPrivateDesign(request)) return new Response(null,{status:404,headers:protectedHeaders()});
  const encoded=process.env["PRIVATE_DESIGN_ART_B64"] ?? "";
  if (!encoded) return new Response(null,{status:404,headers:protectedHeaders()});
  const image=Buffer.from(encoded,"base64");
  if(image.length<4 || image.length>8*1024*1024 || image[0]!==255 || image[1]!==216)
    return new Response(null,{status:503,headers:protectedHeaders()});
  return new Response(new Uint8Array(image),{headers:protectedHeaders({"Content-Type":"image/jpeg"})});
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
.ad-design-toolbar label{display:flex;gap:7px;align-items:center}.ad-design-toolbar label[hidden]{display:none}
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
  ["Command", "https://aetheriscommand.lovable.app/command", 72, 1.2, 5.1, 4.5],
  ["Reports", "/#reports", 78.2, 1.2, 4, 4.5],
  ["About", "/#leadership", 83.1, 1.2, 4.1, 4.5],
  ["Request review", "/#audit", 88, 1, 10, 5],
  ["Request a Forensic Review", "/#audit", 8.7, 32.2, 18.4, 5.3],
  ["Find", "/#scan", 56.8, 10.6, 7.7, 13.2],
  ["Fix", "/margin-leak-audit", 65.7, 10.6, 7.5, 13.2],
  ["Watch", "https://aetheriscommand.lovable.app/command", 75, 10.6, 7.5, 13.2],
  ["Grow", "/#audit", 84.4, 10.6, 9.5, 13.2],
  ["Golden Report", "/#reports", 13.7, 77.2, 17, 13],
  ["Aetheris Command", "https://aetheriscommand.lovable.app/command", 32.6, 77.2, 17.5, 13],
  ["Mindprint", "https://forensicai.technology/", 52.4, 77.2, 16.6, 13],
  ["Discovery — free scan", "/#speed", 71, 77.2, 15.2, 13],
  ["Contact", "/#contact", 40, 94.6, 4.3, 4.1],
] as const;
const cover = `<section id="ad-private-cover" aria-label="Private forensic design">
<div id="ad-private-loading">Loading original artwork…</div>
<div id="ad-frame"><img id="ad-art" alt="Aetheris forensic intelligence original design"><canvas id="ad-canvas" aria-hidden="true"></canvas>
${links.map(([label, href, x, y, w, h])=>`<a href="${href}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" aria-label="${label}"><span>${label}</span></a>`).join("")}</div>
<div id="ad-private-links">${links.filter((l)=>["Request review","Golden Report","Aetheris Command","Mindprint","Discovery — free scan","Contact","About"].includes(l[0])).map(([label,href])=>`<a href="${href}">${label}</a>`).join("")}</div>
</section>`;
function toolbar(home: boolean, _token: string) {
  return `<div class="ad-design-toolbar"><strong>PRIVATE DESIGN</strong><a href="/admin/seo">Administrator</a><a href="/?design=public">Use current design</a>${home ? '<label id="ad-import-label" hidden>Original artwork <input id="ad-file" type="file" accept="image/jpeg,image/png,image/webp"></label><label>Depth <input id="ad-strength" type="range" min="0" max="200" value="125"><output id="ad-value">125%</output></label><button id="ad-auto" type="button" aria-pressed="false">Auto motion</button><span id="ad-status" role="status"></span>' : '<a href="/">View private homepage</a>'}</div>`;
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
  if (path === "/" && new URL(request.url).searchParams.get("design") === "public") {
    headers.append("Set-Cookie",clearDesignCookie());
    headers.set("Cache-Control","private, no-store, max-age=0");
    return new Response(response.body,{status:response.status,headers});
  }
  if (!isPrivateDesign(request)) return new Response(response.body, {status:response.status, headers});
  const original = await response.text();
  if (!original.includes("/forensics/app.js") || !original.includes("</head>") || !original.includes("<body>"))
    return new Response(original, {status:response.status, headers});
  const home = path === "/";
  const html = original.replace(/<html(?=[\s>])/, '<html data-private-design="true"')
    .replace("</head>", '<meta name="robots" content="noindex,nofollow"><style>' + styles + '</style></head>')
    .replace("<body>", "<body>" + toolbar(home,exitToken(request)))
    .replace('<main id="home" tabindex="-1">', '<main id="home" tabindex="-1">' + (home ? cover : ""))
    .replace("</body>", (home ? '<script>' + clientScript + '</script>' : "") + "</body>");
  headers.set("Cache-Control", "private, no-store, max-age=0");
  headers.set("X-Robots-Tag", "noindex, nofollow");
  headers.delete("Content-Length"); headers.delete("ETag"); headers.delete("Last-Modified");
  return new Response(html, {status:response.status,headers});
}

