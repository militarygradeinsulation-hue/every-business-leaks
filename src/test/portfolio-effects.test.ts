import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import rawBody from "@/site/body.html?raw";
import catalog from "@/site/build-catalog.json";
import simulator from "@/site/jt-v4-simulator.html?raw";
import chrome from "@/site/jt-v4-chrome.html?raw";
import effects from "@/site/jt-v4-effects.js.txt?raw";
import { enhancePortfolioPage } from "@/site/portfolio-enhancements";

const observers: { disconnect: ReturnType<typeof vi.fn> }[] = [];
let frames: Map<number, FrameRequestCallback>;
let nextFrame: number;
let stop: (() => void) | undefined;

beforeEach(() => {
  vi.useFakeTimers();
  observers.length = 0;
  frames = new Map(); nextFrame = 0;
  document.body.innerHTML = enhancePortfolioPage(rawBody, catalog, simulator, chrome);
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    frames.set(++nextFrame, callback); return nextFrame;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
  vi.stubGlobal("IntersectionObserver", class {
    disconnect = vi.fn();
    observe = vi.fn();
    unobserve = vi.fn();
    constructor() { observers.push(this); }
  });
  vi.stubGlobal("THREE", undefined);
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
});

afterEach(() => {
  stop?.(); stop = undefined;
  document.body.innerHTML = "";
  vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers();
});

function runFrames() {
  const pending = [...frames.values()]; frames.clear();
  pending.forEach(callback => callback(performance.now() + 16));
}

describe("Background animation startup on the actual enhanced homepage", () => {
  it("starts the loop and scroll HUD after the old Work strip was removed", () => {
    expect(document.getElementById("strip")).toBeNull();
    stop = new Function(effects)();
    expect(stop).toBeTypeOf("function");
    expect(document.body).toHaveClass("fx");
    runFrames();
    expect(document.getElementById("hudBar")?.style.transform).toBe("scaleX(0)");
    expect(document.querySelector("#hudRail i.on")).not.toBeNull();
    expect(frames.size).toBeGreaterThan(0);
  });

  it("attempts WebGL setup and keeps the HUD alive when the GPU is unavailable", () => {
    const renderer = vi.fn(function() { throw new Error("GPU unavailable"); });
    vi.stubGlobal("THREE", { WebGLRenderer: renderer });
    stop = new Function(effects)();
    expect(renderer).toHaveBeenCalledOnce();
    runFrames();
    expect(document.querySelector("#hudRail i.on")).not.toBeNull();
  });

  it("initializes the simulator, draws its reduced-motion view, and responds to sliders", () => {
    vi.spyOn(window, "matchMedia").mockImplementation(query => ({
      matches: query.includes("prefers-reduced-motion"), media: query,
    } as MediaQueryList));
    const draw = vi.fn();
    const ctx = new Proxy({}, { get: () => draw });
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(ctx as CanvasRenderingContext2D);
    stop = new Function(effects)();
    expect(draw).toHaveBeenCalled();
    const output = document.getElementById("simN")!;
    const original = output.textContent;
    const slider = document.getElementById("sLeads") as HTMLInputElement;
    slider.value = slider.max;
    slider.dispatchEvent(new Event("input"));
    expect(output.textContent).not.toBe(original);
    expect(document.body).not.toHaveClass("fx");
    expect(frames.size).toBe(0);
    window.dispatchEvent(new Event("scroll"));
    expect(document.querySelector("#hudRail i.on")).not.toBeNull();
  });

  it("cleans up and restarts on a fresh homepage mount", () => {
    stop = new Function(effects)(); runFrames();
    stop!();
    expect(frames.size).toBe(0);
    expect(observers.every(observer => observer.disconnect.mock.calls.length === 1)).toBe(true);
    expect(document.body).not.toHaveClass("fx");
    stop = new Function(effects)(); runFrames();
    expect(frames.size).toBeGreaterThan(0);
    expect(document.body).toHaveClass("fx");
  });
});
