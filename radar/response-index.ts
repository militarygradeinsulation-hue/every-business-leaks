// Contractor Response Index: scores how easy a contractor's public website makes it
// for a buyer to reach them. Public data only: OpenStreetMap listings and each company's own homepage.
import { existsSync, readFileSync } from "node:fs";
import { allowed, get, readJson, today, writeJson } from "./lib";

// Indiana. Indianapolis metro companies come first in each batch.
const BBOX = "37.77,-88.10,41.77,-84.78";
const METRO = { s: 39.55, w: -86.45, n: 40.15, e: -85.75 };
const CRAFTS =
  "hvac|electrician|plumber|roofer|insulation|sprinkler|metal_construction|builder|hvac_contractor|scaffolder|glazier";
const PER_RUN = Number(process.env["INDEX_PER_RUN"] ?? 40);
const RECHECK_DAYS = 90;

export type Company = {
  id: string;
  name: string;
  trade: string;
  website: string;
  city?: string;
  metro?: boolean;
};
export type Card = Company & {
  checked: string;
  score: number;
  checks: Record<string, boolean>;
  loadMs: number;
  gaps: string[];
};

export const checks: [key: string, points: number, label: string, gap: string][] = [
  ["reachable", 15, "Website loads over HTTPS", "The website did not load over HTTPS."],
  ["fast", 10, "Homepage loads in under 3 seconds", "The homepage took over 3 seconds to load."],
  ["mobile", 10, "Built for phones", "The site is not set up for phones."],
  [
    "tapToCall",
    15,
    "Tap-to-call phone number",
    "No tap-to-call phone number, so a buyer on a phone has to copy it.",
  ],
  ["form", 15, "Contact or request form", "No contact form found on the homepage or contact page."],
  [
    "bidPath",
    10,
    "A clear way to request a bid or quote",
    "No clear 'request a bid or quote' path.",
  ],
  [
    "afterHours",
    10,
    "After-hours or emergency option",
    "No after-hours or emergency option shown.",
  ],
  [
    "instant",
    5,
    "Booking, chat or text option",
    "No booking, chat or text option for a buyer who will not call.",
  ],
  ["proof", 5, "Reviews or testimonials shown", "No reviews or testimonials on the homepage."],
  [
    "maintained",
    5,
    "Copyright year is current",
    "The copyright year is out of date, so the site may not be maintained.",
  ],
];

