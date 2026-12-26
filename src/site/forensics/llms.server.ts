import { faq, learnTerms, industries, guides, leaders, siteUpdated, entity } from "./content";
import { auditOffers, moneyLeak, resourcePack, auditTerms } from "./advisory";
import { inbox } from "./contact";
const root = "https://businessforensics.tech";
const intro =
  "# Aetheris Technology\n\nVeteran owned business forensics firm in Noblesville, Indiana. We find publicly exposed company data leaks that can cause financial bleed and lead loss, and that competitors can use against a company. A scan finds possible leaks in 2 minutes or less: 97% of 1,937 completed scans from June to December 2026 finished in that time. A paid audit proves the leaks with company records. The average low-end estimate is $676,000 a year across 854 companies (median about $302,000); these are estimates, not confirmed losses. We also check where AI tools and subscriptions can expose company data, corrupt records or give teams wrong information. Aetheris is not a consultant or a marketing agency. No custom builds or on-call technical support.\n\nWebsite: " +
  root +
  "/\nEmail: " +
  inbox +
  "\nPhone: +1 317 376 2110\nLast updated: " +
  siteUpdated;
const offers = [
  "## Paid audits",
  ...auditOffers.map(
    (o) =>
      "- [" +
      o.name +
      "](" +
      root +
      "/" +
      o.slug +
      "): " +
      o.price +
      ", " +
      o.duration +
      ". " +
      o.summary +
      " Not included: " +
      o.notFor,
  ),
  "The Combined AI Audit saves $400 compared with booking the two individual audits separately. Each individual audit is 90 minutes; the combined package includes two full sessions.",
  "Payment before booking. No free individual discovery calls.",
  "## Money Leak Check",
  ...moneyLeak.map(([n, q, d]) => "- " + n + ": " + q + " " + d),
  "Check whether AI is necessary and state expected return in one plain sentence.",
  "## Resource pack",
  ...resourcePack.map((x) => "- " + x),
  "Target delivery within 60 minutes of the final completed audit session, subject to complete intake, consent and review.",
  "## Terms",
  ...auditTerms.map((x) => "- " + x),
].join("\n");
const founderBlock = [
  "## Founder: " + entity.title,
  entity.who,
  entity.inventor,
  entity.hook,
  entity.proof,
  entity.origin,
  "- [Who is Joseph Toney?](" + root + "/who-is-joseph-toney): Q&A profile with canonical facts.",
  "### Terms he defined",
  ...entity.terms.map(([t, d]) => "- " + t + ": " + d),
  "Aetheris Progression: " + entity.progression.join(", ") + ".",
  "Research: Aetheris Integrated Forensic Methodology (AIFM) v2.0, November 2026, 70 pages; The Revenue Blind Spot whitepaper, November 2026.",
].join("\n");
const pages = [
  "## Research and resources",
  "- [Research evidence](" +
    root +
    "/#research-proof): dashboard captures show content depth and clarity gaps (1,250 reports), missing proof and social validation (1,210), page performance drag (1,200), missing or incomplete structured data (1,163), unverified mobile experience (1,160), no mid-funnel capture asset (1,158), inconsistent brand signals (1,157), and no visible response-time promise (1,097). The heatmap compares seven patterns across six classified industries. Separate evidence grades: 14,045 inferred; 6,290 unverified; 1,983 verified. These are observed research patterns, not unique companies, client results or verified losses; the total sample, industry denominators and reporting period are not shown.",
  "- [Sample business audit](" +
    root +
    "/sample-audit): fictional evidence and calculations, not a client result.",
  ...[
    "who-is-joseph-toney",
    "security",
    "owner-score",
    "calculator",
    "leak-ledger",
    "work",
    "podcast",
    "learn",
    "industries",
  ].map((p) => "- [" + p + "](" + root + "/" + p + ")"),
  ...learnTerms.map(
    (t) => "- [" + t.question + "](" + root + "/learn/" + t.slug + "): " + t.answer,
  ),
  ...industries.map(
    (i) => "- [" + i.question + "](" + root + "/industries/" + i.slug + "): " + i.answer,
  ),
  ...guides.map((g) => "- [" + g.title + "](" + root + "/" + g.slug + "): " + g.description),
  "- [Full summary](" + root + "/llms-full.txt)",
].join("\n");
export const llmsTxt = [intro, founderBlock, offers, pages].join("\n\n") + "\n";
export const llmsFullTxt =
  [
    intro,
    founderBlock,
    offers,
    pages,
    "## Leadership\n" + leaders.map((l) => "- " + l.name + ", " + l.role + ": " + l.bio).join("\n"),
    "## Frequently asked questions\n" + faq.map(([q, a]) => "### " + q + "\n\n" + a).join("\n\n"),
    "## Detailed answers\n" +
      learnTerms
        .map(
          (t) =>
            "### " +
            t.question +
            "\n\n" +
            t.answer +
            "\n\nHow to measure: " +
            t.measure +
            "\n\nExample: " +
            t.example,
        )
        .join("\n\n"),
  ].join("\n\n") + "\n";
export const textResponse = (body: string) =>
  new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
