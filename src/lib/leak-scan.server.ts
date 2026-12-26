// Passive outside scan. It opens the public pages a browser would open and reads public DNS records.
// It never guesses hidden paths, signs in, submits forms or tests a weakness. No AI and no invented numbers.
export type Finding = {
  id: string;
  level: 1 | 2 | 3;
  area: string;
  title: string;
  evidence: string;
  why: string;
  fix: string;
  /** Sent by email to an address at the scanned domain. Never returned to the browser. */
  ownerOnly?: true;
};
export type Scan = { host: string; pages: number; checks: string[]; findings: Finding[]; seconds: number };
export type Page = { url: string; html: string; headers: Headers };
export class ScanError extends Error {
  constructor(readonly reason: "address" | "unreachable" | "blocked") {
    super(reason);
  }
}

const maxBytes = 1_500_000;
const agent = "Mozilla/5.0 (compatible; AetherisLeakScan/1.0; +https://businessforensics.tech/#speed)";

export function targetHost(raw: string) {
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(raw.trim()) ? raw.trim() : "https://" + raw.trim());
  } catch {
    throw new ScanError("address");
  }
  if (!allowed(url)) throw new ScanError("address");
  return url.hostname.toLowerCase().replace(/\.$/, "");
}
function allowed(url: URL) {
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  return (
    /^https?:$/.test(url.protocol) &&
    !url.port &&
    !url.username &&
    !url.password &&
    /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/.test(host) &&
    !/(^|\.)(localhost|local|localdomain|internal|intranet|lan|home|corp|test|invalid|example|onion|arpa)$/.test(host)
  );
}
export function privateAddress(ip: string) {
  const p = ip.split(".").map(Number);
  if (p.length === 4 && p.every((n) => n >= 0 && n <= 255)) {
    const [a, b] = p as [number, number, number, number];
    return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b < 128) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b < 32) || (a === 192 && (b === 168 || b === 0)) || (a === 198 && (b === 18 || b === 19));
  }
  return !/^[23][0-9a-f]{3}:/i.test(ip);
}

