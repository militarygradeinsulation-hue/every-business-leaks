/**
 * The second site style ("dissolve": black, red and bone).
 *
 * The pages, copy, links and forms come from pages.server.ts. This file only changes how they
 * look, so an edit to the current site appears in both styles.
 *
 * Who sees it:
 * - PUBLIC_STYLE (or the SITE_STYLE setting) decides what every visitor sees.
 * - The code at /style switches one browser to the new style.
 */
import { createHash, timingSafeEqual } from "node:crypto";
import { recolorCss } from "./dissolve-recolor";
import baseCss from "../../../public/forensics/style.css?raw";
import storyCss from "../../../public/forensics/story.css?raw";
import futuristCss from "../../../public/forensics/futurist.css?raw";
import contractorsCss from "../../../public/forensics/contractors.css?raw";
import guestsCss from "../../../public/forensics/guests.css?raw";
import skinCss from "../../../public/forensics/dissolve/style.css?raw";
import skinJs from "../../../public/forensics/dissolve/dissolve.js?raw";

export type SiteStyle = "classic" | "dissolve";

/** Change to "dissolve" to show the new style to every visitor. */
export const PUBLIC_STYLE: SiteStyle = "classic";

const COOKIE = "aetheris-site-style";
const MAX_AGE = 180 * 24 * 60 * 60;
// Double SHA-256 of the switch code. The code itself is not in the repository.
// Set STYLE_SWITCH_CODE in Lovable secrets to replace it.
const CODE_HASH = "a5a8945efe8cedd990cdab1e1ff2c05c10cc70f975f4d817585dd1f07005de2d";

const sha = (value: string) => createHash("sha256").update(value).digest("hex");
const same = (a: string, b: string) =>
  a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const tokenFor = (code: string) => sha("aetheris-style:" + code.trim().toUpperCase());

function codeHash() {
  const custom = (process.env["STYLE_SWITCH_CODE"] ?? "").trim();
  return custom ? sha(tokenFor(custom)) : CODE_HASH;
}
export const styleCodeMatches = (code: string) => same(sha(tokenFor(code)), codeHash());

export function publicStyle(): SiteStyle {
  const set = process.env["SITE_STYLE"];
  return set === "dissolve" || set === "classic" ? set : PUBLIC_STYLE;
}

function choice(request: Request): SiteStyle | "" {
  const value =
    request.headers
      .get("cookie")
      ?.split(";")
      .map((v) => v.trim())
      .find((v) => v.startsWith(COOKIE + "="))
      ?.slice(COOKIE.length + 1) ?? "";
  if (value === "classic") return "classic";
  return /^[a-f0-9]{64}$/.test(value) && same(sha(value), codeHash()) ? "dissolve" : "";
}
export const siteStyle = (request: Request): SiteStyle => choice(request) || publicStyle();

/* ------------------------------------------------------------------ /style */

function setCookie(request: Request, value: string, age = MAX_AGE) {
  const local = /^(localhost|127\.0\.0\.1)$/.test(new URL(request.url).hostname);
  return `${COOKIE}=${value}; Path=/; Max-Age=${age}; HttpOnly; SameSite=Lax${local ? "" : "; Secure"}`;
}
const goHome = (cookie: string) =>
  new Response(null, {
    status: 303,
    headers: { Location: "/", "Set-Cookie": cookie, "Cache-Control": "private, no-store" },
  });

