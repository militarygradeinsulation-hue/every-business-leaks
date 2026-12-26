import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { marketingDocument } from "@/site/forensics/pages.server";
import { subjects } from "@/site/forensics/inquiry";
import { findings, fmt } from "@/site/forensics/investigation";
import { sharedBuilds } from "@/site/forensics/shared-builds";
import { builds, guides, leaders, ownerQuestions, quickFixes, trust } from "@/site/forensics/content";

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
      expect(doc.querySelector('a[href="/margin-leak-audit"]')).toBeTruthy();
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

  it("publishes the research capture with accurate, separately labelled observations", async () => {
    const home = await page("/");
    const proof = home.querySelector("#research-proof")!;
    expect(proof).toBeTruthy();
    const tables = proof.querySelectorAll("table");
    expect(tables).toHaveLength(4);
    expect([...tables[0].querySelectorAll("tbody td strong")].map(n => n.textContent)).toEqual(["1,250","1,210","1,200","1,163","1,160","1,158","1,157","1,097"]);
    expect([...tables[1].querySelectorAll("tbody td strong")].map(n => n.textContent)).toEqual(["14,045","6,290","1,983"]);
    expect([...tables[3].querySelectorAll("tbody td strong")].map(n => n.textContent)).toEqual(["10","5","3","2","2","2"]);
    expect(tables[2].querySelectorAll("tbody tr")).toHaveLength(6);
    expect([...tables[2].querySelectorAll("tbody td")].map(n => n.textContent)).toEqual([
      "76.9%","67.3%","61.5%","59.6%","59.6%","59.6%","59.6%",
      "88.9%","100.0%","66.7%","77.8%","66.7%","77.8%","66.7%",
      "100.0%","100.0%","100.0%","100.0%","100.0%","100.0%","100.0%",
      "88.9%","88.9%","77.8%","55.6%","55.6%","55.6%","55.6%",
      "100.0%","100.0%","100.0%","100.0%","100.0%","100.0%","100.0%",
      "100.0%","97.2%","97.2%","97.2%","97.2%","97.2%","97.2%",
    ]);
    for (const name of ["persistent-patterns","industry-pattern-heatmap","pattern-spread-evidence"]) {
      expect(proof.querySelector('img[src="/forensics/' + name + '.webp"]')).toBeTruthy();
      expect(existsSync("public/forensics/" + name + ".webp")).toBe(true);
    }
    expect(tables[0].querySelector("thead")?.textContent).toContain("Reports");
    expect(tables[1].querySelector("thead")?.textContent).toContain("Evidence grades");
    expect(tables[3].querySelector("thead")?.textContent).toContain("Companies");
    expect(proof.textContent).toContain("Industry sample sizes are not shown");
    expect(proof.textContent).toContain("not client testimonials, verified losses or results from paid audits");
    expect(proof.textContent).toContain("does not establish the total sample size");
    expect(proof.querySelector('img[src="/forensics/research-proof-snapshot.webp"]')).toBeTruthy();
    expect(existsSync("public/forensics/research-proof-snapshot.webp")).toBe(true);
    expect(home.querySelector('.hero a[href="#research-proof"]')).toBeTruthy();
    expect(home.querySelector('footer a[href="/#research-proof"]')).toBeTruthy();
    expect(proof.querySelector('a[href="/margin-leak-audit"]')).toBeTruthy();
    const schema = JSON.parse(home.querySelector('script[type="application/ld+json"]')?.textContent || "{}");
    expect(schema["@graph"]).toContainEqual(expect.objectContaining({ "@id": origin + "/#research-proof", "@type": "CreativeWork" }));
  });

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
    expect(home.querySelector(".hero h1")?.textContent).toContain("a data leak.");
    expect(home.querySelectorAll("#exposure .exposure-grid li")).toHaveLength(6);
    expect(home.querySelectorAll("#ai-leaks .exposure-grid li")).toHaveLength(3);
    for (const fact of home.querySelectorAll("#ai-leaks .aifacts > div")) expect(fact.querySelector('a[href^="https://"]')).toBeTruthy();
    expect(home.querySelector("#ai-leaks [data-out=standard]")?.textContent).toBe("14,500");
    expect(home.querySelector("#ai-leaks [data-out=reasoning]")?.textContent).toBe("6,000");
    expect(home.querySelector('#ai-leaks a[href="/ai-setup-audit"]')).toBeTruthy();
    for (const part of [".hero", "#exposure"]) {
      expect(home.querySelector(part)?.textContent).toContain("$676,000");
      expect(home.querySelector(part)?.textContent).toMatch(/estimate/i);
      expect(home.querySelector(part)?.textContent).toContain("854");
    }
    for (const card of home.querySelectorAll(".exposure-id span")) expect(card.textContent).toMatch(/^Example/);
    expect(home.querySelectorAll(".choices a")).toHaveLength(3);
    for (const tile of home.querySelectorAll(".choices a")) {
      expect(home.querySelector(tile.getAttribute("href")!)?.matches(".case-pane")).toBe(true);
    }
    expect(home.querySelectorAll(".case-pane")).toHaveLength(6);
    expect(home.querySelector("#practice")?.textContent).toContain("fictional");
    expect(home.querySelectorAll("#sample-sheet li")).toHaveLength(6);
    expect(home.querySelector('#reports a[href="/sample-audit"]')).toBeTruthy();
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

  it("retires the old offers and retains the owner score", async () => {
    expect(marketingDocument("/fixes").headers.get("Location")).toBe("/margin-leak-audit");
    expect(marketingDocument("/fixes/bid-clock").status).toBe(301);
    expect(marketingDocument("/leak-watch").headers.get("Location")).toBe("/margin-leak-audit");
    const score = await page("/owner-score");
    expect(score.querySelectorAll("#owner-form .oq li")).toHaveLength(ownerQuestions.length);
    const fixes = JSON.parse(score.getElementById("owner-fixes")?.textContent || "{}");
    expect(Object.keys(fixes).sort()).toEqual(quickFixes.map(g=>g.slug).sort());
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
    const sequence = ["speed","exposure","ai-leaks","system","audit","money-leak-check","research-proof","process","founder","investigation","demo","reports","leadership","contact"];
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

  it("shows all three paid audit options, the four-node sequence and no training offers", async () => {
    const home = await page("/");
    expect(home.querySelector("#audit")?.textContent).toContain("$1,200");
    expect(home.querySelectorAll("#audit .audit-options > section")).toHaveLength(3);
    const combo = home.querySelector("#audit .audit-combined")!;
    expect(combo.textContent).toContain("$2,000 flat");
    expect(combo.textContent).toContain("Save $400");
    expect(combo.querySelector('a[href="/combined-ai-audit"]')).toBeTruthy();
    const legacy = (await page("/margin-leak-audit")).querySelector("#combined-audit")!;
    expect(legacy.querySelector('a[href="/combined-ai-audit"]')).toBeTruthy();
    const detail = (await page("/combined-ai-audit")).body;
    expect(detail.textContent).toContain("Two 90-minute sessions");
    expect(detail.textContent).toContain("Privacy and model-training settings");
    expect(detail.textContent).toContain("Business model and revenue flow");
    expect(detail.querySelector('a[href="/audit-payment?type=combined"]')).toBeTruthy();
    expect((await page("/audit-intake")).querySelector('select[name="auditType"]')?.textContent).toContain("Combined AI Audit");
    expect(home.querySelector("#money-leak-check")?.textContent).toMatch(/Found[\s\S]*Chosen[\s\S]*Delivered[\s\S]*Back/);
    expect(home.querySelector("#training")).toBeNull();
    expect(home.querySelectorAll('nav a[href*="training"], footer a[href*="training"], footer a[href*="advisory"], .hero a[href*="training"], main section:not(#contact) a[href*="training"]')).toHaveLength(0);
    expect(home.querySelector("#business-form select[name=topic]")?.textContent).not.toContain("Training");
    expect(home.querySelector("#speed")?.textContent).toMatch(/97% of 1,937 completed scans/);
    expect(home.querySelectorAll("#speed .scanbox li.on")).toHaveLength(5);
    const topics = async (path: string) => (await page(path)).querySelector("#business-form select[name=topic]")?.textContent;
    expect(await topics("/security")).not.toContain("Training");
    expect(await topics("/enterprise-training")).toContain("Enterprise AI Team Training");
    expect(home.querySelectorAll("#fixes, #leak-watch, #founding, #guarantee, #quick-fixes")).toHaveLength(0);
    expect(home.querySelector("#process")?.textContent).toContain("60 minutes");
    expect(home.querySelectorAll("#leadership .proofstrip li")).toHaveLength(trust.competence.length);
    for (const [slug,type] of [["margin-leak-audit","business"],["ai-setup-audit","setup"],["combined-ai-audit","combined"]]) {
      const doc = await page("/"+slug);
      expect(doc.querySelector('a[href="/audit-payment?type='+type+'"]')).toBeTruthy();
      expect(doc.body.textContent).toContain("90 minutes");
      expect(doc.querySelector('a[href^="https://cal.com/"]')).toBeNull();
    }
    for (const slug of ["founder-training","enterprise-training","strategic-advisory"]) {
      expect((await page("/"+slug)).querySelector("h1")).toBeTruthy();
    }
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
    expect([...form.querySelectorAll('select[name="topic"] option')].map(n=>n.textContent)).toEqual(subjects.filter((s) => !/Training|Advisory/.test(s)));
    for (const name of ["trade","revenue","problem","timeline"]) expect(form.querySelector('select[name="'+name+'"][required]')).toBeTruthy();
    expect(form.querySelector('textarea[name="tried"]')).toBeTruthy();
    for (const name of ["email","name","message"]) expect(form.querySelector('[name="'+name+'"][required]')).toBeTruthy();
    for(const a of home.querySelectorAll("a[data-topic]")){
      expect(subjects).toContain(a.getAttribute("data-topic"));
      expect(a.getAttribute("href")).toBe("#contact");
    }
    expect(home.querySelector('#contact a[href^="tel:"]')).toBeTruthy();
    expect(home.querySelector("#fixnudge")).toBeNull();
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
    for (const slug of ["margin-leak-audit", "ai-setup-audit", "combined-ai-audit", "sample-audit"]) {
      const doc = await page("/" + slug);
      expect(doc.querySelector("h1")).toBeTruthy();
      expect(doc.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://businessforensics.tech/" + slug);
    }
    const sample = await page("/sample-audit");
    expect(sample.querySelector("#sample-sheet")?.textContent).toContain("$2,690 for May");
  });
  it("serves llms.txt and llms-full.txt built from page content", async () => {
    const { llmsTxt, llmsFullTxt } = await import("@/site/forensics/llms.server");
    const { faq, leaders } = await import("@/site/forensics/content");
    expect(llmsTxt.startsWith("# Aetheris Technology")).toBe(true);
    expect(llmsTxt).toContain("https://businessforensics.tech/llms-full.txt");
    expect(llmsTxt).toContain("[Research evidence](https://businessforensics.tech/#research-proof)");
    expect(llmsTxt).toContain("not unique companies, client results or verified losses");
    for (const [q] of faq) expect(llmsFullTxt).toContain(q);
    for (const l of leaders) expect(llmsFullTxt).toContain(l.name);
    expect(llmsFullTxt).toContain("AI Setup Audit");
    expect(llmsTxt).toContain("[Combined AI Audit](https://businessforensics.tech/combined-ai-audit)");
    expect(llmsTxt).toContain("$2,000 flat");
    expect(llmsTxt).toContain("Not included:");
    expect(llmsFullTxt).not.toMatch(/Leak Watch|quick fixes|\$2,500|\$1,250/);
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
    const org = home.find((n) => n["@id"] === "https://businessforensics.tech/#org") as { sameAs: string[]; hasMap: string };
    expect(org.hasMap).toBe("https://maps.google.com/?cid=9951649666115871135");
    expect(org.sameAs).toContain(org.hasMap);
    expect(home.some(n=>n["@id"] === origin+"/ai-setup-audit#service")).toBe(true);
    const combo = home.find(n=>n["@id"] === origin+"/combined-ai-audit#service");
    expect(combo?.offers).toMatchObject({ price: 2000, priceCurrency: "USD" });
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
