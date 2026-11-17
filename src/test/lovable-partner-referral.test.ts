import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import body from "@/site/body.html?raw";
import builds from "@/site/build-catalog.json";
import simulator from "@/site/jt-v4-simulator.html?raw";
import chrome from "@/site/jt-v4-chrome.html?raw";
import { enhancePortfolioPage } from "@/site/portfolio-enhancements";

const profile = "https://lovable.dev/@theonlyarchitect";
const jobs = "https://refer.micro1.ai/referral/jobs?referralCode=7e404a9f-90ff-4cfc-b0aa-331b6ecb28df&utm_source=referral&utm_medium=share&utm_campaign=job_referral";
const build = "https://lovable.dev/invite/99N64JU";
const rendered = enhancePortfolioPage(body, builds, simulator, chrome);
const doc = new DOMParser().parseFromString(rendered, "text/html");
const section = doc.querySelector<HTMLElement>("main > aside.lovable-partner-spotlight");
const bottom = doc.querySelector<HTMLElement>("main > aside.helpful-resources");

describe("Compact Lovable Expert banner and two helpful footer CTAs", () => {
  it("shows the new banner first while preserving the site and animations", () => {
    expect(section).not.toBeNull();
    expect(doc.querySelector("main")?.firstElementChild).toBe(section);
    expect(doc.querySelector("#top")).not.toBeNull();
    expect(doc.querySelector("#gl")).not.toBeNull();
    expect(doc.querySelector("#pricing")).not.toBeNull();
    expect(doc.querySelector("#deliverables")).not.toBeNull();
    expect(doc.querySelector("#golden-archive-flow")).not.toBeNull();
    expect(doc.querySelector("#simC")).not.toBeNull();
  });

  it("uses the exact user-provided image with an SVG fallback and stays small", () => {
    const banner = section!.querySelector<HTMLAnchorElement>(".lovable-partner-banner");
    expect(banner?.getAttribute("href")).toBe(profile);
    expect(banner?.target).toBe("_blank");
    expect(banner?.rel).toContain("noopener");
    const source = banner?.querySelector<HTMLSourceElement>("picture source");
    expect(source?.getAttribute("srcset")).toBe("/partner/aetheris-lovable-expert-2026.avif");
    expect(source?.getAttribute("type")).toBe("image/avif");
    const image = banner?.querySelector<HTMLImageElement>("img");
    expect(image?.getAttribute("src")).toBe("/partner/lovable-expert-aetheris-banner.svg");
    expect(image?.getAttribute("alt")).toContain("We can fix or build your systems");
    const imgFile = readFileSync(resolve(process.cwd(), "public/partner/aetheris-lovable-expert-2026.avif"));
    expect(imgFile.length).toBeGreaterThan(8000);
    expect(imgFile.subarray(4, 12).toString("ascii")).toBe("ftypavif");
    const css = readFileSync(resolve(process.cwd(), "src/site/portfolio.css"), "utf8");
    expect(css).toContain("max-width:1100px");
    expect(css).toContain(".lovable-partner-mobile-caption");
    expect(css).toContain("@media(max-width:600px)");
  });

  it("adds both referral links near the bottom, below the main booking section", () => {
    expect(bottom).not.toBeNull();
    expect(bottom?.previousElementSibling?.id).toBe("book");
    expect(bottom?.querySelectorAll(".helpful-resource")).toHaveLength(2);
    expect(bottom?.textContent).toContain("Need a job?");
    expect(bottom?.textContent).toContain("Use my link to find something perfect for you.");
    expect(bottom?.textContent).toContain("Want to build something yourself?");
    expect(bottom?.textContent).toContain("Start for free and get some credits with my link.");
    const links = [...bottom!.querySelectorAll<HTMLAnchorElement>(".helpful-resource a")];
    expect(links.map(a => a.getAttribute("href"))).toEqual([jobs, build]);
    expect(links.map(a => a.textContent?.trim())).toEqual([
      "Find your next job ↗", "Start building for free ↗",
    ]);
    for(const link of links){
      expect(link.target).toBe("_blank");
      expect(link.rel).toContain("sponsored");
      expect(link.rel).toContain("noopener");
      expect(link.rel).toContain("noreferrer");
    }
    expect(bottom?.textContent).toContain("subject to each provider's terms");
  });
});