function switchPage(request: Request, message = "", status = 200) {
  const on = siteStyle(request) === "dissolve";
  const html = `<!doctype html><html lang="en-US" class="ds"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Site style | Aetheris</title><meta name="robots" content="noindex,nofollow"><link rel="icon" href="/forensics/favicon.png"><link rel="stylesheet" href="${skinHref}"></head>
<body class="ds-switchpage"><main>
<a class="ds-mark" href="/" aria-label="Aetheris home">${mark}<span>AETHERIS</span></a>
<h1>Site style</h1>
<p>${on ? "This browser shows the new style." : "This browser shows the current style."} A change here affects this browser only.</p>
${message ? `<p class="ds-error" role="alert">${message}</p>` : ""}
${
  on
    ? '<form method="post" action="/style"><button class="btn" name="style" value="classic">Switch to the current style</button></form>'
    : '<form method="post" action="/style"><input type="hidden" name="style" value="dissolve"><label for="code">Code</label><input id="code" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="60" required autofocus><button class="btn">Switch to the new style</button></form>'
}
<p><a href="/">Go to the homepage</a></p></main></body></html>`;
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

/**
 * The hosting proxy can change the origin and host that reach the server. The browser sets
 * Sec-Fetch-Site and a page cannot forge it, so it decides first; hosts are the fallback.
 */
function sameSite(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  let from = "";
  try {
    from = new URL(request.headers.get("origin") ?? "").host;
  } catch {
    return false;
  }
  return [
    new URL(request.url).host,
    request.headers.get("host"),
    request.headers.get("x-forwarded-host"),
    "businessforensics.tech",
    "www.businessforensics.tech",
    "every-business-leaks.lovable.app",
  ].includes(from);
}

/** Answers /style and the generated stylesheet. Returns undefined for every other address. */
export async function styleRoute(request: Request): Promise<Response | undefined> {
  const path = new URL(request.url).pathname.replace(/\/$/, "");
  const read = request.method === "GET" || request.method === "HEAD";
  if (path === "/forensics/dissolve/base.css" && read)
    return new Response(themeCss, {
      headers: {
        "Content-Type": "text/css; charset=utf-8",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  if (path !== "/style") return undefined;
  if (read) return switchPage(request);
  if (request.method !== "POST")
    return new Response(null, { status: 405, headers: { Allow: "GET, HEAD, POST" } });
  if (!sameSite(request))
    return new Response("Open /style on this website to change the style.", { status: 403 });
  const form = new URLSearchParams((await request.text()).slice(0, 2000));
  if (form.get("style") === "classic")
    return goHome(
      publicStyle() === "classic" ? setCookie(request, "", 0) : setCookie(request, "classic"),
    );
  const code = form.get("code") ?? "";
  if (!styleCodeMatches(code)) return switchPage(request, "That code is not correct.", 401);
  return goHome(setCookie(request, tokenFor(code)));
}

/* -------------------------------------------------------------- the new look */

const themeCss = [baseCss, storyCss, futuristCss, contractorsCss, guestsCss]
  .map(recolorCss)
  .join("\n");
const version = (text: string) => sha(text).slice(0, 10);
const baseHref = "/forensics/dissolve/base.css?v=" + version(themeCss);
const skinHref = "/forensics/dissolve/style.css?v=" + version(skinCss);
const scriptSrc = "/forensics/dissolve/dissolve.js?v=" + version(skinJs);
const mark =
  '<svg class="ds-a" viewBox="0 0 206 160" aria-hidden="true"><path d="M0 160L103 0L121 28L34 160Z" fill="#ff2a1f"/><path d="M206 160H172L106 58L124 34ZM84 116H122L134 134H72Z" fill="#f6efe4"/></svg>';

// Width in cells of each pixel letter in dissolve.js. It reserves the space before the script runs.
const WIDTHS: Record<string, number> = {
  A: 16,
  B: 14,
  C: 14,
  D: 14,
  E: 12,
  F: 13,
  G: 16,
  H: 14,
  I: 3,
  J: 5,
  K: 13,
  L: 11,
  M: 16,
  N: 14,
  O: 16,
  P: 13,
  Q: 16,
  R: 13,
  S: 15,
  T: 13,
  U: 14,
  V: 15,
  W: 22,
  X: 15,
  Y: 14,
  Z: 13,
  "0": 14,
  "1": 9,
  "2": 12,
  "3": 13,
  "4": 14,
  "5": 13,
  "6": 14,
  "7": 12,
  "8": 14,
  "9": 13,
  "?": 13,
  "&": 18,
  ".": 4,
};
const cells = (word: string) =>
  [...word].reduce((sum, c) => sum + (WIDTHS[c] === undefined ? 7 : WIDTHS[c] + 2), -2);

type Picture = "plant" | "city" | "tower" | "racks" | "brain" | "mic";
const SIZES: Record<Picture, [number, number]> = {
  plant: [1600, 900],
  city: [1600, 900],
  tower: [816, 1056],
  racks: [1440, 810],
  brain: [1600, 842],
  mic: [1280, 720],
};
const picture = (name: Picture, first: boolean) =>
  `<img class="ds-pic ds-${name}" src="/forensics/dissolve/${name}.webp" srcset="/forensics/dissolve/${name}-800.webp 800w, /forensics/dissolve/${name}.webp ${SIZES[name][0]}w" sizes="100vw" width="${SIZES[name][0]}" height="${SIZES[name][1]}" alt="" decoding="async" ${first ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
const layers =
  '<canvas class="ds-field" aria-hidden="true"></canvas><canvas class="ds-word" aria-hidden="true"></canvas><canvas class="ds-marks" aria-hidden="true"></canvas>';
const wordBox = (word: string) =>
  `<div class="ds-wordbox" data-word="${word}" style="aspect-ratio:${cells(word)}/16;--cols:${cells(word)}" aria-hidden="true"></div>`;
const stage = (name: Picture, word: string, cls: string, first = false) =>
  `<div class="ds-stage ${cls}" aria-hidden="true">${picture(name, first)}${layers}<div class="wrap ds-low">${wordBox(word)}</div></div>`;

/** The picture and the pixel word at the top of each inner page. */
export function banner(path: string): [Picture, string] {
  const exact: Record<string, [Picture, string]> = {
    "/podcast": ["mic", "PODCAST"],
    "/owner-score": ["tower", "SCORE"],
    "/work": ["plant", "WORK"],
    "/calculator": ["city", "LOSSES"],
    "/security": ["racks", "SECURITY"],
    "/margin-leak-audit": ["tower", "AUDIT"],
    "/ai-setup-audit": ["racks", "AI AUDIT"],
    "/combined-ai-audit": ["city", "AUDIT"],
    "/audit-payment": ["tower", "PAYMENT"],
    "/audit-intake": ["tower", "INTAKE"],
    "/sample-audit": ["tower", "SAMPLE"],
    "/leak-ledger": ["city", "LEDGER"],
    "/who-is-joseph-toney": ["tower", "FOUNDER"],
    "/enterprise-training": ["racks", "TRAINING"],
    "/founder-training": ["racks", "TRAINING"],
    "/strategic-advisory": ["city", "ADVISORY"],
    "/missed-call-audit": ["plant", "SALES"],
    "/ad-spend-to-invoices": ["city", "MARKETING"],
    "/duplicate-data-entry-cost": ["racks", "OFFICE"],
  };
  if (exact[path]) return exact[path];
  if (path === "/learn" || path.startsWith("/learn/")) return ["brain", "LEARN"];
  if (path === "/industries" || path.startsWith("/industries/")) return ["plant", "TRADES"];
  return ["plant", "AETHERIS"];
}

function between(html: string, start: string, end: string) {
  const from = html.indexOf(start);
  const to = from < 0 ? -1 : html.indexOf(end, from + start.length);
  return to < 0 ? "" : html.slice(from + start.length, to);
}

const pins = [
  ["C4", "Website code", 60, 25],
  ["H3", "Lead forms", 79, 33],
  ["J6", "CRM access", 68, 47],
] as const;
function hero(html: string) {
  const lead = between(html, '<div class="wrap lead">', "</div></section>");
  const choices = between(html, '<div class="choices">', "</div></div></div>");
  if (!lead || !choices) return "";
  return `<section class="hero ds-stage ds-hero">${picture("plant", true)}${layers}
<div class="ds-pins" aria-hidden="true">${pins.map(([id, label, x, y]) => `<span style="left:${x}%;top:${y}%"><b>${id}</b><i>${label}</i></span>`).join("")}</div>
<div class="wrap lead">${lead}</div>
<div class="wrap ds-low">${wordBox("AETHERIS")}<div class="choices">${choices}</div></div>
<button id="motion" aria-label="Pause animation"><svg viewBox="0 0 24 24"><path d="M9 6v12m6-12v12"/></svg></button></section>
`;
}

const footerGroups: [string, string[]][] = [
  ["Find", ["/#speed", "/#exposure", "/owner-score", "/calculator"]],
  ["Prove", ["/margin-leak-audit", "/ai-setup-audit", "/combined-ai-audit", "/sample-audit"]],
  ["Check", ["/work", "/leak-ledger", "/security", "/industries"]],
];
/** Regroups the links of the current footer. A link added there later goes in the last column. */
function footer(inner: string) {
  const left = new Map(
    [...inner.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>[\s\S]*?<\/a>/g)].map((m) => [m[1]!, m[0]]),
  );
  const take = (href: string) => {
    const link = left.get(href) ?? "";
    left.delete(href);
    return link;
  };
  const groups = footerGroups.map(([name, hrefs]) => [name, hrefs.map(take).join("")] as const);
  const legal = between(inner, "<span>", "</span>");
  return `<footer class="ds-footer"><div class="wrap ds-cols">${[
    ...groups,
    ["Talk", [...left.values()].join("")] as const,
  ]
    .map(([name, links]) => `<nav aria-label="${name}"><h2>${name}</h2>${links}</nav>`)
    .join(
      "",
    )}</div><div class="ds-legal"><div class="wrap"><span>${legal}</span><span>Business Forensics. Real Findings. No Sugar.</span></div></div></footer>`;
}

const switchBar =
  '<form class="ds-switch" method="post" action="/style"><span>New style preview</span><button name="style" value="classic">Switch back</button></form>';

/** Restyles one complete marketing document. Returns "" when the markup is not one it knows. */
export function dissolveHtml(html: string, path: string, preview: boolean): string {
  const main = '<main id="home" tabindex="-1">';
  const styles = /(?:<link rel="stylesheet" href="\/forensics\/[a-z]+\.css">\s*)+/;
  const footerInner = between(html, "<footer>", "</footer>");
  if (
    !html.includes("/forensics/app.js") ||
    !html.includes(main) ||
    !styles.test(html) ||
    !footerInner
  )
    return "";
  let out = html;
  if (path === "/") {
    const from = out.indexOf('<section class="hero">');
    const to = out.indexOf('<section id="speed"');
    const top = hero(out);
    if (from < 0 || to < from || !top) return "";
    out = out.slice(0, from) + top + out.slice(to);
    out = out.replace(
      '<div id="scan" class="livescan glass">',
      () =>
        `<div id="scan" class="livescan glass">${stage("city", "LEAKS", "ds-scan")}<div class="ds-scanbody">`,
    );
    out = out.replace(/(<div id="scan-result"[^>]*><\/div>)/, "$1</div>");
  } else {
    const [name, word] = banner(path);
    out = out.replace(main, () => main + stage(name, word, "ds-banner", true));
  }
  return out
    .replace(/<html\b/, '<html class="ds"')
    .replace(/<meta name="theme-color"[^>]*>/, '<meta name="theme-color" content="#0b0a0a">')
    .replace(
      styles,
      () =>
        `<link rel="preload" href="/forensics/dissolve/oxanium.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/forensics/dissolve/hanken.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${baseHref}"><link rel="stylesheet" href="${skinHref}"><noscript><style>.ds-low{background:#ad0f0c}</style></noscript>\n`,
    )
    .replace(/<span class="seal"><img src="\/forensics\/seal\.jpg"[^>]*><\/span>/, () => mark)
    .replace(/<div class="connection"[\s\S]*?<\/div>/g, () =>
      stage("tower", "AETHERIS", "ds-close"),
    )
    .replace("<footer>" + footerInner + "</footer>", () => footer(footerInner))
    .replace(
      "</body>",
      () => `<script src="${scriptSrc}" defer></script>${preview ? switchBar : ""}</body>`,
    )
    .replace("</head>", () =>
      preview ? '<meta name="robots" content="noindex,nofollow"></head>' : "</head>",
    );
}

/** Last step for each response. It leaves everything except public marketing pages alone. */
export async function styleResponse(request: Request, response: Response): Promise<Response> {
  if (request.method !== "GET" || response.status !== 200) return response;
  if (!response.headers.get("content-type")?.includes("text/html")) return response;
  const path = new URL(request.url).pathname.replace(/(.)\/$/, "$1");
  if (/^\/(admin|api|lovable|portal|reports|golden-reports)(\/|$)/.test(path)) return response;
  const headers = new Headers(response.headers);
  const vary = headers.get("Vary");
  if (!vary?.split(",").some((v) => v.trim().toLowerCase() === "cookie"))
    headers.set("Vary", vary ? vary + ", Cookie" : "Cookie");
  if (siteStyle(request) === "classic")
    return new Response(response.body, { status: 200, headers });
  const original = await response.text();
  const preview = publicStyle() === "classic";
  const html = original.includes("data-private-design")
    ? ""
    : dissolveHtml(original, path, preview);
  if (html) {
    for (const name of ["Content-Length", "ETag", "Last-Modified"]) headers.delete(name);
    if (preview) {
      headers.set("Cache-Control", "private, no-store");
      headers.set("X-Robots-Tag", "noindex, nofollow");
    }
  }
  return new Response(html || original, { status: 200, headers });
}
