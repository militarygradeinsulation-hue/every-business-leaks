import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import body from "@/site/body.html?raw";
import builds from "@/site/build-catalog.json";
import simulator from "@/site/jt-v4-simulator.html?raw";
import chrome from "@/site/jt-v4-chrome.html?raw";
import { enhancePortfolioPage } from "@/site/portfolio-enhancements";

const profileUrl = "https://lovable.dev/@theonlyarchitect";
const jobsUrl = "https://refer.micro1.ai/referral/jobs?referralCode=7e404a9f-90ff-4cfc-b0aa-331b6ecb28df&utm_source=referral&utm_medium=share&utm_campaign=job_referral";
const inviteUrl = "https://lovable.dev/invite/99N64JU";
const rendered = enhancePortfolioPage(body, builds, simulator, chrome);
const doc = new DOMParser().parseFromString(rendered, "text/html");
const banner = doc.querySelector<HTMLElement>("main > .lovable-partner-spotlight");
const bottom = doc.querySelector<HTMLElement>("main > .aetheris-referrals");

describe("Compact Aetheris / Lovable partner banner", () => {
  it("places exactly one compact graphic before the existing hero", () => {
    expect(banner).not.toBeNull();
    expect(doc.querySelector("main")?.firstElementChild).toBe(banner);
    expect(banner?.querySelectorAll("a")).toHaveLength(1);
    expect(banner?.querySelector<HTMLAnchorElement>(".lovable-partner-banner")?.getAttribute("href")).toBe(profileUrl);
    const img = banner?.querySelector<HTMLImageElement>("img");
    expect(img?.getAttribute("src")).toBe("/partner/lovable-expert-systems-banner.svg");
    expect(img?.getAttribute("width")).toBe("1536");
    expect(img?.getAttribute("height")).toBe("384");
    expect(img?.getAttribute("alt")).toContain("fix or build your systems");
    expect(banner?.querySelector(".lovable-partner-mobile")).toBeNull();
  });

  it("uses the requested new design and smaller responsive dimensions", () => {
    const art = readFileSync(resolve(process.cwd(), "public/partner/lovable-expert-systems-banner.svg"), "utf8");
    expect(art).toContain("Hire Aetheris Technology");
    expect(art).toContain("We can");
    expect(art).toContain("build");
    expect(art).toContain("your systems.");
    expect(art).toContain("BUSINESS FORENSICS");
    const css = readFileSync(resolve(process.cwd(), "src/site/portfolio.css"), "utf8");
    expect(css).toContain(".lovable-partner-banner{display:block;width:100%;max-width:1020px");
    expect(css).toContain("@media(max-width:600px)");
    expect(css).toContain(".lovable-partner-banner img{width:100%;height:auto;aspect-ratio:4/1");
  });
});

describe("Two helpful referral CTAs near the footer", () => {
  it("places the optional referral cards after the main contact section", () => {
    expect(bottom).not.toBeNull();
    expect(bottom?.previousElementSibling?.id).toBe("book");
    expect(bottom?.nextElementSibling).toBeNull();
    const cards = [...bottom!.querySelectorAll<HTMLElement>(".aetheris-referrals-card")];
    expect(cards).toHaveLength(2);
    expect(cards.map(c => c.querySelector("h3")?.textContent)).toEqual([
      "Need a job?", "Want to build something yourself?",
    ]);
  });

  it("uses the exact supplied referral links without changing query parameters", () => {
    const links = [...bottom!.querySelectorAll<HTMLAnchorElement>(".aetheris-referrals-card a")];
    expect(links.map(link => link.getAttribute("href"))).toEqual([jobsUrl, inviteUrl]);
    expect(links.map(link => link.textContent?.trim())).toEqual(["Find a job ↗", "Start for free ↗"]);
    for (const link of links) {
      expect(link.target).toBe("_blank");
      expect(link.rel).toContain("sponsored");
      expect(link.rel).toContain("noopener");
      expect(link.rel).toContain("noreferrer");
    }
    expect(bottom?.textContent).toContain("Referral links");
    expect(bottom?.textContent).toContain("credits");
  });

  it("preserves the existing conversion funnel and visual effects", () => {
    for (const id of ["top", "questions", "deliverables", "pricing", "reports", "book", "gl"]) {
      expect(doc.getElementById(id), id).not.toBeNull();
    }
    expect(doc.querySelector(".service-choice-grid")).not.toBeNull();
    expect(doc.querySelector("#golden-archive-flow")).not.toBeNull();
    expect(doc.querySelector("#pricing-tiles-mount")).not.toBeNull();
    expect(doc.querySelector("#systems-motion-carousel")).toBeNull();
    expect(doc.querySelector("footer")).not.toBeNull();
  });
});
