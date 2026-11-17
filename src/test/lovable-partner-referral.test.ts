import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import rawBody from "@/site/body.html?raw";
import catalog from "@/site/build-catalog.json";
import simulator from "@/site/jt-v4-simulator.html?raw";
import chrome from "@/site/jt-v4-chrome.html?raw";
import { enhancePortfolioPage } from "@/site/portfolio-enhancements";

const profile = "https://lovable.dev/@theonlyarchitect";
const job = "https://refer.micro1.ai/referral/jobs?referralCode=7e404a9f-90ff-4cfc-b0aa-331b6ecb28df&utm_source=referral&utm_medium=share&utm_campaign=job_referral";
const invite = "https://lovable.dev/invite/99N64JU";
const rendered = enhancePortfolioPage(rawBody, catalog, simulator, chrome);
const page = new DOMParser().parseFromString(rendered, "text/html");
const css = readFileSync(resolve(process.cwd(), "src/site/portfolio.css"), "utf8");

describe("Compact original partner artwork", () => {
  it("uses the supplied compact banner at the top, with a fallback for older browsers", () => {
    const spotlight = page.querySelector<HTMLElement>("main > aside.lovable-partner-spotlight");
    expect(spotlight).not.toBeNull();
    expect(spotlight).toBe(page.querySelector("main")?.firstElementChild);
    const link = spotlight?.querySelector<HTMLAnchorElement>(".lovable-partner-banner");
    expect(link?.getAttribute("href")).toBe(profile);
    expect(link?.getAttribute("target")).toBe("_blank");
    expect(link?.getAttribute("rel")).toContain("noopener");
    const source = link?.querySelector<HTMLSourceElement>("picture source");
    expect(source?.getAttribute("srcset")).toBe("/partner/aetheris-banner-compact.avif");
    expect(source?.getAttribute("type")).toBe("image/avif");
    const fallback = link?.querySelector<HTMLImageElement>("picture img");
    expect(fallback?.getAttribute("src")).toBe("/partner/lovable-expert-aetheris-banner.svg");
    expect(fallback?.getAttribute("alt")).toContain("We can fix or build your systems.");
    expect(fallback?.getAttribute("height")).toBe("240");
    expect(spotlight?.querySelector(".lovable-partner-mobile")).toBeNull();
  });

  it("uses the actual supplied artwork as an optimized self-hosted asset", () => {
    const image = readFileSync(resolve(process.cwd(), "public/partner/aetheris-banner-compact.avif"));
    const signature = image.subarray(4, 12).toString("ascii");
    expect(signature).toBe("ftypavif");
    const sha = createHash("sha1").update("blob " + image.length + "\0").update(image).digest("hex");
    expect(sha).toBe("6b7a02ed7436db6da8ecc7a6aabb7ae260f2004b");
    expect(css).toContain("width:min(100%,960px)");
    expect(css).toContain("@media(max-width:600px)");
  });
});

describe("Two referral CTAs at the bottom of the website", () => {
  const referrals = page.querySelector<HTMLElement>("aside.footer-referrals");
  it("places the two links immediately above the real footer", () => {
    expect(referrals).not.toBeNull();
    expect(referrals?.nextElementSibling?.tagName).toBe("FOOTER");
    expect(page.querySelectorAll(".footer-referral-item")).toHaveLength(2);
    expect(referrals?.querySelector("#footer-referrals-title")?.textContent).toContain("Find work.");
  });

  it("uses the exact job and builder referral URLs, without replacements or shortened tracking parameters", () => {
    const links = [...referrals!.querySelectorAll<HTMLAnchorElement>(".footer-referral-link")];
    expect(links.map(a => a.getAttribute("href"))).toEqual([job, invite]);
    expect(links.map(a => a.textContent?.trim())).toEqual(["Find a job ↗", "Start building ↗"]);
    for (const link of links) {
      expect(link.target).toBe("_blank");
      expect(link.rel).toContain("sponsored");
      expect(link.rel).toContain("noopener");
      expect(link.rel).toContain("noreferrer");
    }
    expect(referrals?.textContent).toContain("Need a job?");
    expect(referrals?.textContent).toContain("Want to build something yourself?");
    expect(referrals?.textContent).toContain("get credits with my invite link");
    expect(referrals?.textContent).toContain("terms and eligibility");
  });

  it("retains the important website sections and keeps mobile CTAs tappable", () => {
    expect(page.querySelector("#gl")).not.toBeNull();
    expect(page.querySelector("#deliverables")).not.toBeNull();
    expect(page.querySelector("#pricing")).not.toBeNull();
    expect(page.querySelector("#golden-archive-flow")).not.toBeNull();
    expect(page.querySelector("#simC")).not.toBeNull();
    expect(page.querySelector("#book")).not.toBeNull();
    expect(page.querySelector("#build-gallery")).toBeNull();
    expect(css).toContain(".footer-referrals-grid");
    expect(css).toContain("@media(max-width:680px)");
    expect(css).toContain(".footer-referral-link{display:inline-flex");
  });
});
