import { act, fireEvent, render, screen, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import CurvedLensCarousel from "@/components/ui/3d-curved-carousel";
import { CoverFlowCarousel } from "@/components/ui/3-d-coverflow-carousel";
import { reportSlides } from "@/site/portfolio-carousel-data";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) =>
    window.setTimeout(() => callback(performance.now()), 16),
  );
  vi.stubGlobal("cancelAnimationFrame", (handle: number) => window.clearTimeout(handle));
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("Visible Golden Report 3D motion", () => {
  it("continues rotating when hovered or focused, instead of freezing", async () => {
    const items = reportSlides("archive");
    const { container } = render(
      <CoverFlowCarousel items={items} sectionLabel="GOLDEN REPORTS" autoplayDelay={500} />,
    );
    const region = screen.getByRole("region", { name: "GOLDEN REPORTS" });
    const cover = () => container.querySelector<HTMLImageElement>(".golden-active-book img")?.getAttribute("src");
    expect(cover()).toBe(items[0]?.img);
    fireEvent.mouseEnter(region);
    fireEvent.focus(region);
    await act(async () => { vi.advanceTimersByTime(550); });
    expect(cover()).toBe(items[1]?.img);
    await act(async () => { vi.advanceTimersByTime(550); });
    expect(cover()).toBe(items[2]?.img);
  });

  it("lets a visitor manually change books and briefly holds the selected book", async () => {
    const items = reportSlides("archive");
    const { container } = render(<CoverFlowCarousel items={items} sectionLabel="GOLDEN REPORTS" autoplayDelay={500} />);
    const cover = () => container.querySelector<HTMLImageElement>(".golden-active-book img")?.getAttribute("src");
    fireEvent.click(screen.getByRole("button", { name: "Next Golden Report" }));
    expect(cover()).toBe(items[1]?.img);
    await act(async () => { vi.advanceTimersByTime(1000); });
    expect(cover()).toBe(items[1]?.img);
    await act(async () => { vi.advanceTimersByTime(1800); });
    expect(cover()).not.toBe(items[1]?.img);
  });
});

describe("Curved Systems in Motion autoplay", () => {
  it("changes real build slides on a regular timer even with a resting pointer", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const onChange = vi.fn();
    const fakeSlides = [
      { title: "First Build", image: "https://example.test/a.jpg", href: "https://example.test/a" },
      { title: "Second Build", image: "https://example.test/b.jpg", href: "https://example.test/b" },
      { title: "Third Build", image: "https://example.test/c.jpg", href: "https://example.test/c" },
    ];
    const { container } = render(
      <CurvedLensCarousel slides={fakeSlides} onChange={onChange} label="SYSTEMS IN MOTION" />,
    );
    expect(container.querySelector(".clc-fallback-stage")).not.toBeNull();
    const region = screen.getByRole("region", { name: "SYSTEMS IN MOTION" });
    fireEvent.mouseEnter(region);
    await act(async () => { vi.advanceTimersByTime(3500); });
    expect(onChange).toHaveBeenCalledWith(1);
    await act(async () => { vi.advanceTimersByTime(3500); });
    expect(onChange).toHaveBeenCalledWith(2);
  });
});

describe("Visitor-controlled carousel motion", () => {
  it("can pause and resume the Golden Report coverflow", () => {
    render(<CoverFlowCarousel items={reportSlides("archive")} sectionLabel="GOLDEN REPORTS" />);
    const pause = screen.getByRole("button", { name: "Pause motion" });
    fireEvent.click(pause);
    expect(screen.getByRole("button", { name: "Play book animation" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Play book animation" }));
    expect(screen.getByRole("button", { name: "Pause motion" })).toBeTruthy();
  });

  it("offers a 3D motion toggle for the Systems in Motion builds", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const slides = [
      { title: "First", image: "https://example.test/a.jpg", href: "https://example.test/a" },
      { title: "Second", image: "https://example.test/b.jpg", href: "https://example.test/b" },
    ];
    render(<CurvedLensCarousel slides={slides} />);
    fireEvent.click(screen.getByRole("button", { name: "Pause motion" }));
    expect(screen.getByRole("button", { name: "Play 3D motion" })).toBeTruthy();
  });
});

describe("Carousel portal mounts survive parent rerenders", () => {
  it("uses a memoized static HTML host instead of replacing the carousel mount points", () => {
    const routeCode = readFileSync(resolve(process.cwd(), "src/routes/archive.tsx"), "utf8");
    expect(routeCode).toContain("const PortfolioHtml = memo(");
    expect(routeCode).toContain("<PortfolioHtml />");
    expect(routeCode).toContain("createPortal(");
    expect(routeCode).not.toContain("testimonials={MINDPRINT_PORTFOLIO_EXAMPLES}");
    expect(routeCode).not.toContain("mounts.people");
    expect(routeCode).not.toContain("featuredReports");
    expect(routeCode).toContain("autoplayDelay={3600}");
    expect(routeCode).toContain("mounts.archive");
    expect(routeCode).toContain("mounts.pricing");
  });
});
