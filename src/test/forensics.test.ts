import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fixFrom, marketingDocument } from "@/site/forensics/pages.server";
import { subjects } from "@/site/forensics/inquiry";
import { findings, fmt } from "@/site/forensics/investigation";
import { sharedBuilds } from "@/site/forensics/shared-builds";
import { builds, guarantees, guides, hireCompare, leaders, ownerQuestions, quickFixes, trust } from "@/site/forensics/content";

const origin = "https://businessforensics.tech";
const paths = ["/", "/podcast", "/owner-score", "/work", ...guides.map((guide) => "/" + guide.slug)];

async function page(path: string) {
  const result = marketingDocument(path);
  expect(result.status).toBe(200);
  expect(result.headers.get("content-type")).toMatch(/^text\/html/);
  const html = await result.text();
  expect(html).not.toContain("chatgpt.site");
  return new DOMParser().parseFromString(html, "text/html");
}

describe("Business forensics marketing pages", () => {
  it.each(paths)(
    "serves a complete document with production metadata for %s",
    async (path) => {
      const doc = await page(path);
      expect(doc.querySelectorAll("h1")).toHaveLength(1);
      expect(doc.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
      expect(
        doc.querySelector('link[rel="canonical"]')?.getAttribute("href"),
      ).toBe(origin + path);
      expect(
        doc.querySelector('meta[property="og:url"]')?.getAttribute("content"),
      ).toBe(origin + path);
      const data = JSON.parse(
        doc.querySelector('script[type="application/ld+json"]')?.textContent ||
          "{}",
      );
      expect(data["@graph"]).toContainEqual(
        expect.objectContaining({
          "@type": ["/", "/podcast", "/owner-score", "/work"].includes(path) ? "WebPage" : "Article",
          url: origin + path,
        }),
      );
      expect(doc.querySelector('a[href="/portal"]')).toBeTruthy();
      expect(doc.querySelector('a[href^="https://cal.com/"]')).toBeTruthy();
      expect(doc.querySelector('a[href^="tel:"]')).toBeTruthy();
      expect(doc.querySelector('a[href^="mailto:"]')).toBeTruthy();
      for (const use of doc.querySelectorAll("use")) {
        const href = use.getAttribute("href") || "";
        expect(href.startsWith("#")).toBe(true);
        expect(doc.getElementById(href.slice(1))).toBeTruthy();
      }
      for (const node of doc.querySelectorAll(
        "img[src], script[src],link[href^='/'],a[href$='.pdf']",
      )) {
        const url = node.getAttribute("src") || node.getAttribute("href");
        expect(existsSync("public" + url), url ?? "missing path").toBe(true);
      }
    },
  );

  it("connects every guide to the appropriate calculator and glossary", async () => {
    const home = await page("/");
    expect(home.querySelector('a[href="/learn"]')).toBeTruthy();
    expect(home.querySelector('#tools a[href="/calculator"]')).toBeTruthy();
    const calc = await page("/calculator");
    for (const [i, guide] of guides.entries()) {
      const path = "/" + guide.slug;
      expect(calc.querySelector('a[href="' + path + '"]')).toBeTruthy();
      const hash = "#" + guide.area.toLowerCase();
      expect(calc.querySelector('#method button[data-area="' + i + '"]')?.textContent).toBe(guide.area);
      expect((await page(path)).querySelector('a[href="/calculator' + hash + '"]')).toBeTruthy();
    }
    expect(marketingDocument("/portal").status).toBe(404);
  });

  it("connects the glass tiles and all six practice records to the same audit", async () => {
    const home = await page("/");
    expect(home.querySelector("#motion")).toBeTruthy();
    expect(home.querySelector(".hero h1")?.textContent).toContain("Where’s the profit?");
    expect(home.querySelectorAll(".choices a")).toHaveLength(3);
    for (const tile of home.querySelectorAll(".choices a")) {
      expect(home.querySelector(tile.getAttribute("href")!)?.matches(".case-pane")).toBe(true);
    }
    expect(home.querySelectorAll(".case-pane")).toHaveLength(6);
    expect(home.querySelector("#practice")?.textContent).toContain("fictional");
    expect(home.querySelectorAll("#sample-sheet li")).toHaveLength(6);
    expect(home.querySelector('#reports a[download][href="/forensics/sample-audit.pdf"]')).toBeTruthy();
    for (const record of findings) {
      const pane = home.getElementById(record.id)!;
      expect(pane.querySelectorAll(".evidence")).toHaveLength(2);
      expect(pane.querySelectorAll("[data-answer=true]")).toHaveLength(1);
      expect(pane.querySelector("[data-answer=true]")?.textContent).toBe(record.choices[record.correct]);
      expect(pane.dataset["measure"]).toBe(record.category);
      expect(Number(pane.dataset["amount"])).toBe(record.amount);
      const formula = record.math + " = " + fmt(record.category,record.amount);
      expect(pane.textContent).toContain(formula);
      expect(home.querySelector("#sample-sheet")?.textContent).toContain(formula);
    }
    expect([...home.querySelectorAll(".sheet-values b")].map(n => n.textContent)).toEqual(["$750","$1,940","$32,000","10 h"]);
  });

  it("keeps each group of fixes and links the owner score", async () => {
    const home = await page("/");
    const catalog = await page("/fixes");
    for (const group of quickFixes) {
      const section = catalog.querySelector("#" + group.slug);
      expect(section?.querySelectorAll(".fixcard")).toHaveLength(group.items.length);
      expect(section?.querySelectorAll(".fixtools i")).toHaveLength(group.tools.length);
      const cta = section?.querySelector(".fixhow a.btn");
      expect(cta?.textContent).toContain(group.cta[0]);
      expect(cta?.getAttribute(group.cta[1].startsWith("/") ? "href" : "data-topic")).toBe(group.cta[1]);
    }
    expect(home.querySelector('#tools a[href="/owner-score"]')).toBeTruthy();
    const score = await page("/owner-score");
    expect(score.querySelectorAll("#owner-form .oq li")).toHaveLength(ownerQuestions.length);
    for (const [, area] of ownerQuestions) {
      expect(quickFixes.some((g) => g.slug === area)).toBe(true);
    }
    const fixes = JSON.parse(score.getElementById("owner-fixes")?.textContent || "{}");
    expect(Object.keys(fixes).sort()).toEqual(quickFixes.map((g) => g.slug).sort());
    expect(score.querySelector('script[src="/forensics/owner-score.js"]')).toBeTruthy();
  });

  it("serves one page per Leak Fix plus Leak Watch, Leak Ledger and security", async () => {
    const { leakFixes, fixDetails, learnTerms } = await import("@/site/forensics/content");
    for (const [name, loss] of leakFixes) {
      const slug = name.toLowerCase().replace(/[^a-z]+/g, "-");
      const doc = await page("/fixes/" + slug);
      expect(doc.querySelector("h1")?.textContent).toBe(name);
      expect(doc.querySelector(".learnanswer")?.textContent).toContain(loss);
      expect(learnTerms.some((t) => t.slug === fixDetails[name].learn)).toBe(true);
      expect(doc.querySelector('form#business-form')).toBeTruthy();
    }
    expect((await page("/leak-watch")).querySelectorAll(".watchplans li")).toHaveLength(3);
    expect((await page("/leak-ledger")).querySelector(".ledgerpage")?.textContent).toContain("Stay Dry");
    expect((await page("/leak-ledger")).body.textContent).not.toMatch(/fictional/i);
    expect((await page("/security")).querySelector("h1")?.textContent).toBe("How we handle your records");
    const home = await page("/");
    expect(home.querySelectorAll(".hero .actions a.btn:not(.outline)")).toHaveLength(1);
    expect(home.querySelector("#calculator-panel, #fix-catalog")).toBeNull();
  });

  it("serves answer pages for AI search with the answer first and full schema", async () => {
    const { learnTerms } = await import("@/site/forensics/content");
    const index = await page("/learn");
    expect(index.querySelectorAll(".learnlist a")).toHaveLength(learnTerms.length);
    for (const t of learnTerms) {
      const doc = await page("/learn/" + t.slug);
      expect(doc.querySelector("h1")?.textContent).toBe(t.question);
      expect(doc.querySelector(".learnanswer")?.textContent).toBe(t.answer);
      const graph = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!)["@graph"] as { "@type": string | string[] }[];
      const types = graph.flatMap((n) => [n["@type"]].flat());
      for (const type of ["DefinedTerm", "Article", "FAQPage", "BreadcrumbList"]) expect(types).toContain(type);
      expect(doc.querySelector('a[href="/#leadership"]')).toBeTruthy();
    }
  });

  it("leads with the founder and separates report estimates from practice results", async () => {
    const home = await page("/");
    const order = [...home.querySelectorAll("section[id]")].map(s => s.id);
    const sequence = ["system","founder","investigation","demo","reports","audit","guarantee","fixes","leak-watch","founding","leadership","contact"];
    expect(order.filter(id=>sequence.includes(id))).toEqual(sequence);
    expect(home.querySelector("#founder h2")?.textContent).toContain("payroll on Friday");
    expect(home.querySelector('#demo a[href="/golden-reports/stay-dry-roofing.pdf"]')).toBeTruthy();
    expect(home.querySelector("#demo")?.textContent).toContain("estimates");
    const clues = home.querySelectorAll("#demo details.clue");
    expect(clues.length).toBe(6);
    const total = [...clues].reduce((a, c) => a + Number(c.getAttribute("data-impact")), 0);
    expect(Number(home.querySelector("#demo .demosum")?.getAttribute("data-total"))).toBe(total);
    expect(home.querySelector("#demo")?.textContent).toContain("Stay Dry Roofing");
    expect(home.querySelector("#demo")?.textContent).not.toMatch(/fictional/i);
    expect(home.body.textContent).not.toMatch(/fake them|We are new|New in 2026/);
  });

  it("names the program benefits and states the three times condition at both prices", async () => {
    const home = await page("/");
    expect(home.querySelector('.hero a[href="#guarantee"]')?.parentElement?.textContent).toContain("3×");
    expect(home.querySelector('#audit a[href^="https://cal.com/"]')).toBeTruthy();
    expect(home.querySelectorAll("#audit .rates details")).toHaveLength(home.querySelectorAll("#how .slice").length);
    expect(home.querySelectorAll("#leadership .proofstrip li")).toHaveLength(trust.competence.length);
    expect((await page("/fixes")).querySelectorAll("#quick-fixes #services li")).toHaveLength(4);
    expect(home.querySelector("#founding")?.textContent).toContain("12 months");
    expect(home.querySelector('#founding a[data-topic="Founding contractor application"]')).toBeTruthy();
    expect([...home.querySelectorAll("#guarantee tbody td")].map(cell=>cell.textContent)).toEqual(["$2,500","$7,500","$1,250","$3,750"]);
    expect(home.querySelector("#guarantee .gtterms li")).toBeTruthy();
    expect(home.querySelector("#guarantee .gtcounts")?.textContent).toContain("Only verified unbilled work and avoidable costs you have already paid");
    expect(home.querySelector("#guarantee .gtterms")?.textContent).toContain("Possible sales and future savings do not count");
    expect(home.querySelector("#sample-sheet")?.textContent).toContain("$2,690 for May");
    for (const term of guarantees) expect(home.querySelector(".gtterms")?.textContent).toContain(term.name);
    expect((await page("/fixes")).querySelector(".fixfine")?.textContent).toContain("covers every quick fix target");
    for (const group of quickFixes) {
      for (const [name, , , , target] of group.items) {
        expect(target, name).toMatch(/within \d+ (business )?(days|minutes|seconds|hours)|measured for 90 days/);
      }
    }
    expect((await page("/fixes")).querySelectorAll("#quick-fixes .fixtarget")).toHaveLength(quickFixes.reduce((n,g)=>n+g.items.length,0));
    const archive = readFileSync("src/site/body.html", "utf8");
    const built = archive.match(/<b>(\d+\+)<\/b><span>AI and business systems built/)?.[1];
    expect(built).toBeTruthy();
    expect(trust.competence.some(([h]) => h.startsWith(built + " systems built"))).toBe(true);
  });

  it("shows Aetheris leadership without repeating the founder story", async () => {
    const home = await page("/");
    const cards = home.querySelectorAll("#leadership .leader");
    expect(cards).toHaveLength(leaders.length - 1);
    for (const card of cards) expect(card.querySelector("img")?.getAttribute("alt")).toBeTruthy();
    expect(home.querySelector("#about")).toBeNull();
    expect(home.querySelector('nav a[href="#leadership"]')).toBeTruthy();
    expect([...cards].some((c) => c.textContent?.includes("Joseph Toney"))).toBe(false);
    expect(home.querySelector("#founder")?.textContent).toContain("payroll on Friday");
    expect(home.querySelector('#founder a[href*="linkedin.com/in/thejosephtoney"]')).toBeTruthy();
    const luka = [...cards].find((c) => c.textContent?.includes("Luka Salerno"));
    expect(luka?.textContent).toContain("Head of Media");
    expect(luka?.querySelector('a[href="https://www.linkedin.com/in/lukasalerno/"]')).toBeTruthy();
    for (const url of ["https://www.linkedin.com/in/braden-roberts-5515563a6/", "https://www.linkedin.com/in/-deanyoung/"]) {
      expect(home.querySelector(`#leadership a[href="${url}"]`)).toBeTruthy();
    }
    expect([...cards].some((c) => c.textContent?.includes("Dean Young") && c.textContent.includes("Chief of Sales"))).toBe(true);
  });

  it("compares a hire, a freelancer and Aetheris before the quick fixes", async () => {
    const home = await page("/");
    const box = (await page("/fixes")).querySelector("#quick-fixes #before-you-hire");
    expect(box).toBeTruthy();
    expect(box?.querySelectorAll(".hirerow")).toHaveLength(hireCompare.rows.length + 1);
    expect(box?.textContent).toContain("$50 to $200 an hour");
    expect(box?.querySelector('a[data-topic="Custom contract work"]')).toBeTruthy();
  });

  it("keeps all published builds on /work with contractor builds first", async () => {
    const home = await page("/");
    expect(home.querySelector('a#work[href="/work"]')).toBeTruthy();
    const work = await page("/work");
    const cards = [...work.querySelectorAll("#work-all .workcard")];
    expect(cards).toHaveLength(builds.length + sharedBuilds.length);
    const pro = cards.filter(c => c.classList.contains("pro")).length;
    expect(pro).toBeGreaterThan(10);
    expect(cards.slice(0, pro).every(c=>c.classList.contains("pro"))).toBe(true);
    expect(work.querySelector('.workfilters button[data-cat="contractors"]')).toBeTruthy();
    expect(work.querySelectorAll("#work-all .workpager button")).toHaveLength(2);
    expect(work.querySelector("a.totop[href='#home']")).toBeTruthy();
    for (const card of cards) {
      expect(card.getAttribute("href")).toMatch(/^https:\/\//);
      expect(card.querySelector("img")?.getAttribute("alt")).toBeTruthy();
    }
    for (const [, , , , thumb] of [...sharedBuilds,...builds]) expect(existsSync("public" + thumb)).toBe(true);
  });

  it("routes every service to a form topic and retains direct contact links", async () => {
    const home = await page("/");
    const form = home.querySelector('form#business-form[action="/#contact"][method="post"]')!;
    expect([...form.querySelectorAll('select[name="topic"] option')].map(n=>n.textContent)).toEqual(subjects);
    for (const name of ["trade","revenue","problem","timeline"]) expect(form.querySelector('select[name="'+name+'"][required]')).toBeTruthy();
    expect(form.querySelector('textarea[name="tried"]')).toBeTruthy();
    for (const name of ["email","name","message"]) expect(form.querySelector('[name="'+name+'"][required]')).toBeTruthy();
    for(const a of home.querySelectorAll("a[data-topic]")){
      expect(subjects).toContain(a.getAttribute("data-topic"));
      expect(a.getAttribute("href")).toBe("#contact");
    }
    const cards = (await page("/fixes")).querySelectorAll("#quick-fixes .fixcard");
    expect(cards).toHaveLength(quickFixes.reduce((n,g)=>n+g.items.length,0));
    for (const card of cards) {
      expect(card.querySelector("a[data-topic]")?.getAttribute("data-topic")).toBe(card.querySelector("h4")?.textContent);
      expect(card.querySelector(".fixprice")?.textContent).toMatch(/^\$\d/);
    }
    expect(form.querySelector('a[href^="mailto:aetheris.technology@outlook.com"]')).toBeTruthy();
    expect(home.querySelector('#contact a[href^="tel:"]')).toBeTruthy();
    expect(home.querySelector("#fixnudge")).toBeNull();
    expect(fixFrom).toBe("$495");
  });

  it("invites podcast guests on /podcast and links to it from every page", async () => {
    const home = await page("/");
    expect(home.querySelector('nav a[href="/podcast"]')).toBeTruthy();
    expect(home.querySelector("#podcast")).toBeNull();
    const doc = await page("/podcast");
    expect(doc.querySelector(".guest-privacy")).toBeTruthy();
    const form = doc.querySelector(
      '#podcast form[method="post"][action="/podcast-guest"]',
    );
    expect(form).toBeTruthy();
    for (const name of ["name", "email", "story"]) {
      expect(
        form?.querySelector('[name="' + name + '"][required]'),
      ).toBeTruthy();
    }
    expect(
      form?.querySelector(
        'a[href^="mailto:aetheris.technology@outlook.com?subject=Podcast"]',
      ),
    ).toBeTruthy();
    for (const guide of guides) {
      const article = await page("/" + guide.slug);
      expect(article.querySelector('nav a[href="/podcast"]')).toBeTruthy();
      expect(article.querySelector('footer a[href="/podcast"]')).toBeTruthy();
    }
  });
});

describe("SEO and answer-engine signals", () => {
  it("publishes standalone audit and sample pages with canonical URLs", async () => {
    for (const slug of ["margin-leak-audit", "sample-audit"]) {
      const doc = await page("/" + slug);
      expect(doc.querySelector("h1")).toBeTruthy();
      expect(doc.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://businessforensics.tech/" + slug);
    }
    const sample = await page("/sample-audit");
    expect(sample.querySelector("#sample-sheet")?.textContent).toContain("$2,690 for May");
  });
  it("serves llms.txt and llms-full.txt built from page content", async () => {
    const { llmsTxt, llmsFullTxt } = await import("@/site/forensics/llms.server");
    const { faq, quickFixes, leaders } = await import("@/site/forensics/content");
    expect(llmsTxt.startsWith("# Aetheris Technology")).toBe(true);
    expect(llmsTxt).toContain("https://businessforensics.tech/llms-full.txt");
    for (const [q] of faq) expect(llmsFullTxt).toContain(q);
    for (const l of leaders) expect(llmsFullTxt).toContain(l.name);
    for (const q of quickFixes)
      for (const [name, , price] of q.items) {
        expect(llmsFullTxt).toContain(`${name} (`);
        expect(llmsFullTxt).toContain(price);
      }
    expect(llmsFullTxt).not.toMatch(/<[a-z]+[ >]/);
  });

  it("lets AI crawlers in and keeps private areas out in robots.txt", () => {
    const robots = readFileSync("public/robots.txt", "utf8");
    for (const bot of ["GPTBot", "OAI-SearchBot", "ClaudeBot", "PerplexityBot", "Google-Extended", "Bingbot"]) expect(robots).toContain(`User-agent: ${bot}`);
    expect(robots).toContain("Disallow: /portal");
    expect(robots).toContain("Sitemap: https://businessforensics.tech/sitemap.xml");
  });

  it("publishes rich structured data on the homepage and /work", async () => {
    const graphOf = async (path: string) => {
      const doc = await page(path);
      return JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!)["@graph"] as Record<string, unknown>[];
    };
    const home = await graphOf("/");
    const types = home.flatMap((n) => [n["@type"]].flat());
    for (const t of ["ProfessionalService", "Person", "FAQPage", "Service", "WebPage"]) expect(types).toContain(t);
    expect(home.filter((n) => n["@type"] === "Person")).toHaveLength(4);
    const org = home.find((n) => n["@id"] === "https://businessforensics.tech/#organization") as { sameAs: string[]; hasMap: string };
    expect(org.hasMap).toBe("https://maps.google.com/?cid=9951649666115871135");
    expect(org.sameAs).toContain(org.hasMap);
    const quick = home.find((n) => n["@id"] === "https://businessforensics.tech/#quick-fixes") as { hasOfferCatalog: { itemListElement: { price: number }[] } };
    expect(quick.hasOfferCatalog.itemListElement.every((o) => o.price > 0)).toBe(true);
    const work = await graphOf("/work");
    const list = work.find((n) => n["@type"] === "ItemList") as { numberOfItems: number; itemListElement: unknown[] };
    expect(list.itemListElement).toHaveLength(list.numberOfItems);
  });
  it("serves one industry page per trade with answer, leaks, schema and the audit", async () => {
    const { industries } = await import("@/site/forensics/content");
    const index = await page("/industries");
    expect(index.querySelectorAll(".learnlist a")).toHaveLength(industries.length);
    for (const ind of industries) {
      const doc = await page("/industries/" + ind.slug);
      expect(doc.querySelector("h1")?.textContent).toBe(ind.question);
      expect(doc.querySelector(".learnanswer")?.textContent).toBe(ind.answer);
      expect(doc.querySelectorAll(".learngrid section").length).toBeGreaterThanOrEqual(ind.leaks.length);
      const graph = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!)["@graph"] as { "@type": string | string[] }[];
      const types = graph.flatMap((n) => [n["@type"]].flat());
      for (const type of ["Service", "FAQPage", "BreadcrumbList"]) expect(types).toContain(type);
      for (const a of doc.querySelectorAll('.learngrid a[href^="/learn/"]')) {
        expect((await import("@/site/forensics/content")).learnTerms.some((t) => "/learn/" + t.slug === a.getAttribute("href"))).toBe(true);
      }
    }
  });
});
