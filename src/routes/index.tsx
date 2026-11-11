import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import css from "@/site/site.css.txt?raw";
import portfolioCss from "@/site/portfolio.css?raw";
import v4Css from "@/site/jt-v4-effects.css?raw";
import rawBody from "@/site/body.html?raw";
import v4Simulator from "@/site/jt-v4-simulator.html?raw";
import v4Chrome from "@/site/jt-v4-chrome.html?raw";
import buildCatalog from "@/site/build-catalog.json";
import { enhancePortfolioPage } from "@/site/portfolio-enhancements";
import v4Effects from "@/site/jt-v4-effects.js.txt?raw";
import reportViewer from "@/site/jt-report-viewer.js.txt?raw";

const TITLE = "Joseph Toney | Every business leaks.";
const DESC =
  "Joseph Toney finds where established businesses lose time, leads, and revenue, then builds the systems that stop it.";
const body = enhancePortfolioPage(rawBody, buildCatalog, v4Simulator, v4Chrome);

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..900&display=swap",
      },
    ],
  }),
  component: Index,
});

let ran = false;

function Index() {
  useEffect(() => {
    const menu = document.querySelector<HTMLDetailsElement>(".mobile-nav");
    if (!menu) return;
    const close = () => { menu.open = false; };
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest(".mobile-nav nav a")) close();
      else if (menu.open && event.target instanceof Node && !menu.contains(event.target)) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && menu.open) {
        close();
        menu.querySelector<HTMLElement>("summary")?.focus();
      }
    };
    const onHashChange = () => close();
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);

  useEffect(() => {
    if (ran) return;
    ran = true;
    const root = document.documentElement;
    const android = /Android/i.test(navigator.userAgent);
    const touchTablet = matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) >= 600;
    const constrained = android || touchTablet || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (constrained) root.classList.add("portfolio-lite");

    // Never make the content or report viewer wait for the animation library.
    document.body.classList.remove("no-js");
    const intro = document.querySelector<HTMLElement>(".intro");
    if (intro) {
      intro.setAttribute("aria-hidden", "true");
      intro.style.display = "none";
    }
    document.querySelectorAll<HTMLImageElement>(".build-reel-shot img").forEach((image) => {
      const hideMissingImage = () => { image.hidden = true; };
      if (image.complete && image.naturalWidth === 0) hideMissingImage();
      else image.addEventListener("error", hideMissingImage, { once: true });
    });
    try { new Function(reportViewer)(); } catch (error) {
      console.error("Portfolio report viewer failed", error);
    }
    if (constrained) return; // Android/tablets: skip expensive GPU shaders and remote Three.js.
    const runEffects = () => {
      try { new Function(v4Effects)(); } catch (error) {
        root.classList.remove("has-cur");
        document.body.classList.remove("fx");
        console.error("Portfolio animation failed", error);
      }
    };
    if ((window as unknown as { THREE?: unknown }).THREE) {
      runEffects();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
    script.async = true;
    script.onload = runEffects;
    script.onerror = () => console.warn("Portfolio 3D unavailable; static view remains usable");
    document.head.appendChild(script);
    return () => { script.onload = null; script.onerror = null; };
  }, []);
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: [css, portfolioCss, v4Css].join("\n") }} />
      <div dangerouslySetInnerHTML={{ __html: body }} />
    </>
  );
}
