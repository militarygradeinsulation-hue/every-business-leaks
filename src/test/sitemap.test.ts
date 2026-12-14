import { QueryClient } from "@tanstack/react-query";
import { createRouter, createRootRoute, createRoute } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { routeTree } from "@/routeTree.gen";
import { sitemapStaticPaths, sitemapXML } from "@/lib/sitemap";

describe("Public sitemap", () => {
  it("includes the public home page, the podcast page and all three guides only", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(sitemapStaticPaths(router)).toEqual([
      "/",
      "/ad-spend-to-invoices",
      "/calculator",
      "/duplicate-data-entry-cost",
      "/fixes",
      "/fixes/bid-clock",
      "/fixes/call-catcher",
      "/fixes/change-order-catcher",
      "/fixes/double-entry-detector",
      "/fixes/handoff-guard",
      "/fixes/labor-leak",
      "/fixes/margin-shield",
      "/fixes/owner-offload",
      "/fixes/payment-watch",
      "/fixes/quote-guardian",
      "/fixes/revenue-trace",
      "/fixes/stack-cut",
      "/industries",
      "/industries/electrical",
      "/industries/fire-protection",
      "/industries/hvac",
      "/industries/mechanical",
      "/industries/plumbing",
      "/industries/roofing",
      "/leak-ledger",
      "/leak-watch",
      "/learn",
      "/learn/bid-response-time",
      "/learn/business-audit-cost",
      "/learn/business-forensics",
      "/learn/business-forensics-vs-consulting",
      "/learn/busy-but-not-profitable",
      "/learn/chaos-theory-forensics",
      "/learn/contractors-lose-money-on-profitable-jobs",
      "/learn/cost-of-inaction",
      "/learn/find-business-money-leaks",
      "/learn/find-unbilled-revenue",
      "/learn/hire-or-automate",
      "/learn/owner-bottleneck",
      "/learn/revenue-leakage",
      "/learn/subscription-tax",
      "/learn/system-disconnect",
      "/learn/unbilled-change-orders",
      "/margin-leak-audit",
      "/missed-call-audit",
      "/owner-score",
      "/podcast",
      "/sample-audit",
      "/security",
      "/work",
    ]);
  });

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