"use client";

import { CreditCardHero } from "@/components/ui/credit-card-hero";

export const PRICING_BOOKING_URL = "https://cal.com/aetheristechnology/dean-network-meeting";

export const SERVICE_TILE_OPTIONS = [
  {
    step: "01",
    headline: "Find It.",
    serviceName: "Business Forensic Assessment",
    price: "$2,500–$7,500",
    subtext: "Find where your business loses time and money. Get the evidence and a clear plan.",
    result: "Evidence + action plan",
    cta: "Discuss Find It",
    primaryCardLabel: "WHAT WE CHECK",
    primaryCardDetail: "Sales + operations",
    secondaryCardLabel: "WHAT YOU GET",
    secondaryCardDetail: "Clear priorities",
    primaryCardImage: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=640&q=80",
    secondaryCardImage: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=480&q=80",
  },
  {
    step: "02",
    headline: "Fix It.",
    serviceName: "Proof-of-Value Pilot",
    price: "$10,000–$25,000",
    subtext: "Build one working solution. Test it in your business and measure what changes.",
    result: "One working, tested solution",
    cta: "Discuss Fix It",
    primaryCardLabel: "WHAT WE TEST",
    primaryCardDetail: "One defined problem",
    secondaryCardLabel: "WHAT YOU GET",
    secondaryCardDetail: "Working pilot",
    primaryCardImage: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=640&q=80",
    secondaryCardImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=480&q=80",
  },
  {
    step: "03",
    headline: "Scale It.",
    serviceName: "Full Implementation",
    price: "$25,000–$75,000+",
    subtext: "Expand proven solutions across your business. Connect systems and prepare your team.",
    result: "Connected systems + team handoff",
    cta: "Discuss Scale It",
    primaryCardLabel: "WHAT WE CONNECT",
    primaryCardDetail: "People + systems",
    secondaryCardLabel: "WHAT YOU GET",
    secondaryCardDetail: "Full deployment",
    primaryCardImage: "https://images.unsplash.com/photo-1497366412874-3415097a27e7?auto=format&fit=crop&w=640&q=80",
    secondaryCardImage: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=480&q=80",
  },
] as const;

export function ServicePricingTiles() {
  return (
    <div className="pricing-tilt-grid" role="group" aria-label="Three ways to work with Aetheris">
      {SERVICE_TILE_OPTIONS.map((option, index) => (
        <div className="pricing-tilt-cell" key={option.step}>
          <CreditCardHero
            {...option}
            ctaHref={PRICING_BOOKING_URL}
            featured={index === 1}
          />
        </div>
      ))}
    </div>
  );
}
