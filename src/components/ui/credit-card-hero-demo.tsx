"use client";

import { CreditCardHero } from "@/components/ui/credit-card-hero";
import { PRICING_BOOKING_URL } from "@/components/service-pricing-tiles";

/** Small standalone demo for the reusable floating-card component. */
export default function CreditCardHeroDemo() {
  return (
    <div className="mx-auto w-full max-w-[520px] bg-[#080f1f] p-8">
      <CreditCardHero
        step="01"
        headline="Find It."
        serviceName="Business Forensic Assessment"
        price="$2,500–$7,500"
        subtext="See where your business loses time and money. Get evidence and a plan."
        result="Evidence + action plan"
        cta="Discuss Find It"
        ctaHref={PRICING_BOOKING_URL}
        primaryCardLabel="WHAT WE CHECK"
        primaryCardDetail="Sales + operations"
        secondaryCardLabel="WHAT YOU GET"
        secondaryCardDetail="Clear priorities"
        primaryCardImage="https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=640&q=80"
        secondaryCardImage="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=480&q=80"
      />
    </div>
  );
}