export function inspect(
  html: string,
  contactHtml: string,
  loadMs: number,
  https: boolean,
  year = new Date().getFullYear(),
) {
  const all = html + contactHtml;
  const c: Record<string, boolean> = {
    reachable: https && html.length > 500,
    fast: loadMs > 0 && loadMs < 3000,
    mobile: /<meta[^>]+name=["']viewport["']/i.test(html),
    tapToCall: /href=["']tel:/i.test(all),
    form:
      /<form[\s\S]*?(type=["'](email|tel)["']|name=["'][^"']*(email|phone)[^"']*["'])/i.test(all) ||
      /(hsforms|jotform|typeform|wufoo|formstack|gravityforms|wpforms|ninja-forms)/i.test(all),
    bidPath:
      /(request|submit|get)\s+(a\s+)?(bid|quote|estimate|proposal)|bid\s+(invitation|request)s?|invitation to bid/i.test(
        all,
      ),
    afterHours:
      /24\s*\/\s*7|24\s+hours|after[- ]hours|emergency\s+(service|repair|line|call)/i.test(all),
    instant:
      /(calendly|servicetitan|housecallpro|jobber|podium|birdeye|tawk\.to|intercom|drift\.com|livechat|hubspot.*conversations|text us|schedule (online|service))/i.test(
        all,
      ),
    proof: /(testimonial|reviews?\b|★|rated \d|google review|5[- ]star)/i.test(html),
    maintained: new RegExp(`(©|&copy;|copyright)[^<]{0,40}(${year}|${year - 1})`, "i").test(all),
  };
  const score = checks.reduce((s, [k, p]) => s + (c[k] ? p : 0), 0);
  return { checks: c, score, gaps: checks.filter(([k]) => !c[k]).map(([, , , g]) => g) };
}

async function listCompanies(): Promise<Company[]> {
  const q = `[out:json][timeout:60];(nwr["craft"~"^(${CRAFTS})$"]["website"](${BBOX});nwr["office"~"^(construction_company|contractor)$"]["website"](${BBOX});nwr["shop"="trade"]["website"](${BBOX}););out tags center;`;
  let res: Response | null = null;
  for (const host of [
    "https://overpass-api.de",
    "https://overpass.private.coffee",
    "https://overpass.kumi.systems",
    "https://maps.mail.ru/osm/tools/overpass",
  ]) {
    try {
      res = await fetch(host + "/api/interpreter", {
        method: "POST",
        body: "data=" + encodeURIComponent(q),
        headers: {
          "user-agent":
            "AetherisResponseIndex/1.0 (+https://businessforensics.tech/response-index)",
          "content-type": "application/x-www-form-urlencoded",
        },
        signal: AbortSignal.timeout(90000),
      });
      if (res.ok) break;
    } catch {
      res = null;
    }
  }
  if (!res?.ok) throw new Error("All Overpass servers failed");
  const data = (await res.json()) as {
    elements: { type: string; id: number; tags: Record<string, string> }[];
  };
  const byHost = new Map<string, Company>();
  for (const e of data.elements) {
    const t = e.tags;
    let site = t["website"] ?? t["contact:website"];
    if (!site || !t["name"]) continue;
    if (!/^https?:/i.test(site)) site = "https://" + site;
    let host: string;
    try {
      host = new URL(site).hostname.replace(/^www\./, "");
    } catch {
      continue;
    }
    if (!byHost.has(host))
      byHost.set(host, {
        id: `${e.type}/${e.id}`,
        name: t["name"],
        trade: t["craft"] ?? "construction",
        website: site,
        ...(t["addr:city"] ? { city: t["addr:city"] } : {}),
      });
  }
  // Companies you add by hand: radar/companies.txt, one "Name | https://site | trade" per line.
  const extra = existsSync("radar/companies.txt")
    ? readFileSync("radar/companies.txt", "utf8").split(/\r?\n/)
    : [];
  for (const line of extra) {
    const [name, website, trade = "contractor"] = line.split("|").map((x) => x.trim());
    if (line.trim().startsWith("#")) continue;
    if (!name || !website?.startsWith("http")) continue;
    const host = new URL(website).hostname.replace(/^www\./, "");
    byHost.set(host, { id: "manual/" + host, name, trade, website, metro: true });
  }
  return [...byHost.values()].sort((a, b) => Number(!!b.metro) - Number(!!a.metro));
}

if (import.meta.main) {
  const companies = await listCompanies();
  const cards = readJson<Record<string, Card>>("index/cards.json", {});
  const stale = (c?: Card) => !c || Date.now() - Date.parse(c.checked) > RECHECK_DAYS * 864e5;
  const queue = companies.filter((c) => stale(cards[c.id])).slice(0, PER_RUN);
  for (const co of queue) {
    if (!(await allowed(co.website))) continue;
    const home = await get(co.website);
    const contactHref = home.text.match(
      /href=["']([^"']*(contact|request|quote|bid)[^"']*)["']/i,
    )?.[1];
    let contact = "";
    if (contactHref) {
      try {
        const u = new URL(contactHref, home.url || co.website).toString();
        if (u.startsWith("http") && (await allowed(u))) contact = (await get(u)).text;
      } catch {
        /* bad link */
      }
    }
    const r = inspect(
      home.status === 200 ? home.text : "",
      contact,
      home.status === 200 ? home.ms : 0,
      (home.url || "").startsWith("https:"),
    );
    cards[co.id] = { ...co, checked: today(), loadMs: home.ms, ...r };
    await new Promise((res) => setTimeout(res, 3000));
  }
  const list = Object.values(cards);
  const avg = list.length ? Math.round(list.reduce((s, c) => s + c.score, 0) / list.length) : 0;
  const share = (k: string) =>
    list.length ? Math.round((100 * list.filter((c) => c.checks[k]).length) / list.length) : 0;
  writeJson("index/cards.json", cards);
  writeJson("index/summary.json", {
    updated: today(),
    companies: list.length,
    listed: companies.length,
    averageScore: avg,
    share: Object.fromEntries(checks.map(([k]) => [k, share(k)])),
  });
  console.log(
    `listed ${companies.length}, checked ${queue.length} this run, ${list.length} total, average ${avg}`,
  );
}
