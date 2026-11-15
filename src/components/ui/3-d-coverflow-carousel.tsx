"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";

// Inline Icons (Zero external dependencies)
const ChevronLeftIcon = () => (
  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
  </svg>
);

export interface CarouselItem {
  tag?: string;
  titleLine1: string;
  titleLine2?: string;
  desc?: string;
  img: string;
  fallbackImg?: string;
  ctaText?: string;
  ctaUrl?: string;
}

export interface CoverFlowCarouselProps {
  items?: CarouselItem[];
  sectionLabel?: string;
  autoplay?: boolean;
  autoplayDelay?: number;
  className?: string;
  onCtaClick?: (item: CarouselItem) => void;
}

export const defaultDishes: CarouselItem[] = [];

export function CoverFlowCarousel({
  items = defaultDishes,
  sectionLabel = "BEST SELLERS",
  autoplay = true,
  autoplayDelay = 5000,
  className = "",
  onCtaClick,
}: CoverFlowCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const pauseUntil = useRef(0);
  const pauseAfterInteraction = useCallback(() => { pauseUntil.current = Date.now() + 2400; }, []);
  const touchStartX = useRef(0);
  const rootRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const [motionEnabled, setMotionEnabled] = useState(true);
  useEffect(() => {
    // Preserve reduced-motion preference until the visitor chooses Play motion.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setMotionEnabled(false);
  }, []);
  const total = items.length;
  const activeReport = items[currentIndex];

  const nextSlide = useCallback(() => {
    if (total <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total]);

  const prevSlide = useCallback(() => {
    if (total <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goToSlide = (idx: number) => {
    setCurrentIndex((idx + total) % total);
  };

  useEffect(() => {
    if (!autoplay || !motionEnabled || !inView || total <= 1) return;
    // Hover/focus previously stopped motion permanently. Keep the books rotating
    // while they are visible, and pause briefly only after intentional interaction.
    const interval = window.setInterval(() => {
      if (document.hidden || Date.now() < pauseUntil.current) return;
      nextSlide();
    }, autoplayDelay);
    return () => window.clearInterval(interval);
  }, [autoplay, autoplayDelay, nextSlide, total, inView, motionEnabled]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setInView(Boolean(entry?.isIntersecting)), { threshold: 0.05 });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  // Key events belong to this carousel, never the full document.
  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); pauseAfterInteraction(); prevSlide(); }
    if (e.key === "ArrowRight") { e.preventDefault(); pauseAfterInteraction(); nextSlide(); }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? 0;
    pauseAfterInteraction();
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const diff = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    if (Math.abs(diff) > 45) {
      pauseAfterInteraction();
      if (diff < 0) nextSlide();
      else prevSlide();
    }
  };

  if (!items || items.length === 0) return null;

  return (
    <section
      ref={rootRef}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={sectionLabel || "Golden Report carousel"}
      onKeyDown={handleKeyDown}
      className={`golden-report-coverflow relative w-full flex items-center justify-center overflow-hidden select-none ${motionEnabled ? "golden-motion-on" : ""} ${className}`}
      style={{
        backgroundColor: "#080f1c",
        minHeight: "clamp(570px, 61vw, 750px)",
        padding: "clamp(24px,3vw,38px) 0",
        color: "#ffffff",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
      // Hover and focus intentionally do not stop automatic coverflow movement.
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <style>{`
        @keyframes golden-book-pulse {
          0%, 100% { filter: drop-shadow(0 12px 30px rgba(225,180,95,.10)); }
          50% { filter: drop-shadow(0 18px 44px rgba(225,180,95,.30)); }
        }
        .golden-active-book img { animation: golden-book-pulse 3.6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .golden-active-book img { animation: none; } }
        .golden-motion-on .golden-active-book img { animation: golden-book-pulse 3.6s ease-in-out infinite !important; }
        /* On narrow screens, the book is a single readable document cover.
           The adjacent desktop 3D planes and all overlay copy are removed. */
        .golden-mobile-info { display: none; }
        .golden-coverflow-controls { position: absolute; inset: 0; pointer-events: none; }
        .golden-coverflow-controls > button { pointer-events: auto; }
        @media (max-width: 639px) {
          .golden-report-coverflow { padding: 55px 0 24px !important; min-height: 0 !important; }
          .golden-coverflow-body { padding-inline: 16px !important; }
          .golden-coverflow-header { margin: 0 0 18px !important; max-width: 100%; text-align: center; }
          .golden-coverflow-header h3 { font-size: 10px !important; letter-spacing: .18em !important; line-height: 1.65; }
          .golden-coverflow-header > span { width: 18px !important; flex-shrink: 0; }
          .golden-coverflow-stage { height: clamp(350px, 112vw, 455px) !important; margin-bottom: 12px !important; }
          .golden-coverflow-book:not(.golden-active-book) { display: none !important; }
          .golden-coverflow-book.golden-active-book {
            width: min(76vw, 310px) !important;
            height: clamp(330px, 106vw, 445px) !important;
            max-height: calc(100% - 12px) !important;
            transform: none !important; opacity: 1 !important;
            filter: none !important; border-radius: 12px !important;
            background-color: #0c1422 !important;
            border-color: rgba(229,188,114,.53) !important;
          }
          .golden-coverflow-cover { object-fit: contain !important; }
          .golden-coverflow-overlay,
          .golden-coverflow-vignette { display: none !important; }
          .golden-mobile-info {
            display: flex; flex-direction: column; align-items: center;
            width: 100%; max-width: 390px; padding: 16px 14px 6px;
            margin: 0 auto 8px; text-align: center; color: #fff;
          }
          .golden-mobile-info > span { font-size: 10px; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; color: #e6bd68; }
          .golden-mobile-info > h4 { font-size: clamp(20px, 6vw, 27px); line-height: 1.16; font-weight: 800; margin: 10px 0 0; color: #fff; overflow-wrap: anywhere; }
          .golden-mobile-info > p { font-size: 13px; line-height: 1.55; color: rgba(255,255,255,.84); margin: 12px 0 16px; max-width: 36ch; }
          .golden-mobile-info > a {
            display: inline-flex; justify-content: center; align-items: center;
            border-radius: 999px; min-height: 48px; width: 100%; max-width: 310px;
            background: linear-gradient(135deg, #f0cf98, #c99e62);
            color: #101013; font-size: 12px; font-weight: 900; letter-spacing: .075em;
            text-decoration: none; padding: 12px 18px;
          }
          .golden-mobile-info > a:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
          .golden-coverflow-controls {
            position: relative; inset: auto; display: flex;
            justify-content: center; gap: 22px; margin: 12px 0 22px;
            width: 100%; pointer-events: auto;
          }
          .golden-coverflow-controls > button {
            position: static !important; top: auto !important; left: auto !important;
            right: auto !important; transform: none !important;
            width: 46px !important; height: 46px !important;
          }
          .golden-coverflow-download { display: inline-flex !important; align-items: center; justify-content: center; min-height: 44px; margin-bottom: 12px !important; }
        }
        @media (prefers-reduced-motion: reduce) {
          .golden-active-book img { animation: none !important; }
        }
      `}</style>
      <button type="button" aria-pressed={motionEnabled}
        onClick={() => setMotionEnabled(v => !v)}
        style={{ position: "absolute", zIndex: 80, top: 20, right: 22,
          border: "1px solid rgba(230,189,104,.8)", background: "rgba(8,16,28,.91)",
          color: "#ffe1ad", padding: "8px 12px", borderRadius: 6,
          fontSize: 12, fontWeight: 800, cursor: "pointer" }}>
        {motionEnabled ? "Pause motion" : "Play book animation"}
      </button>
      {/* Background Ambience */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {/* Ambient gradients do not depend on a remote image loading. */}
        <div
          className="absolute inset-0"
          style={{
            background: "radial-gradient(circle at center, rgba(12,10,9,0.3) 0%, rgba(12,10,9,0.92) 100%)",
          }}
        />
      </div>

      <div className="golden-coverflow-body relative w-full max-w-6xl mx-auto px-4 z-10 flex flex-col items-center">
        {/* Eyebrow */}
        {sectionLabel && (
          <div className="golden-coverflow-header flex items-center gap-3 mb-8">
            <span style={{ width: "36px", height: "1px", background: "linear-gradient(90deg, transparent, #c5a880)" }} />
            <h3
              style={{
                fontSize: "0.75rem",
                fontWeight: 700,
                letterSpacing: "0.3em",
                textTransform: "uppercase",
                color: "#c5a880",
                margin: 0,
              }}
            >
              {sectionLabel}
            </h3>
            <span style={{ width: "36px", height: "1px", background: "linear-gradient(90deg, #c5a880, transparent)" }} />
          </div>
        )}

        {/* 3D Coverflow Stage */}
        <div
          className="golden-coverflow-stage relative w-full flex justify-center items-center mb-4"
          style={{
            perspective: "1400px",
            height: "clamp(350px, 44vw, 520px)",
            "--flow-near": "clamp(145px, 22vw, 285px)",
            "--flow-far": "clamp(245px, 43vw, 510px)",
          } as React.CSSProperties}
        >
          {items.map((item, idx) => {
            const offset = (idx - currentIndex + total) % total;

            let transform = "translateX(0px) scale(0.4) rotateY(0deg)";
            let opacity = 0;
            let zIndex = 0;
            let filter = "brightness(0.4) blur(2px)";
            let isCenter = false;

            if (offset === 0) {
              isCenter = true;
              transform = "translateX(0px) scale(1) rotateY(0deg)";
              opacity = 1;
              zIndex = 30;
              filter = "brightness(1)";
            } else if (offset === 1) {
              transform = "translateX(var(--flow-near)) scale(0.84) rotateY(-24deg)";
              opacity = 0.65;
              zIndex = 20;
              filter = "brightness(0.75)";
            } else if (offset === 2 && total > 4) {
              transform = "translateX(var(--flow-far)) scale(0.68) rotateY(-38deg)";
              opacity = 0.38;
              zIndex = 10;
              filter = "brightness(0.55) blur(1px)";
            } else if (offset === total - 1) {
              transform = "translateX(calc(-1 * var(--flow-near))) scale(0.84) rotateY(24deg)";
              opacity = 0.65;
              zIndex = 20;
              filter = "brightness(0.75)";
            } else if (offset === total - 2 && total > 4) {
              transform = "translateX(calc(-1 * var(--flow-far))) scale(0.68) rotateY(38deg)";
              opacity = 0.38;
              zIndex = 10;
              filter = "brightness(0.55) blur(1px)";
            }

            return (
              <div
                key={idx}
                className={`golden-coverflow-book ${isCenter ? "golden-active-book" : "golden-side-book"}`}
                onClick={(event) => {
                  pauseAfterInteraction();
                  if (event.target instanceof Element && event.target.closest("a")) return;
                  if (isCenter && item.ctaUrl) window.location.assign(item.ctaUrl);
                  else if (!isCenter) goToSlide(idx);
                }}
                role={opacity > 0 ? "button" : undefined}
                aria-label={isCenter ? `Open ${item.titleLine1} report` : `Select ${item.titleLine1} report`}
                tabIndex={opacity > 0 ? 0 : -1}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    pauseAfterInteraction();
                    if (isCenter && item.ctaUrl) window.location.assign(item.ctaUrl);
                    else if (!isCenter) goToSlide(idx);
                  }
                }}
                style={{
                  position: "absolute",
                  width: "clamp(215px, 29vw, 330px)",
                  height: "clamp(345px, 44vw, 500px)",
                  borderRadius: "18px",
                  overflow: "hidden",
                  backgroundColor: "#101c2c",
                  border: "1px solid rgba(255, 255, 255, 0.12)",
                  transform,
                  opacity,
                  zIndex,
                  filter,
                  transformOrigin: "center center",
                  transition: "all 800ms cubic-bezier(0.25, 1, 0.5, 1)",
                  boxShadow: isCenter
                    ? "0 25px 60px rgba(0,0,0,0.9), 0 0 35px rgba(197,168,128,0.25)"
                    : "0 15px 35px rgba(0,0,0,0.5)",
                  cursor: "pointer",
                  pointerEvents: opacity === 0 ? "none" : "auto",
                }}
              >
                {/* Photo */}
                <img
                  className="golden-coverflow-cover"
                  src={item.img}
                  data-fallback-src={item.fallbackImg}
                  alt={`Original Golden Report cover for ${item.titleLine1}`}
                  loading="lazy"
                  onError={(event) => {
                    const image = event.currentTarget;
                    if (item.fallbackImg && image.dataset["fallback"] !== "true") {
                      image.dataset["fallback"] = "true";
                      image.src = item.fallbackImg;
                    }
                  }}
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />

                {/* Dark Vignette Overlay */}
                <div
                  className="golden-coverflow-vignette"
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(180deg, rgba(0,0,0,0.02) 0%, rgba(0,0,0,0.0) 36%, rgba(0,0,0,0.24) 66%, rgba(0,0,0,0.85) 100%)",
                    pointerEvents: "none",
                    zIndex: 10,
                  }}
                />

                {/* Content Overlay */}
                <div
                  className="golden-coverflow-overlay"
                  style={{
                    position: "relative",
                    width: "100%",
                    height: "100%",
                    padding: "20px 18px 22px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    textAlign: "center",
                    zIndex: 20,
                    opacity: isCenter ? 1 : 0,
                    transform: isCenter ? "translateY(0px)" : "translateY(16px)",
                    transition: "opacity 500ms ease, transform 500ms ease",
                    pointerEvents: isCenter ? "auto" : "none",
                  }}
                >
                  {/* Tag */}
                  <div style={{ textAlign: "right", width: "100%", paddingRight: "4px" }}>
                    <span
                      style={{
                        display: "inline-block",
                        fontSize: "0.78rem",
                        fontWeight: 600,
                        letterSpacing: "0.06em",
                        color: "rgba(255,255,255,0.9)",
                        textShadow: "0 2px 6px rgba(0,0,0,0.8)",
                      }}
                    >
                      {item.tag}
                    </span>
                  </div>

                  {/* Body Content */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "3px",
                      marginTop: "auto",
                      paddingBottom: "4px",
                    }}
                  >
                    <h2
                      style={{
                        fontSize: "1.65rem",
                        fontWeight: 900,
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        color: "#ffffff",
                        margin: 0,
                        lineHeight: 1.1,
                        textShadow: "0 3px 12px rgba(0,0,0,0.95)",
                      }}
                    >
                      {item.titleLine1}
                    </h2>

                    {item.titleLine2 && (
                      <span
                        style={{
                          fontSize: "1.1rem",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: "0.06em",
                          color: "#f3f0ea",
                          lineHeight: 1.2,
                          textShadow: "0 3px 10px rgba(0,0,0,0.9)",
                        }}
                      >
                        {item.titleLine2}
                      </span>
                    )}

                    <div
                      style={{
                        width: "34px",
                        height: "2px",
                        backgroundColor: "#c5a880",
                        borderRadius: "2px",
                        margin: "5px auto 4px",
                        boxShadow: "0 0 8px rgba(197,168,128,0.7)",
                      }}
                    />

                    {item.desc && (
                      <p
                        style={{
                          fontSize: "0.82rem",
                          fontStyle: "italic",
                          color: "rgba(255,255,255,0.9)",
                          maxWidth: "280px",
                          margin: "0 0 10px",
                          lineHeight: 1.3,
                          textShadow: "0 2px 8px rgba(0,0,0,0.9)",
                        }}
                      >
                        {item.desc}
                      </p>
                    )}

                    <a
                      href={item.ctaUrl || "#"}
                      target={item.ctaUrl?.startsWith("/reports/") ? "_self" : "_blank"}
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        if (onCtaClick) {
                          e.preventDefault();
                          onCtaClick(item);
                        }
                      }}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "7px 18px",
                        borderRadius: "9999px",
                        background: "linear-gradient(135deg, #c5a880 0%, #a48256 100%)",
                        color: "#110d0c",
                        fontSize: "0.72rem",
                        fontWeight: 800,
                        letterSpacing: "0.14em",
                        textTransform: "uppercase",
                        textDecoration: "none",
                        boxShadow: "0 4px 14px rgba(0,0,0,0.4), 0 0 15px rgba(197,168,128,0.3)",
                        cursor: "pointer",
                        transition: "transform 200ms ease, box-shadow 200ms ease",
                      }}
                    >
                      <span>{item.ctaText || "View Menu"}</span>
                      <ArrowRightIcon />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* On phones, put arrows below the single visible book. */}
        <div className="golden-mobile-info" aria-live="polite" aria-atomic="true">
          <span>{String(currentIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")} · Original Golden Report</span>
          <h4>{activeReport?.titleLine1}</h4>
          <p>{activeReport?.desc}</p>
          {activeReport?.ctaUrl && <a href={activeReport.ctaUrl} target="_blank" rel="noopener noreferrer" type="application/pdf"
            onClick={() => pauseAfterInteraction()}>
            Open original report PDF <ArrowRightIcon />
          </a>}
        </div>
        {/* Navigation Arrows */}
        <div className="golden-coverflow-controls">
        <button
          onClick={() => { pauseAfterInteraction(); prevSlide(); }}
          aria-label="Previous Golden Report"
          style={{
            position: "absolute",
            left: "24px",
            top: "50%",
            transform: "translateY(-50%)",
            width: "46px",
            height: "46px",
            borderRadius: "50%",
            backgroundColor: "rgba(0,0,0,0.55)",
            border: "1px solid rgba(255,255,255,0.2)",
            color: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backdropFilter: "blur(8px)",
            cursor: "pointer",
            boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
            zIndex: 40,
            transition: "all 200ms ease",
          }}
        >
          <ChevronLeftIcon />
        </button>

        <button
          onClick={() => { pauseAfterInteraction(); nextSlide(); }}
          aria-label="Next Golden Report"
          style={{
            position: "absolute",
            right: "24px",
            top: "50%",
            transform: "translateY(-50%)",
            width: "46px",
            height: "46px",
            borderRadius: "50%",
            backgroundColor: "rgba(0,0,0,0.55)",
            border: "1px solid rgba(255,255,255,0.2)",
            color: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backdropFilter: "blur(8px)",
            cursor: "pointer",
            boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
            zIndex: 40,
            transition: "all 200ms ease",
          }}
        >
          <ChevronRightIcon />
        </button>

        </div>
        {/* Direct PDF download stays visible even while the books rotate. */}
        {activeReport?.ctaUrl?.endsWith(".pdf") && (
          <a
            className="golden-coverflow-download"
            href={activeReport?.ctaUrl ?? "#reports"}
            download={(activeReport?.titleLine1 ?? "aetheris").toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-golden-report.pdf"}
            type="application/pdf"
            aria-label={`Download original ${activeReport?.titleLine1 ?? "Aetheris"} Golden Report PDF`}
            onClick={() => pauseAfterInteraction()}
            style={{
              position: "relative",
              zIndex: 45,
              alignSelf: "center",
              marginBottom: "12px",
              color: "#ffe0ad",
              fontSize: "13px",
              fontWeight: 800,
              letterSpacing: "0.035em",
              textDecoration: "underline",
              textUnderlineOffset: "5px",
              borderRadius: "5px",
              padding: "7px 12px",
              background: "rgba(9,16,29,.86)",
            }}
          >
            Download current original report PDF
          </a>
        )}
        {/* Pagination Dots */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", zIndex: 30 }}>
          {items.map((_, idx) => (
            <button
              key={idx}
              onClick={() => { pauseAfterInteraction(); goToSlide(idx); }}
              aria-label={`Go to slide ${idx + 1}`}
              style={{
                height: "8px",
                width: idx === currentIndex ? "28px" : "8px",
                borderRadius: "9999px",
                backgroundColor: idx === currentIndex ? "#c5a880" : "rgba(255,255,255,0.25)",
                border: "none",
                cursor: "pointer",
                boxShadow: idx === currentIndex ? "0 0 10px rgba(197,168,128,0.7)" : "none",
                transition: "all 300ms ease",
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export const Component = CoverFlowCarousel;
export default CoverFlowCarousel;
