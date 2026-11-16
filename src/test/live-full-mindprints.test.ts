import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { MINDPRINT_PORTFOLIO_EXAMPLES } from "@/site/mindprint-portfolio-data";

const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("Live full Mindprint readers", () => {
  it("connects four distinct owner-approved reports to full-size in-portfolio viewers", () => {
    expect(MINDPRINT_PORTFOLIO_EXAMPLES).toHaveLength(4);
    expect(new Set(MINDPRINT_PORTFOLIO_EXAMPLES.map(item => item.slug)).size).toBe(4);
    expect(new Set(MINDPRINT_PORTFOLIO_EXAMPLES.map(item => item.liveHref)).size).toBe(4);
    for (const person of MINDPRINT_PORTFOLIO_EXAMPLES) {
      expect(person.portfolioHref).toBe("/mindprint/" + person.slug);
      expect(person.href).toContain("/shared-intel/");
      expect(person.liveHref).toContain("https://mindsteal.lovable.app/shared-intel/");
      expect(person.liveHref.split("/shared-intel/")[1]).toBe(person.href.split("/shared-intel/")[1]);
    }
  });

  it("renders the real saved report route, not snippets or an /examples/ substitute", () => {
    const reader = source("src/routes/mindprint.$slug.tsx");
    expect(reader).toContain('createFileRoute("/mindprint/$slug")');
    expect(reader).toContain('<iframe');
    expect(reader).toContain('src={person.liveHref}');
    expect(reader).toContain('loading="eager"');
    expect(reader).toContain('Open the full original');
    expect(reader).toContain('open the complete report directly');
    expect(reader).not.toContain("/examples/");
    expect(reader).not.toContain("readSharedIntelReport");
    expect(reader).not.toContain("service_role");
  });

  it("preserves the standalone report reader without promoting example faces on the homepage", () => {
    const carousel = source("src/components/ui/animated-testimonials.tsx");
    const site = source("src/site/portfolio-enhancements.ts");
    const home = source("src/routes/index.tsx");
    expect(carousel).toContain("selected.portfolioHref ?? selected.href");
    expect(carousel).toContain("person.portfolioHref ?? person.href");
    expect(carousel).toContain("View full live Mindprint");
    expect(site).not.toContain("renderMindprintWork");
    expect(site).not.toContain("mindprint-examples-mount");
    expect(home).not.toContain("AnimatedTestimonials");
    expect(home).not.toContain("MINDPRINT_PORTFOLIO_EXAMPLES");
    expect(source("src/routes/mindprint.$slug.tsx")).toContain("src={person.liveHref}");
  });
});