type Answer = { type: number; data: string };
async function dns(name: string, type: "A" | "AAAA" | "MX" | "TXT"): Promise<Answer[] | null> {
  try {
    const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`, {
      headers: { accept: "application/dns-json" },
      signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) return null;
    const body = (await r.json()) as { Status: number; Answer?: Answer[] };
    // 0 is an answer and 3 means that the name does not exist. Anything else is not evidence.
    if (body.Status !== 0 && body.Status !== 3) return null;
    return body.Answer ?? [];
  } catch {
    return null;
  }
}
const txt = (list: Answer[]) =>
  list.filter((a) => a.type === 16).map((a) => a.data.replace(/"\s+"/g, "").replace(/^"|"$/g, ""));
async function publicHost(host: string) {
  const [v4, v6] = await Promise.all([dns(host, "A"), dns(host, "AAAA")]);
  const ips = [...(v4 ?? []), ...(v6 ?? [])].filter((a) => a.type === 1 || a.type === 28).map((a) => a.data);
  return ips.length > 0 && !ips.some(privateAddress);
}

async function read(response: Response) {
  const reader = response.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let text = "",
    size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    text += decoder.decode(value, { stream: true });
    if (size > maxBytes) {
      await reader.cancel();
      break;
    }
  }
  return text + decoder.decode();
}
// Follow redirects by hand, so every hop gets the same address checks.
async function open(start: string): Promise<Page> {
  let url = new URL(start);
  for (let hop = 0; hop < 5; hop++) {
    if (!allowed(url) || !(await publicHost(url.hostname))) throw new ScanError("unreachable");
    let r: Response;
    try {
      r = await fetch(url, {
        redirect: "manual",
        headers: { "user-agent": agent, accept: "text/html,application/xhtml+xml,text/plain;q=0.8" },
        signal: AbortSignal.timeout(9000),
      });
    } catch {
      throw new ScanError("unreachable");
    }
    const next = r.status >= 300 && r.status < 400 ? r.headers.get("location") : null;
    if (next) {
      await r.body?.cancel();
      try {
        url = new URL(next, url);
      } catch {
        throw new ScanError("unreachable");
      }
      continue;
    }
    if (!r.ok) {
      await r.body?.cancel();
      throw new ScanError(r.status === 401 || r.status === 403 || r.status === 429 ? "blocked" : "unreachable");
    }
    return { url: url.href, html: await read(r), headers: r.headers };
  }
  throw new ScanError("unreachable");
}

const attr = (tag: string, name: string) => {
  const m = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag);
  return m ? (m[1] ?? m[2] ?? m[3] ?? "") : null;
};
const personal = /\b(e-?mail|phone|tel|first.?name|last.?name|full.?name|address|ssn|dob|birth)/i;
function forms(html: string) {
  return [...html.matchAll(/<form\b[^>]*>[\s\S]*?<\/form>/gi)].map((m) => {
    const tag = /^<form\b[^>]*>/i.exec(m[0])![0];
    const fields = [...m[0].matchAll(/<(?:input|textarea)\b[^>]*>/gi)].map((f) => f[0]).filter((f) => attr(f, "type")?.toLowerCase() !== "hidden");
    return {
      method: attr(tag, "method")?.toLowerCase() ?? null,
      action: attr(tag, "action"),
      personal: fields.some((f) => /^(email|tel)$/i.test(attr(f, "type") ?? "") || personal.test(attr(f, "name") ?? "")),
    };
  });
}
const trackers: [string, RegExp][] = [
  ["Google Tag Manager", /googletagmanager\.com\/gtm\.js|GTM-[A-Z0-9]{4,}/],
  ["Google Analytics", /googletagmanager\.com\/gtag\/js|google-analytics\.com|\bG-[A-Z0-9]{8,}\b/],
  ["Meta Pixel", /connect\.facebook\.net|\bfbq\(/],
  ["LinkedIn Insight", /snap\.licdn\.com|_linkedin_partner_id/],
  ["TikTok Pixel", /analytics\.tiktok\.com/],
  ["HubSpot", /js(?:-[a-z0-9]+)?\.hs-scripts\.com|js\.hs-analytics\.net/],
  ["Hotjar", /static\.hotjar\.com/],
  ["Microsoft Clarity", /clarity\.ms\/tag/],
  ["Microsoft Ads", /bat\.bing\.com/],
  ["Google Ads", /googleadservices\.com|\bAW-\d{6,}/],
  ["Pinterest Tag", /s\.pinimg\.com\/ct/],
  ["FullStory", /fullstory\.com\/s\/fs\.js/],
];
// Only formats that must never be public. Publishable keys such as pk_live_ or browser map keys are left out.
const secrets: [string, RegExp][] = [
  ["a payment system secret key", /\b[sr]k_live_[A-Za-z0-9]{20,}/],
  ["a cloud access key", /\bAKIA[0-9A-Z]{16}\b/],
  ["a private encryption key", /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ["a code repository token", /\bgh[pousr]_[A-Za-z0-9]{36,}\b/],
  ["a team chat token", /\bxox[bpars]-[A-Za-z0-9-]{20,}/],
  ["an email service key", /\bSG\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{30,}/],
  ["an AI service key", /\bsk-(?:proj-|ant-)[A-Za-z0-9_-]{30,}/],
];
const clip = (s: string, n = 90) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

export function inspectPages(pages: Page[]): Finding[] {
  const out: Finding[] = [];
  const add = (f: Finding) => void (out.some((o) => o.id === f.id) || out.push(f));
  const all = pages.map((p) => p.html).join("\n");
  const first = pages[0]!;
  const secure = first.url.startsWith("https:");

  for (const [name, pattern] of secrets)
    if (pattern.test(all))
      add({ id: "secret", level: 1, area: "Page source", title: "A private key may be in your page code.", evidence: `The public page source contains text in the format of ${name}. We did not use it or save it.`, why: "Anyone who reads the source could use the key.", fix: "Cancel the key now. Make a new one and keep it on the server.", ownerOnly: true });

  if (!secure)
    add({ id: "no-https", level: 1, area: "Website code", title: "Your website is not encrypted.", evidence: `${new URL(first.url).host} opens on http and does not move the visitor to https.`, why: "Other people on the same network could read or change what a customer sends.", fix: "Turn on https and redirect every http page to it." });

  for (const page of pages)
    for (const f of forms(page.html)) {
      if (!f.personal) continue;
      let action: URL | null = null;
      try {
        action = new URL(f.action || page.url, page.url);
      } catch {
        /* An action we cannot read is not evidence. */
      }
      const path = new URL(page.url).pathname;
      if (secure && action?.protocol === "http:")
        add({ id: "form-http", level: 1, area: "Lead forms", title: "Your form sends customer details without encryption.", evidence: `A form on ${path} asks for personal details and sends them to an http address.`, why: "Someone on the same network could read the details.", fix: "Change the form address to https." });
      if (f.method === "get")
        add({ id: "form-get", level: 1, area: "Lead forms", title: "Your form can put customer details in the web address.", evidence: `A form on ${path} asks for personal details and uses the GET method.`, why: "Names and emails in a web address can reach browser history, server logs and tracking tools.", fix: "Change the form method to POST. Then send a test request." });
    }

  const mixed = secure ? [...first.html.matchAll(/<(?:script|iframe)\b[^>]*\ssrc\s*=\s*["']http:\/\/([^"'/]+)/gi)].map((m) => m[1]!) : [];
  if (mixed.length)
    add({ id: "mixed", level: 2, area: "Website code", title: "Your secure page loads unsecure code.", evidence: `The page asks for code over http from ${clip(mixed[0]!)}.`, why: "Browsers can block it, and part of your page can stop working without a warning.", fix: "Load the file over https or remove it." });

  const testSite = [...all.matchAll(/(?:href|src|action)\s*=\s*["']https?:\/\/((?:localhost|127\.0\.0\.1|(?:staging|stage|dev|test|uat)\.[a-z0-9.-]+)(?::\d+)?)/gi)].map((m) => m[1]!)[0];
  if (testSite)
    add({ id: "test-site", level: 2, area: "Website code", title: "Your live page points to a test site.", evidence: `A link or file on the page goes to ${clip(testSite)}.`, why: "Test sites often have weaker protection. Now anyone can find yours.", fix: "Remove the link and put a password on the test site." });

  const note = [...all.matchAll(/<!--([\s\S]*?)-->/g)].map((m) => /\b(TODO|FIXME|HACK|password|do not publish|remove before|confidential)\b/i.exec(m[1]!)?.[1]).find(Boolean);
  if (note)
    add({ id: "comment", level: 2, area: "Page source", title: "A note to your team is in your public code.", evidence: `A hidden comment in the page source contains “${note}”.`, why: "Anyone can right-click, view the source and read it.", fix: "Remove private notes from the page before you publish it." });

  const generator = [...first.html.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]).find((t) => attr(t, "name")?.toLowerCase() === "generator");
  const named = [generator ? attr(generator, "content") : null, first.headers.get("x-powered-by"), first.headers.get("server")].find((v) => v && /\d+\.\d+/.test(v));
  if (named)
    add({ id: "version", level: 2, area: "Website code", title: "Your website tells strangers what software it runs.", evidence: `The site reports “${clip(named, 60)}”.`, why: "Attackers search for sites that run versions with known problems.", fix: "Hide the version number and install current updates." });

  const seen = trackers.filter(([, p]) => p.test(all)).map(([n]) => n);
  const asks = pages.some((p) => forms(p.html).some((f) => f.personal));
  if (seen.length >= 3 && asks)
    add({ id: "trackers", level: 2, area: "Tracking", title: `${seen.length} tracking tools run where customers type.`, evidence: `We saw ${clip(seen.join(", "), 140)} on pages with a form that asks for personal details.`, why: "Each tool can collect data about the visitor. A wrong setting can send it customer details.", fix: "List what each tool collects. Remove the tools that nobody uses." });
  if (!seen.length)
    add({ id: "no-tracking", level: 3, area: "Tracking", title: "We could not see how you count your visitors.", evidence: `The page code shows none of the ${trackers.length} common tracking tools that we check.`, why: "If nothing counts visits, you cannot see where buyers leave.", fix: "Confirm that you have a counting tool and that somebody reads it." });

  const year = [...first.html.replace(/<script[\s\S]*?<\/script>/gi, "").matchAll(/(?:©|&copy;|copyright)[^<]{0,40}?(20\d\d)(?:\s*[-–]\s*(20\d\d))?/gi)].map((m) => Number(m[2] ?? m[1]));
  const newest = Math.max(0, ...year);
  if (newest && newest <= new Date().getUTCFullYear() - 2)
    add({ id: "stale", level: 3, area: "Public data", title: `Your website says ${newest}.`, evidence: `The newest copyright year on the page is ${newest}.`, why: "A buyer or competitor can take it as a sign that nobody checks the site.", fix: "Update the year. Then check old prices, names and pages." });
  return out;
}

const twoPart = /^(co|com|org|net|gov|ac|edu)\.[a-z]{2}$/;
export function mailDomain(host: string) {
  const parts = host.split(".");
  return parts.slice(twoPart.test(parts.slice(-2).join(".")) ? -3 : -2).join(".");
}
export function inspectMail(domain: string, mx: Answer[] | null, spf: Answer[] | null, dmarc: Answer[] | null): Finding[] {
  if (!mx?.some((a) => a.type === 15 && !/^0 \.$/.test(a.data))) return [];
  const out: Finding[] = [];
  if (dmarc) {
    const policy = txt(dmarc).find((t) => /^v=DMARC1/i.test(t));
    if (!policy)
      out.push({ id: "dmarc", level: 1, area: "Email domain", title: "It is easier for a stranger to send mail as you.", evidence: `${domain} receives email but has no DMARC record.`, why: "Other mail systems have no instruction to stop fake mail that uses your name.", fix: "Add a DMARC record. Start with reports, then block fake mail." });
    else if (/;\s*p\s*=\s*none/i.test(policy))
      out.push({ id: "dmarc-none", level: 2, area: "Email domain", title: "You watch for fake mail, but you do not stop it.", evidence: `The DMARC record for ${domain} is set to “p=none”.`, why: "That setting asks for reports. It does not ask mail systems to block mail that uses your name.", fix: "Read the reports. Then change the policy to quarantine or reject." });
  }
  if (spf && !txt(spf).some((t) => /^v=spf1/i.test(t)))
    out.push({ id: "spf", level: 2, area: "Email domain", title: "You have no public list of who can send your mail.", evidence: `${domain} receives email but has no SPF record.`, why: "Mail systems find it harder to tell your mail from a fake.", fix: "Add an SPF record that names your mail services." });
  return out;
}

export const checks = [
  "Private keys in page code",
  "Encryption",
  "Form destination",
  "Form method",
  "Unsecure code",
  "Links to test sites",
  "Hidden notes in code",
  "Software versions",
  "Tracking near forms",
  "Visitor counting",
  "Old dates",
  "Fake mail protection",
  "Mail sender list",
] as const;

export async function leakScan(raw: string): Promise<Scan> {
  const began = Date.now();
  const host = targetHost(raw);
  const domain = mailDomain(host);
  const homepage = open("https://" + host + "/").catch((e) => {
    // An https failure alone does not prove that the site lacks encryption, but a page that opens on http does.
    if (e instanceof ScanError && e.reason === "blocked") throw e;
    return open("http://" + host + "/");
  });
  const [home, mx, spf, dmarc] = await Promise.all([homepage, dns(domain, "MX"), dns(domain, "TXT"), dns("_dmarc." + domain, "TXT")]);
  if (!/<(html|body|head|div)\b/i.test(home.html)) throw new ScanError("unreachable");
  const pages = [home];
  const origin = new URL(home.url).origin;
  const contact = [...home.html.matchAll(/<a\b[^>]*>/gi)]
    .map((m) => attr(m[0], "href"))
    .flatMap((h) => {
      try {
        return h ? [new URL(h.replaceAll("&amp;", "&"), home.url)] : [];
      } catch {
        return [];
      }
    })
    .find((u) => u.origin === origin && /contact|quote|estimate|book/i.test(u.pathname) && u.pathname !== new URL(home.url).pathname);
  if (contact) {
    contact.search = "";
    contact.hash = "";
    await open(contact.href).then((p) => pages.push(p), () => undefined);
  }
  const findings = [...inspectPages(pages), ...inspectMail(domain, mx, spf, dmarc)].sort((a, b) => a.level - b.level);
  // A lookup that failed is not a check that we ran.
  const ran = checks.filter((c) => !(c === "Fake mail protection" && !(mx && dmarc)) && !(c === "Mail sender list" && !(mx && spf)));
  return { host, pages: pages.length, checks: ran, findings, seconds: Math.max(1, Math.round((Date.now() - began) / 1000)) };
}
