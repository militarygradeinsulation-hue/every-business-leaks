import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import rawBody from "@/site/body.html?raw";
import builds from "@/site/build-catalog.json";
import simulator from "@/site/jt-v4-simulator.html?raw";
import chrome from "@/site/jt-v4-chrome.html?raw";
import { enhancePortfolioPage } from "@/site/portfolio-enhancements";
import { initializeIntroController, INTRO_MAX_VISIBLE_MS } from "@/site/intro-controller";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const html = enhancePortfolioPage(rawBody, builds, simulator, chrome);
let dispose: (() => void) | undefined;
const css = readFileSync(resolve(process.cwd(), "src/site/site.css.txt"), "utf8");

beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = html;
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: false })));
  vi.stubGlobal("requestAnimationFrame", vi.fn(() => 1));
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
});

afterEach(() => {
  dispose?.();
  dispose = undefined;
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("Android intro escape and animation fallback", () => {
  it("provides a visible, keyboard accessible skip button inside the intro", () => {
    const intro = document.querySelector<HTMLElement>(".intro");
    const skip = intro?.querySelector<HTMLButtonElement>(".intro-skip");
    expect(intro).not.toBeNull();
    expect(intro?.getAttribute("aria-hidden")).toBeNull();
    expect(skip?.type).toBe("button");
    expect(skip?.textContent).toContain("Skip intro");
    expect(skip?.getAttribute("aria-label")).toContain("Skip introduction");
    expect(intro?.querySelector("#introN")?.textContent).toBe("000");
    expect(css).toContain("pointer-events:auto");
    expect(css).toContain("touch-action:manipulation");
  });

  it("immediately removes the intro on Skip without removing the site animation canvas", () => {
    dispose = initializeIntroController(document);
    document.querySelector<HTMLButtonElement>(".intro-skip")!.click();
    expect(document.querySelector(".intro")).toBeNull();
    expect(document.querySelector("#top")).not.toBeNull();
    expect(document.querySelector("#gl")).not.toBeNull();
    expect(document.querySelector("#golden-archive-flow")).not.toBeNull();
    expect(document.querySelector("#pricing-tiles-mount")).not.toBeNull();
  });

  it("ends after a normal introOut animation completes", () => {
    dispose = initializeIntroController(document);
    const intro = document.querySelector<HTMLElement>(".intro")!;
    const event = new Event("animationend", { bubbles: true });
    Object.defineProperty(event, "animationName", { value: "introOut" });
    intro.dispatchEvent(event);
    expect(document.querySelector(".intro")).toBeNull();
  });

  it("cannot remain stuck on an Android WebView when animationend never fires", () => {
    dispose = initializeIntroController(document);
    expect(document.querySelector(".intro")).not.toBeNull();
    vi.advanceTimersByTime(INTRO_MAX_VISIBLE_MS - 1);
    expect(document.querySelector(".intro")).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(document.querySelector(".intro")).toBeNull();
    expect(document.querySelector(".nav")).not.toBeNull();
  });

  it("dismisses immediately when reduced motion is requested", () => {
    vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: true })));
    dispose = initializeIntroController(document);
    expect(document.querySelector(".intro")).toBeNull();
  });

  it("supports Escape and keeps the CSS reveal while avoiding mobile clip-path dependency", () => {
    dispose = initializeIntroController(document);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(document.querySelector(".intro")).toBeNull();
    expect(css).toContain("animation:introOut");
    expect(css).toContain("@keyframes introOut{to{opacity:0;visibility:hidden;transform:translate3d(0,-103%,0)}}");
    expect(css).not.toContain("@keyframes introOut{to{clip-path:");
    expect(readFileSync(resolve(process.cwd(), "src/routes/archive.tsx"), "utf8")).toContain("initializeIntroController(document)");
  });
});
