import { redHomeDocument } from "@/site/forensics/red-home.server";
import { existsSync } from "node:fs";
import { marketingDocument } from "@/site/forensics/pages.server";
import { QueryClient } from "@tanstack/react-query";
import { createRouter, createRootRoute, createRoute } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { routeTree } from "@/routeTree.gen";
import { sitemapStaticPaths, sitemapXML } from "@/lib/sitemap";

describe("Public sitemap", () => {
  it("includes all indexable marketing pages and excludes retired and private URLs", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(sitemapStaticPaths(router)).toEqual([
      "/",
      "/ad-spend-to-invoices",
      "/ai-setup-audit",
      "/calculator",
      "/combined-ai-audit",
      "/duplicate-data-entry-cost",
      "/enterprise-training",
      "/founder-training",
      "/industries",
      "/industries/electrical",
      "/industries/fire-protection",
      "/industries/hvac",
      "/industries/mechanical",
      "/industries/plumbing",
      "/industries/roofing",
      "/leak-ledger",
      "/learn",
      "/learn/ai-data-leak",
      "/learn/bid-response-time",
      "/learn/business-audit-cost",
      "/learn/business-data-leak",
      "/learn/business-forensics",
      "/learn/business-forensics-vs-consulting",
      "/learn/busy-but-not-profitable",
      "/learn/contractors-lose-money-on-profitable-jobs",
      "/learn/cost-of-inaction",
      "/learn/find-business-money-leaks",
      "/learn/find-unbilled-revenue",
      "/learn/hire-or-automate",
      "/learn/how-often-is-ai-wrong",
      "/learn/owner-bottleneck",
      "/learn/post-call-abyss",
      "/learn/revenue-blind-spot",
      "/learn/revenue-leakage",
      "/learn/subscription-tax",
      "/learn/system-disconnect",
      "/learn/unbilled-change-orders",
      "/learn/what-competitors-can-see",
      "/margin-leak-audit",
      "/missed-call-audit",
      "/owner-score",
      "/podcast",
      "/sample-audit",
      "/scans",
      "/security",
      "/strategic-advisory",
      "/who-is-joseph-toney",
      "/work",
    ]);
  });

  it("checks metadata and internal links on every indexable page and the audit request pages", async () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const paths = sitemapStaticPaths(router);
    const origin = "https://businessforensics.tech";
    const privatePaths = ["/audit-intake", ...["business","setup","combined"].map(type=>"/audit-payment?type="+type)];
    const docs = new Map<string,Document>();
    const titles = new Set<string>();
    for (const path of [...paths,...privatePaths]) {
      const response = marketingDocument(path);
      expect(response.status,path).toBe(200);
      const doc = new DOMParser().parseFromString(await response.text(),"text/html");
      docs.set(path,doc);
      if (paths.includes(path)) {
        expect(doc.querySelectorAll("h1"),path).toHaveLength(1);
        expect(doc.querySelector('link[rel="canonical"]')?.getAttribute("href"),path).toBe(origin+path);
        expect(doc.querySelector('meta[name="description"]')?.getAttribute("content"),path).toBeTruthy();
        expect(doc.querySelector('meta[property="og:url"]')?.getAttribute("content"),path).toBe(origin+path);
        expect(doc.title,path).toBeTruthy();
        expect(titles.has(doc.title),path+" duplicate title").toBe(false);
        titles.add(doc.title);
        expect(JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!)["@graph"],path).toBeTruthy();
      } else {
        expect(response.headers.get("X-Robots-Tag"),path).toContain("noindex");
        expect(doc.querySelector('meta[name="robots"]')?.getAttribute("content"),path).toContain("noindex");
      }
    }
    const redHome = new DOMParser().parseFromString(await (await redHomeDocument(new Request(origin + "/"))).text(), "text/html");
    for (const [path,doc] of docs) for (const anchor of doc.querySelectorAll("a[href]")) {
      const href = anchor.getAttribute("href")!;
      const url = new URL(href,origin+path);
      if (url.origin!==origin) continue;
      const key = url.pathname+url.search;
      const target = docs.get(key) ?? docs.get(url.pathname);
      const label = path+" → "+href;
      if (target) {
        if (url.hash) {
          const id = decodeURIComponent(url.hash.slice(1));
          expect(target.getElementById(id) ?? (url.pathname === "/" && !url.search ? redHome.getElementById(id) : null),label).toBeTruthy();
        }
      } else {
        expect(url.pathname==="/portal" || url.pathname.startsWith("/mindprint/") || existsSync("public"+decodeURIComponent(url.pathname)),label).toBe(true);
      }
    }
  }, 15000);

  it("uses the public domain and omits invented modification dates", () => {
    const xml = sitemapXML("https://businessforensics.tech", [{ path: "/" }]);
    expect(xml).toContain("<loc>https://businessforensics.tech/</loc>");
    expect(xml).not.toContain("<lastmod>");
  });

  it("does not include pages inside an excluded private section", () => {
    const root = createRootRoute({ staticData: { sitemap: false } });
    const home = createRoute({ getParentRoute: () => root, path: "/", staticData: { sitemap: true } });
    const privateSection = createRoute({ getParentRoute: () => root, path: "private", staticData: { sitemap: "exclude-subtree" } });
    const child = createRoute({ getParentRoute: () => privateSection, path: "report", staticData: { sitemap: true } });
    const router = createRouter({ routeTree: root.addChildren([home, privateSection.addChildren([child])]) });
    expect(sitemapStaticPaths(router)).toEqual(["/"]);
  });
});