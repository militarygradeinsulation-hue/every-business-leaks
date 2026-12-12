import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import original from "@/site/body.html?raw";
import simulator from "@/site/jt-v4-simulator.html?raw";
import chrome from "@/site/jt-v4-chrome.html?raw";
import builds from "@/site/build-catalog.json";
import effects from "@/site/jt-v4-effects.js.txt?raw";
import { enhancePortfolioPage } from "@/site/portfolio-enhancements";

const rootPath = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const html = enhancePortfolioPage(original, builds, simulator, chrome);

afterEach(() => {
  const controller = (window as Window & { __aetherisV4?: { stop?: () => void } }).__aetherisV4;
  controller?.stop?.();
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Original Aetheris 3D background and scroll parallax", () => {
  it("does not crash when the old work gallery is removed but the simulator remains", () => {
    expect(html).not.toContain('id="mindprint-examples-mount"');
    expect(html).not.toContain('id="strip"');
    expect(html).toContain('id="gl"');
    expect(html).toContain('id="hudBar"');
    expect(html).toContain('id="simC"');

    const observed: { disconnect: ReturnType<typeof vi.fn> }[] = [];
    class FakeObserver {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
      constructor() { observed.push(this); }
    }
    vi.stubGlobal("IntersectionObserver", FakeObserver);
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    vi.stubGlobal("requestAnimationFrame", vi.fn(() => 1));
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    vi.stubGlobal("THREE", undefined);
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

    document.body.innerHTML = html;
    document.body.classList.add("no-js");

    // The old version threw on strip.addEventListener before starting WebGL/scroll.
    expect(() => new Function(effects)()).not.toThrow();
    expect(document.body.classList.contains("no-js")).toBe(false);
    expect(document.body.classList.contains("fx")).toBe(true);
    expect(document.body.classList.contains("aetheris-bg-fallback")).toBe(true);
    const w = window as Window & { __aetherisV4?: { stop?: () => void } };
    expect(typeof w.__aetherisV4?.stop).toBe("function");
    expect(observed.length).toBeGreaterThanOrEqual(2);

    // Navigating away and back must not create stale canvas loops and handlers.
    const first = w.__aetherisV4;
    expect(() => new Function(effects)()).not.toThrow();
    expect(w.__aetherisV4).not.toBe(first);
    w.__aetherisV4?.stop?.();
    expect(observed.some(observer => observer.disconnect.mock.calls.length > 0)).toBe(true);
    expect(document.body.classList.contains("fx")).toBe(false);
  });

  it("loads Three.js from this site rather than depending on a third-party CDN", () => {
    const route = rootPath("src/routes/archive.tsx");
    const vendor = rootPath("public/vendor/three-r128.min.js");
    const license = rootPath("public/vendor/three-LICENSE.txt");
    expect(route).toContain('"/vendor/three-r128.min.js"');
    expect(route).toContain("ensureBackgroundRuntime()");
    expect(route).toContain("__aetherisV4?.stop?.()");
    expect(route).not.toContain("cdnjs.cloudflare.com");
    expect(route).not.toContain("let ran = false");
    expect(vendor.length).toBeGreaterThan(500_000);
    expect(vendor).toContain("@license");
    expect(license).toContain("MIT");
  });

  it("keeps WebGL particles and provides a moving ambient fallback", () => {
    const css = rootPath("src/site/jt-v4-effects.css");
    expect(effects).toContain("new THREE.WebGLRenderer");
    expect(effects).toContain("scroll parallax elements");
    expect(effects).toContain("Portfolio WebGL disabled after render error");
    expect(effects).toContain("if (strip) {");
    expect(html).toContain('class="aetheris-atmosphere"');
    expect(css).toContain("@keyframes aetheris-atmosphere-drift");
    expect(css).toContain("body.aetheris-bg-fallback .aetheris-atmosphere");
    expect(css).toContain("prefers-reduced-motion:reduce");
  });
});
