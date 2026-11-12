"use client";

import * as React from "react";
import { ArrowUpRight } from "lucide-react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Adapted from the supplied floating CreditCardHero design.
 * The banking mockup is replaced by business-intelligence microcards.
 * The top-level tile keeps the same mouse-driven spring/3D treatment.
 */
export interface CreditCardHeroProps extends Omit<React.HTMLAttributes<HTMLDivElement>, keyof MotionProps> {
  headline: string;
  subtext: string;
  cta: string;
  onCtaClick?: () => void;
  ctaHref?: string;
  price?: string;
  serviceName?: string;
  step?: string;
  result?: string;
  primaryCardLabel?: string;
  primaryCardDetail?: string;
  secondaryCardLabel?: string;
  secondaryCardDetail?: string;
  featured?: boolean;
  primaryCardImage?: string;
  secondaryCardImage?: string;
}

export const CreditCardHero = React.forwardRef<HTMLDivElement, CreditCardHeroProps>(
  (
    {
      className,
      headline,
      subtext,
      cta,
      onCtaClick,
      ctaHref,
      price,
      serviceName,
      step,
      result,
      primaryCardLabel = "FIND THE FRICTION",
      primaryCardDetail = "See the evidence",
      secondaryCardLabel = "THE NEXT STEP",
      secondaryCardDetail = "Know what to fix",
      featured = false,
      primaryCardImage = "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=640&q=80",
      secondaryCardImage = "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=480&q=80",
      ...props
    },
    ref,
  ) => {
    const reducedMotion = useReducedMotion();
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    const rotateX = useTransform(mouseY, [-0.5, 0.5], [6, -6]);
    const rotateY = useTransform(mouseX, [-0.5, 0.5], [-6, 6]);
    const springRotateX = useSpring(rotateX, { stiffness: 260, damping: 24 });
    const springRotateY = useSpring(rotateY, { stiffness: 260, damping: 24 });

    const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
      if (reducedMotion) return;
      const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
      if (width <= 0 || height <= 0) return;
      mouseX.set(Math.max(-0.5, Math.min(0.5, (event.clientX - left) / width - 0.5)));
      mouseY.set(Math.max(-0.5, Math.min(0.5, (event.clientY - top) / height - 0.5)));
    };

    const resetTilt = () => {
      mouseX.set(0);
      mouseY.set(0);
    };

    const actionClass = "pricing-hero-cta mt-5 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-[#f57a84]/50 bg-[#c44043] px-5 py-3 text-center text-sm font-bold text-white transition-colors hover:bg-[#e45260] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

    return (
      <motion.div
        ref={ref}
        {...props}
        role="article"
        aria-label={headline + (price ? ", " + price : "")}
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        style={{
          rotateX: reducedMotion ? 0 : springRotateX,
          rotateY: reducedMotion ? 0 : springRotateY,
          transformStyle: "preserve-3d",
        }}
        className={cn(
          "pricing-hero-card relative flex h-full min-h-[535px] w-full flex-col overflow-visible rounded-[30px] border border-white/20 bg-[#0b1424]/95 px-7 pb-7 pt-7 text-left text-white shadow-[0_35px_75px_-35px_rgba(0,0,0,0.9)]",
          featured && "pricing-hero-featured",
          className,
        )}
      >
        <div className="pricing-hero-gloss pointer-events-none absolute inset-0 rounded-[30px]" aria-hidden="true" />
        <div className="pricing-hero-main relative z-20 flex flex-1 flex-col">
          <div className="flex items-center justify-between gap-4">
            <span className="font-mono text-[11px] font-bold tracking-[0.18em] text-[#ff8b93]">
              {step ? step + " / AETHERIS" : "AETHERIS"}
            </span>
            <span className="pricing-hero-mark" aria-hidden="true">✧</span>
          </div>

          <h3 className="mt-8 text-[clamp(34px,3.2vw,48px)] font-extrabold uppercase leading-none tracking-[-0.04em] text-white">
            {headline}
          </h3>
          {serviceName && (
            <p className="mt-2 text-[14px] font-semibold leading-snug text-[#c6d3e4]">{serviceName}</p>
          )}
          {price && (
            <p className="mt-7 text-[clamp(28px,2.8vw,38px)] font-extrabold leading-none tracking-[-0.04em] text-white">
              {price}
            </p>
          )}
          <p className="mt-5 text-[15px] leading-[1.6] text-[#bdcadb]">{subtext}</p>

          {/* Cards use the supplied 3D composition, but describe the service instead of a bank account. */}
          <div className="pricing-hero-floats relative my-5 min-h-[136px] flex-1" aria-hidden="true">
            <motion.div
              className="pricing-hero-float pricing-hero-float-primary absolute bottom-1 left-0 z-10 flex h-[115px] w-[69%] flex-col justify-end overflow-hidden rounded-2xl border border-white/30 p-4 text-white shadow-2xl"
              style={{ transform: reducedMotion ? "none" : "translateZ(50px) rotate(-7deg)" }}
            >
              <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url(" + primaryCardImage + ")" }} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080d18] via-[#09111c]/85 to-[#b83f51]/35" />
              <span className="relative z-10 text-[10px] font-bold tracking-[0.15em] text-[#ffb4b9]">{primaryCardLabel}</span>
              <span className="relative z-10 mt-2 text-[15px] font-bold leading-tight">{primaryCardDetail}</span>
            </motion.div>
            <motion.div
              className="pricing-hero-float pricing-hero-float-secondary absolute right-0 top-0 z-10 flex h-[98px] w-[57%] flex-col justify-end overflow-hidden rounded-2xl border border-white/30 p-3 text-white shadow-2xl"
              style={{ transform: reducedMotion ? "none" : "translateZ(40px) rotate(8deg)" }}
            >
              <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url(" + secondaryCardImage + ")" }} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080d18] via-[#0e1830]/90 to-[#3f6b85]/40" />
              <span className="relative z-10 text-[9px] font-bold tracking-[0.13em] text-[#bfe7fb]">{secondaryCardLabel}</span>
              <span className="relative z-10 mt-1 text-[13px] font-bold leading-tight">{secondaryCardDetail}</span>
            </motion.div>
          </div>

          {result && <p className="text-[12px] font-bold tracking-[0.02em] text-[#f5a2a7]">{result}</p>}
          {ctaHref ? (
            <a href={ctaHref} onClick={onCtaClick} target="_blank" rel="noopener noreferrer" className={actionClass}>
              {cta} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          ) : (
            <button type="button" onClick={onCtaClick} className={actionClass}>
              {cta} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </motion.div>
    );
  },
);

CreditCardHero.displayName = "CreditCardHero";
