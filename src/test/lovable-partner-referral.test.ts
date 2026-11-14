import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import body from "@/site/body.html?raw";
import builds from "@/site/build-catalog.json";
import simulator from "@/site/jt-v4-simulator.html?raw";
import chrome from "@/site/jt-v4-chrome.html?raw";
import { enhancePortfolioPage } from "@/site/portfolio-enhancements";

const profile = "https://lovable.dev/@theonlyarchitect";
const rendered = enhancePortfolioPage(body, builds, simulator, chrome);
const doc = new DOMParser().parseFromString(rendered, "text/html");
const section = doc.querySelector<HTMLElement>("main > aside.lovable-partner-spotlight");

describe("Unified Lovable Expert banner", () => {
  it("replaces the previous Lovable graphics at the top while keeping the website intact", () => {
    expect(section).not.toBeNull();
    expect(doc.querySelector("main")?.firstElementChild).toBe(section);
    expect(section?.querySelector(".lovable-partner-badge")).toBeNull();
    expect(section?.querySelector(".lovable-partner-announcement")).toBeNull();
    expect(doc.querySelector("#top h1")?.textContent).toContain("business");
    expect(doc.querySelector("#gl")).not.toBeNull();
    expect(doc.querySelector("#pricing")).not.toBeNull();
    expect(doc.querySelector("#golden-archive-flow")).not.toBeNull();
    expect(doc.querySelector("#mindprint-examples-mount")).not.toBeNull();
    expect(doc.querySelector("#systems-motion-carousel")).not.toBeNull();
  });

  it("links the desktop banner and mobile equivalent to the exact Lovable profile", () => {
    const links = [...section!.querySelectorAll<HTMLAnchorElement>("a")];
    expect(links).toHaveLength(2);
    for (const link of links) {
      expect(link.getAttribute("href")).toBe(profile);
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.rel).toContain("noopener");
    }
    const images = [...section!.querySelectorAll<HTMLImageElement>("img")];
    expect(images.map(img => img.getAttribute("src"))).toEqual([
      "/partner/lovable-expert-aetheris-banner.svg",
      "/partner/lovable-profile-qr.svg",
    ]);
    expect(images.every(img => (img.getAttribute("alt") ?? "").length > 10)).toBe(true);
    expect(section!.textContent).toContain("Hire Aetheris Technology");
    expect(section!.textContent).not.toContain("10 bonus credits");
  });

  it("uses the one-banner composition and real destination QR asset", () => {
    const banner = readFileSync(resolve(process.cwd(), "public/partner/lovable-expert-aetheris-banner.svg"), "utf8");
    const qr = readFileSync(resolve(process.cwd(), "public/partner/lovable-profile-qr.svg"), "utf8");
    expect(banner).toContain("Lovable Expert Partner 2026");
    expect(banner).toContain("Hire Aetheris Technology");
    expect(banner).toContain(profile);
    expect(qr).toContain(profile);
    expect(qr).toContain("shape-rendering=\"crispEdges\"");
  });

  it("has a mobile layout rather than squeezing the full horizontal banner", () => {
    const css = readFileSync(resolve(process.cwd(), "src/site/portfolio.css"), "utf8");
    expect(css).toContain(".lovable-partner-banner");
    expect(css).toContain(".lovable-partner-mobile");
    expect(css).toContain("@media(max-width:600px)");
  });
});
