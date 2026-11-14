import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import body from "@/site/body.html?raw";
import builds from "@/site/build-catalog.json";
import simulator from "@/site/jt-v4-simulator.html?raw";
import chrome from "@/site/jt-v4-chrome.html?raw";
import { enhancePortfolioPage } from "@/site/portfolio-enhancements";

const url = "https://lovable.dev/?partner_ref=499V5382";
const rendered = enhancePortfolioPage(body, builds, simulator, chrome);
const doc = new DOMParser().parseFromString(rendered, "text/html");
const section = doc.querySelector<HTMLElement>("main > aside.lovable-partner-spotlight");

function gitSha(bytes: Buffer): string {
  return createHash("sha1").update("blob " + bytes.length + "\0").update(bytes).digest("hex");
}

describe("Lovable 2026 partner announcement", () => {
  it("appears at the top without replacing the existing animated hero", () => {
    expect(section).not.toBeNull();
    expect(doc.querySelector("main")?.firstElementChild).toBe(section);
    expect(doc.querySelector("#top h1")?.textContent).toContain("business");
    expect(doc.querySelector("#gl")).not.toBeNull();
    expect(doc.querySelector("#pricing")).not.toBeNull();
    expect(doc.querySelector("#golden-archive-flow")).not.toBeNull();
    expect(doc.querySelector("#mindprint-examples-mount")).not.toBeNull();
    expect(doc.querySelector("#systems-motion-carousel")).not.toBeNull();
  });

  it("displays the supplied badge and announcement art plus the scannable referral code", () => {
    const images = [...section!.querySelectorAll<HTMLImageElement>("img")];
    expect(images.map(img => img.getAttribute("src"))).toEqual([
      "/partner/lovable-certified-partner.webp",
      "/partner/lovable-aetheris-announcement.webp",
      "/partner/lovable-referral-qr.svg",
    ]);
    expect(images.every(img => (img.getAttribute("alt") ?? "").length > 10)).toBe(true);
  });

  it("uses the exact partner URL for every clickable image and offer", () => {
    const links = [...section!.querySelectorAll<HTMLAnchorElement>("a")];
    expect(links).toHaveLength(4);
    for (const link of links) {
      expect(link.getAttribute("href")).toBe(url);
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.rel).toContain("sponsored");
      expect(link.rel).toContain("noopener");
    }
    expect(section?.textContent).toContain("10 bonus credits");
    expect(section?.textContent).toContain("eligible new users");
    expect(section?.textContent).toContain("benefits may vary");
  });

  it("includes all three local, original-source visual assets", () => {
    const expected: Record<string, string> = {
      "lovable-certified-partner.webp": "6ec8a7a6abbaeb324093b907922a79d89edef29f",
      "lovable-aetheris-announcement.webp": "eed48921aab22564d403b2bfdf309aa3a490795f",
      "lovable-referral-qr.svg": "2ce441bc485956f691d0142969e64d411ddd481e",
    };
    for (const [name, sha] of Object.entries(expected)) {
      const file = readFileSync(resolve(process.cwd(), "public/partner", name));
      expect(gitSha(file)).toBe(sha);
    }
  });

  it("preserves the existing layout and does not animate or recolor partner badges", () => {
    const css = readFileSync(resolve(process.cwd(), "src/site/portfolio.css"), "utf8");
    expect(css).toContain(".lovable-partner-spotlight");
    expect(css).toContain("@media(max-width:600px)");
    expect(css).not.toContain(".lovable-partner-badge img:hover{transform");
    expect(css).not.toContain(".lovable-partner-announcement img:hover{transform");
  });
});
