import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fixFrom, marketingDocument } from "@/site/forensics/pages.server";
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

  it("links all guides, three sample PDFs and each calculator on the homepage", async () => {
    const home = await page("/");
    expect(home.querySelector("h1")?.textContent).toContain("Your margin still leaks.");
    expect(home.body.textContent).toContain("Chaos Theory Forensics");
    expect(home.body.textContent).not.toContain("Discuss my numbers");
    expect(home.querySelector("#motion")).toBeTruthy();
    expect(
      home.querySelectorAll('#reports a[href^="/golden-reports/"][href$=".pdf"]'),
    ).toHaveLength(3);
    for (const guide of guides) {
      const path = "/" + guide.slug;
      expect(home.querySelector('a[href="' + path + '"]')).toBeTruthy();
      const hash = "#" + guide.area.toLowerCase();
      expect(
        home.querySelector('a[data-area][href="' + hash + '"]'),
      ).toBeTruthy();
      expect(
        (await page(path)).querySelector('a[href="/' + hash + '"]'),
      ).toBeTruthy();
    }
    expect(marketingDocument("/portal").status).toBe(404);
  });

  it("groups quick fixes by the three problems and links the owner score", async () => {
    const home = await page("/");
    for (const group of quickFixes) {
      expect(home.querySelectorAll("#" + group.slug + " .fixcard")).toHaveLength(group.items.length);
    }
    expect(home.querySelector('.hero a[href="/owner-score"]')).toBeTruthy();
    const tiles = [...home.querySelectorAll(".choices a[data-area] > div")].map(
      (d) => d.childNodes[0]?.textContent?.trim(),
    );
    expect([...tiles].sort()).toEqual(quickFixes.map((g) => g.problem).sort());
    for (const group of quickFixes) {
      const section = home.querySelector("#" + group.slug);
      expect(section?.querySelectorAll(".fixtools i")).toHaveLength(group.tools.length);
      const cta = section?.querySelector(".fixhow a.btn");
      expect(cta?.textContent).toContain(group.cta[0]);
      if (group.cta[1].startsWith("/")) expect(cta?.getAttribute("href")).toBe(group.cta[1]);
      else expect(cta?.getAttribute("href")).toContain(encodeURIComponent("Quick fix: " + group.cta[1]));
    }
    const score = await page("/owner-score");
    expect(score.querySelectorAll("#owner-form .oq li")).toHaveLength(ownerQuestions.length);
    for (const [, area] of ownerQuestions) {
      expect(quickFixes.some((g) => g.slug === area)).toBe(true);
    }
    const fixes = JSON.parse(score.getElementById("owner-fixes")?.textContent || "{}");
    expect(Object.keys(fixes).sort()).toEqual(quickFixes.map((g) => g.slug).sort());
    expect(score.querySelector('script[src="/forensics/owner-score.js"]')).toBeTruthy();
  });

  it("puts contractor builds first on the homepage rail and /work", async () => {
    for (const path of ["/", "/work"]) {
      const doc = await page(path);
      const cards = [...doc.querySelectorAll(path === "/" ? ".workrail .workcard" : ".workgrid .workcard")];
      const pro = cards.filter((c) => c.classList.contains("pro")).length;
      expect(pro).toBeGreaterThan(10);
      expect(cards.slice(0, pro).every((c) => c.classList.contains("pro"))).toBe(true);
    }
    expect((await page("/work")).querySelector('.workfilters button[data-cat="contractors"]')).toBeTruthy();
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

  it("builds the page toward the audit: founder, demo, reports, then the offer", async () => {
    const home = await page("/");
    const order = [...home.querySelectorAll("section[id]")].map((s) => s.id);
    expect(order[0]).toBe("founder");
    expect(order.indexOf("demo")).toBeLessThan(order.indexOf("reports"));
    expect(order.indexOf("reports")).toBeLessThan(order.indexOf("audit"));
    expect(order.indexOf("audit")).toBeLessThan(order.indexOf("quick-fixes"));
    const audit = home.querySelector("#audit");
    expect(audit?.textContent).toContain("Margin Leak Audit");
    expect(audit?.querySelectorAll(".gtable tbody tr")).toHaveLength(2);
    expect(audit?.querySelector('a[href="/owner-score"]')).toBeTruthy();
    expect(home.querySelector('nav a[href="#audit"]')).toBeTruthy();
    const clues = home.querySelectorAll("#demo details.clue");
    expect(clues.length).toBe(6);
    const total = [...clues].reduce((a, c) => a + Number(c.getAttribute("data-impact")), 0);
    expect(Number(home.querySelector("#demo .demosum")?.getAttribute("data-total"))).toBe(total);
    expect(home.querySelector("#demo")?.textContent).toContain("Stay Dry Roofing");
    expect(home.body.textContent).not.toMatch(/fictional/i);
    expect(home.body.textContent).not.toMatch(/fake them|We are new|New in 2026/);
  });

  it("shows the proof strip in How it works, with no separate trust section", async () => {
    const home = await page("/");
    expect(home.querySelector(".trustline")?.textContent).toContain("No leak, no fee");
    expect(home.querySelector("#trust")).toBeNull();
    expect(home.querySelectorAll("#how .proofstrip li")).toHaveLength(trust.competence.length);
    expect(home.querySelectorAll("#how .rates details")).toHaveLength(home.querySelectorAll("#how .slice").length);
    expect(home.querySelectorAll("#quick-fixes #services li")).toHaveLength(4);
    const order = [...home.querySelectorAll("section[id]")].map((s) => s.id);
    expect(order.indexOf("how")).toBeLessThan(order.indexOf("method"));
  });

  it("states the guarantee with conditions and keeps the systems count consistent", async () => {
    const home = await page("/");
    expect(home.querySelectorAll("#guarantee .gtcard")).toHaveLength(guarantees.length);
    expect(home.querySelector("#guarantee .gtterms li")).toBeTruthy();
    expect(home.querySelector(".fixfine")?.textContent).toContain("covers every quick fix target");
    for (const group of quickFixes) {
      for (const [name, , , , target] of group.items) {
        expect(target, name).toMatch(/within \d+ (business )?(days|minutes|seconds|hours)|measured for 90 days/);
      }
    }
    expect(home.querySelectorAll("#quick-fixes .fixtarget")).toHaveLength(
      quickFixes.reduce((n, g) => n + g.items.length, 0),
    );
    expect(home.querySelector('nav a[href="#guarantee"]')).toBeTruthy();
    expect(home.querySelector('#guarantee a[href*="Free%20Leak%20Scan"]')).toBeTruthy();
    const archive = readFileSync("src/site/body.html", "utf8");
    const built = archive.match(/<b>(\d+\+)<\/b><span>AI and business systems built/)?.[1];
    expect(built).toBeTruthy();
    expect(trust.competence.some(([h]) => h.startsWith(built + " systems built"))).toBe(true);
  });

  it("shows Aetheris leadership with the founder story in the CEO card", async () => {
    const home = await page("/");
    const cards = home.querySelectorAll("#leadership .leader");
    expect(cards).toHaveLength(leaders.length);
    for (const card of cards) expect(card.querySelector("img")?.getAttribute("alt")).toBeTruthy();
    expect(home.querySelector("#about")).toBeNull();
    expect(home.querySelector('nav a[href="#leadership"]')).toBeTruthy();
    const joseph = cards[0];
    expect(joseph.textContent).toContain("Where did the work go?");
    expect(joseph.querySelector('a[href="/podcast"]')).toBeTruthy();
    expect(joseph.querySelector('a[href*="youtube.com"]')).toBeTruthy();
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
    const box = home.querySelector("#quick-fixes #before-you-hire");
    expect(box).toBeTruthy();
    expect(box?.querySelectorAll(".hirerow")).toHaveLength(hireCompare.rows.length + 1);
    expect(box?.textContent).toContain("$50 to $200 an hour");
    expect(box?.querySelector('a[href*="Custom%20contract%20work"]')).toBeTruthy();
  });

  it("shows live builds as proof at the top of quick fixes", async () => {
    const home = await page("/");
    const cards = home.querySelectorAll("#quick-fixes #work .workcard");
    expect(cards).toHaveLength(builds.length + sharedBuilds.length);
    expect(home.querySelector("#work .workrail")).toBeTruthy();
    expect(home.querySelectorAll("#work .railbtn")).toHaveLength(2);
    expect(home.querySelector('#work a[href="/work"]')).toBeTruthy();
    const work = await page("/work");
    const all = work.querySelectorAll("#work-all .workcard");
    expect(all).toHaveLength(builds.length + sharedBuilds.length);
    for (const card of all) expect(card.getAttribute("href")).toMatch(/^https:\/\//);
    expect(work.querySelectorAll("#work-all .workpager button")).toHaveLength(2);
    expect(work.querySelector("a.totop[href='#home']")).toBeTruthy();
    for (const [, , , , thumb] of sharedBuilds) expect(existsSync("public" + thumb)).toBe(true);
    for (const card of cards) {
      expect(card.getAttribute("href")).toMatch(/^https:\/\//);
      expect(card.querySelector("img")?.getAttribute("alt")).toBeTruthy();
    }
    for (const [, , , , thumb] of builds) expect(existsSync("public" + thumb)).toBe(true);
    const order = [...home.querySelectorAll("#quick-fixes > *")].map((e) => e.id);
    expect(order.indexOf("work")).toBeLessThan(order.indexOf("before-you-hire"));
  });

  it("lists quick fixes with a request link and a closable nudge on the homepage", async () => {
    const home = await page("/");
    expect(home.querySelector('nav a[href="#quick-fixes"]')).toBeTruthy();
    const cards = home.querySelectorAll("#quick-fixes .fixcard");
    expect(cards.length).toBe(
      quickFixes.reduce((n, group) => n + group.items.length, 0),
    );
    for (const card of cards) {
      expect(
        card.querySelector('a[href^="mailto:aetheris.technology@outlook.com?subject=Quick%20fix"]'),
      ).toBeTruthy();
    }
    for (const card of cards) {
      expect(card.querySelector(".fixprice")?.textContent).toMatch(/^\$\d/);
    }
    const nudge = home.querySelector("#fixnudge");
    expect(nudge?.hasAttribute("hidden")).toBe(true);
    expect(fixFrom).toBe("$495");
    expect(nudge?.textContent).toContain("From " + fixFrom);
    expect(nudge?.querySelector("button.fixclose")).toBeTruthy();
    expect(nudge?.querySelector('a[href="#quick-fixes"]')).toBeTruthy();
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
});
