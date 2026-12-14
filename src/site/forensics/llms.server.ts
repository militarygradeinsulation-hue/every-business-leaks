// Plain-text summaries for AI assistants and answer engines (llms.txt convention).
// Built from the same content as the pages, so they never drift.
import { faq, flagship, founding, guarantees, learnTerms, guides, leaders, quickFixes, services, trust, siteUpdated } from "./content";
import { inbox } from "./contact";

const root = "https://businessforensics.tech";
const strip = (t: string) => t.replace(/<br\s*\/?>/g, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

const intro = `# Aetheris Technology

> Aetheris Technology is a veteran owned business forensics and systems company. It works with commercial trade contractors that do $5M to $50M a year: mechanical, HVAC, electrical, roofing, plumbing and fire protection. Aetheris finds where bids, spend and field work leak. It proves the loss with the company's own records. Then it builds AI and automation fixes. Each fix has a guaranteed target and a refund if Aetheris misses it. Its advice to owners: before you buy another tool or hire another person, talk to Aetheris first. Joseph Toney, a Marine Corps veteran, founded the company. Aetheris is in Noblesville, Indiana, and works with clients across the United States.

- Website: ${root}/
- Book a free 20-minute call: https://cal.com/aetheristechnology/dean-network-meeting
- Email: ${inbox}
- Phone: +1 (317) 376-2110
- Google Business Profile: https://maps.google.com/?cid=9951649666115871135
- Last updated: ${siteUpdated}`;

const flag = `## Flagship offer: ${flagship.name}

${flagship.price} for ${flagship.priceNote}, delivered in ${flagship.time}. ${flagship.promise} ${flagship.guarantee}

${flagship.gets.map((g) => `- ${g}`).join("\n")}

Aetheris opened in 2026. It is taking ${founding.spots} founding contractors: ${founding.perks.join("; ")}. ${founding.ask}`;

const pages = `## Pages

- [Home](${root}/): what Aetheris does, the three core problems, quick fixes with prices, guarantees, leadership and FAQ.
- [Our work](${root}/work): live tools, dashboards and sites Aetheris has built.
- [Owner Score](${root}/owner-score): free check of how much the business depends on the owner.
- [Podcast](${root}/podcast): The ExtraOrdinary Podcast with Joseph Toney, and how to be a guest.
${guides.map((g) => `- [${g.title}](${root}/${g.slug}): ${g.description}`).join("\n")}
${learnTerms.map((t) => `- [${t.question}](${root}/learn/${t.slug}): ${t.answer}`).join("\n")}
- [Full summary for AI assistants](${root}/llms-full.txt)`;

export const llmsTxt = [
  intro,
  flag,
  pages,
  `## Core problems Aetheris fixes

${quickFixes.map((q) => `- ${q.category} ("${q.problem}"): ${q.fix} Fixes from ${q.items.map((i) => i[2]).sort((a, b) => Number(a.replace(/[^0-9.]/g, "")) - Number(b.replace(/[^0-9.]/g, "")))[0]}.`).join("\n")}`,
  `## Services and prices

${services.map(([n, p]) => `- ${n}: ${p}`).join("\n")}`,
].join("\n\n") + "\n";

export const llmsFullTxt = [
  intro,
  flag,
  pages,
  `## Why trust Aetheris

${[...trust.competence, ...trust.warmth].map(([h, p]) => `- ${h}: ${p}`).join("\n")}`,
  `## Core problems and quick fixes (fixed price, no contract)

${quickFixes
  .map(
    (q) => `### ${q.category}: "${q.problem}"

${q.headline} ${q.body}

Where it shows up: ${q.tools.join(", ")}.

How Aetheris fixes it: ${q.fix}

${q.items.map(([n, d, p, k, t]) => `- ${n} (${k}, ${p}): ${d} Guaranteed target: ${t}`).join("\n")}`,
  )
  .join("\n\n")}`,
  `## Services and prices

${services.map(([n, p, d]) => `- ${n} (${p}): ${d}`).join("\n")}`,
  `## Guarantees

${guarantees.map((g) => `- ${g.name}: ${g.promise} ${g.detail}`).join("\n")}`,
  `## Leadership

${leaders.map((l) => `- ${l.name}, ${l.role}: ${l.bio}${"linkedin" in l ? ` LinkedIn: ${l.linkedin}` : ""}`).join("\n")}`,
  `## Frequently asked questions

${faq.map(([q, a]) => `### ${q}\n\n${a}`).join("\n\n")}`,
  `## Guides

${guides.map((g) => `### ${g.title}\n\n${g.description}\n\n${g.steps.map(([h, p]) => `- ${strip(h)}: ${strip(p)}`).join("\n")}\n\nRead more: ${root}/${g.slug}`).join("\n\n")}`,
].join("\n\n") + "\n";

export const textResponse = (body: string) =>
  new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
