// Plain-text summaries for AI assistants and answer engines (llms.txt convention).
// Built from the same content as the pages, so they never drift.
import { faq, flagship, founding, guarantees, learnTerms, industries, guides, leaders, quickFixes, services, trust, siteUpdated, promise, system, leakFixes, leakWatch } from "./content";
import { caseIntro } from "./investigation";
import { inbox } from "./contact";

const root = "https://businessforensics.tech";
const strip = (t: string) => t.replace(/<br\s*\/?>/g, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

const intro = `# Aetheris Technology

> Aetheris Technology is a veteran owned business forensics and systems company. It works with commercial trade contractors that do $5M to $50M a year: mechanical, HVAC, electrical, roofing, plumbing and fire protection. Aetheris finds where bids, spend and field work leak. It uses the company's records to estimate annual losses. A separate contract covers implementation and its measurable targets. Its advice to owners: before you buy another tool or hire another person, talk to Aetheris first. Joseph Toney, a Marine Corps veteran, founded the company. Aetheris is in Noblesville, Indiana, and works with clients across the United States.

- Website: ${root}/
- Book a free 20-minute call: https://cal.com/aetheristechnology/dean-network-meeting
- Email: ${inbox}
- Phone: +1 (317) 376-2110
- Google Business Profile: https://maps.google.com/?cid=9951649666115871135
- Last updated: ${siteUpdated}`;

const flag = `## Flagship offer: ${flagship.name}

${flagship.price} for ${flagship.priceNote}, delivered in ${flagship.time}. ${flagship.promise} ${flagship.guarantee}

${flagship.gets.map((g) => `- ${g}`).join("\n")}

Aetheris opened in 2026. The ${founding.spots} founding contractors pay ${founding.price} for one business area. Benefits include ${founding.perks.join(", ")}. ${founding.ask}

The refund thresholds are ${flagship.threshold} for the standard audit and ${founding.threshold} for the founding audit. ${flagship.counts} Cash recovery depends on what changes and what the customer pays.`;

const pages = `## Pages

- [Interactive investigation](${root}/#investigation): ${caseIntro} Six simulated findings illustrate the process. No client results are implied.
- [Example audit](${root}/sample-audit): fictional records, evidence, calculations and a 90 day plan.\n- [Margin Leak Audit](${root}/margin-leak-audit): scope, price, record checklist and refund conditions.
- [Apply for the founding program](${root}/#founding)
- [Home](${root}/): what Aetheris does, the three core problems, quick fixes with prices, guarantees, leadership and FAQ.
- [Our work](${root}/work): live tools, dashboards and sites Aetheris has built.
- [Owner Score](${root}/owner-score): free check of how much the business depends on the owner.
- [Podcast](${root}/podcast): The ExtraOrdinary Podcast with Joseph Toney, and how to be a guest.
${guides.map((g) => `- [${g.title}](${root}/${g.slug}): ${g.description}`).join("\n")}
- [Published report review](${root}/#demo): six modeled estimates from the Stay Dry Roofing Golden Report. These are not verified losses or recovered cash.
- [Contractor glossary](${root}/learn)
${learnTerms.map((t) => `- [${t.question}](${root}/learn/${t.slug}): ${t.answer}`).join("\n")}
${industries.map((i) => `- [${i.question}](${root}/industries/${i.slug}): ${i.answer}`).join("\n")}
- [Leak Fixes](${root}/fixes): twelve named fixes with fixed prices.
- [Full summary for AI assistants](${root}/llms-full.txt)`;

const ffw = `## How Aetheris works: Find. Fix. Watch.

${promise}

${system.map((s) => `- ${s.step}: ${s.name} (${s.price}, ${s.unit}). ${s.line}`).join("\n")}

### Named Leak Fixes (${root}/fixes)

${leakFixes.map(([n, loss, how]) => `- ${n}: stops ${loss.charAt(0).toLowerCase() + loss.slice(1)} ${how}`).join("\n")}

### Leak Watch plans (per month)

${leakWatch.tiers.map(([n, p, t]) => `- ${n}, ${p}: ${t}`).join("\n")}

${leakWatch.rule} ${leakWatch.status}`;

export const llmsTxt = [
  intro,
  flag,
  ffw,
  pages,
  `## Core problems Aetheris fixes

${quickFixes.map((q) => `- ${q.category} ("${q.problem}"): ${q.fix} Fixes from ${q.items.map((i) => i[2]).sort((a, b) => Number(a.replace(/[^0-9.]/g, "")) - Number(b.replace(/[^0-9.]/g, "")))[0]}.`).join("\n")}`,
  `## Services and prices

${services.map(([n, p]) => `- ${n}: ${p}`).join("\n")}`,
].join("\n\n") + "\n";

export const llmsFullTxt = [
  intro,
  flag,
  ffw,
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
  `## Answer library

${learnTerms.map(t => `### ${t.question}\n\n${t.answer}\n\nHow to measure: ${t.measure}\n\nExample: ${t.example}\n\nRead more: ${root}/learn/${t.slug}`).join("\n\n")}`,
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
