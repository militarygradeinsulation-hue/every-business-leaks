// Finds public posts where contractors ask for help with problems Aetheris fixes,
// and drafts a helpful answer from the site's own glossary. A person posts every reply.
import { learnTerms } from "../src/site/forensics/content";
import { decode, get, readJson, strip, today, writeJson } from "./lib";

const site = "https://businessforensics.tech";
// Reddit blocks GitHub's servers, so the radar reads open trade forums.
// Add more feeds (for example Google Alerts RSS links) one per line in radar/feeds.txt.
import { existsSync, readFileSync } from "node:fs";
export const feeds = [
  "https://www.contractortalk.com/forums/-/index.rss",
  "https://www.electriciantalk.com/forums/-/index.rss",
  "https://www.plumbingzone.com/forums/-/index.rss",
  "https://www.hvac-talk.com/forums/-/index.rss",
  "https://forums.mikeholt.com/forums/-/index.rss",
  "https://www.roofingtalk.com/forums/-/index.rss",
  ...(existsSync("radar/feeds.txt")
    ? readFileSync("radar/feeds.txt", "utf8")
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.startsWith("http"))
    : []),
];

// Each topic: words that signal the problem, and the glossary page that answers it.
export const topics: [RegExp, string][] = [
  [
    /what (should|do) (i|you) charge|not charging enough|how (do|should) (i|you) price|mark ?up|cash ?flow|getting paid|slow pay/i,
    "busy-but-not-profitable",
  ],
  [
    /change orders?|extra work|unbilled|didn'?t (get )?bill|forgot to bill/i,
    "unbilled-change-orders",
  ],
  [
    /bid (requests?|invites?)|respond(ing)? to bids|losing bids|win rate|follow.?up on (quotes|estimates|bids)/i,
    "bid-response-time",
  ],
  [
    /busy but|no profit|not making money|margins? (are|is|so)? ?(thin|low|bad)|where.*(money|profit) go/i,
    "busy-but-not-profitable",
  ],
  [
    /lost money on (a|the) job|job costing|over (the )?estimate|went over budget/i,
    "contractors-lose-money-on-profitable-jobs",
  ],
  [
    /everything goes through me|can'?t take (a )?day off|owner (does|doing) everything|burn(ed|t)? out|delegate/i,
    "owner-bottleneck",
  ],
  [
    /too many (apps|tools|subscriptions)|software (cost|bill)|paying for (software|tools)/i,
    "subscription-tax",
  ],
  [
    /double entry|enter(ing)? (it|data) twice|doesn'?t (talk|sync|integrate)|spreadsheets? (and|plus)/i,
    "system-disconnect",
  ],
  [
    /hire (an? )?(office manager|admin|estimator)|should i hire|automate (or|vs)/i,
    "hire-or-automate",
  ],
  [/missed calls?|voicemail|answering service|calls go unanswered/i, "bid-response-time"],
  [
    /which crm|crm for (contractors|trades)|field service software|servicetitan|jobber|housecall/i,
    "system-disconnect",
  ],
];

type Hit = {
  id: string;
  source: string;
  title: string;
  url: string;
  date: string;
  slug: string;
  score: number;
  excerpt: string;
};

function parse(xml: string, source: string) {
  const items = [...xml.matchAll(/<(entry|item)\b[\s\S]*?<\/\1>/g)].map((m) => m[0]);
  return items.map((it) => {
    const tag = (t: string) =>
      it.match(new RegExp(`<${t}(?:\\s[^>]*)?>([\\s\\S]*?)</${t}>`))?.[1] ?? "";
    const link = it.match(/<link[^>]*href="([^"]+)"/)?.[1] ?? strip(tag("link"));
    return {
      source,
      title: strip(tag("title")),
      url: decode(link),
      date: tag("updated") || tag("pubDate"),
      body: strip(tag("content:encoded") || tag("content") || tag("description")).slice(0, 1500),
      id: strip(tag("id") || tag("guid")) || link,
    };
  });
}

// Vendors and promoters post too. They are not buyers, so skip them.
export const vendor =
  /\b(i|we)('ve| have)? (built|build|am building|are building|made|developed|launched)\b|\bour (app|tool|software|platform|product|service)\b|free (tool|template|trial)|looking for (beta|feedback|testers)|for sale|\bdm me\b|why most (trade|contractor)|here'?s (how|why) i/i;

export function match(text: string) {
  if (vendor.test(text)) return null;
  let best: { slug: string; score: number } | null = null;
  for (const [re, slug] of topics) {
    const n = (text.match(new RegExp(re.source, "gi")) ?? []).length;
    if (n && (!best || n > best.score)) best = { slug, score: n };
  }
  // Questions and owner pain score higher than news or ads.
  if (best && /\?|how do (you|i)|any advice|help/i.test(text)) best.score += 2;
  if (best && /\b(my|our) (company|business|shop|crew|guys)\b/i.test(text)) best.score += 1;
  return best;
}

export function draft(slug: string, url: string) {
  const t = learnTerms.find((x) => x.slug === slug)!;
  return [
    t.answer,
    "",
    `A quick way to check it yourself: ${t.measure}`,
    "",
    `Disclosure: I run Aetheris, and this is the kind of thing we fix. Longer write-up here if useful: ${site}/learn/${t.slug}`,
  ].join("\n");
}

// Business sections hold the owner questions; the forum-wide feed is mostly repair threads.
export async function businessFeeds(): Promise<string[]> {
  const found: string[] = [];
  for (const feed of feeds.filter((f) => f.endsWith("/forums/-/index.rss"))) {
    const base = feed.replace("/forums/-/index.rss", "");
    const r = await get(base + "/forums/");
    const links = new Set(
      [
        ...r.text.matchAll(
          /href="(\/forums\/[a-z0-9-]*(business|bid|estimat|office|management|marketing|money|pricing|software|general-contractor|technology)[a-z0-9-]*\.\d+\/)"/gi,
        ),
      ].map((m) => m[1]),
    );
    for (const l of links) found.push(base + l + "index.rss");
    await new Promise((res) => setTimeout(res, 1500));
  }
  return found;
}

if (import.meta.main) {
  const sources = [...feeds, ...(await businessFeeds())];
  const seen = new Set(readJson<string[]>("seen-questions.json", []));
  const hits: Hit[] = [];
  const sample: string[] = [];
  const status: string[] = [];
  for (const feed of sources) {
    const r = await get(feed);
    const items =
      r.status === 200
        ? parse(
            r.text,
            new URL(feed).hostname +
              (feed.includes("/forums/-/") ? "" : " " + (feed.split("/forums/")[1] ?? "").split(".")[0]),
          )
        : [];
    status.push(`${feed} → ${r.status} (${items.length} posts)`);
    for (const it of items) {
      sample.push(`${it.source} | ${it.title} | ${it.body.slice(0, 160)}`);
      if (!it.id || seen.has(it.id)) continue;
      seen.add(it.id);
      const m = match(`${it.title} ${it.body}`);
      if (m && m.score >= 2)
        hits.push({
          id: it.id,
          source: it.source,
          title: it.title,
          url: it.url,
          date: it.date,
          slug: m.slug,
          score: m.score,
          excerpt: it.body.slice(0, 280),
        });
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
  hits.sort((a, b) => b.score - a.score);
  writeJson(`questions/${today()}.json`, {
    status,
    hits: hits.slice(0, 15).map((h) => ({ ...h, draft: draft(h.slug, h.url) })),
  });
  writeJson("seen-questions.json", [...seen].slice(-5000));
  writeJson("questions/latest-posts.json", sample);
  console.log(status.join("\n"), `\n${hits.length} matching posts`);
}
