import { auditNames } from "./advisory";

export const subjects = [
  "Business question",
  ...auditNames,
  "One-on-One AI Training",
  "Enterprise AI Team Training",
  "Monthly AI Strategic Advisory",
] as const;

// Topics sent by other forms, not shown in the contact dropdown.
export const formOnlySubjects = ["Owner Score results", "Audit intake", "Full Website Report", "Digital Snapshot", "Strategy Blueprint"] as const;

// Fit questions on the contact form. Fit decides the next step we show after sending.
export const fit = {
  trade: [
    "HVAC",
    "Mechanical",
    "Electrical",
    "Plumbing",
    "Roofing",
    "Fire protection",
    "Other trade",
    "Not a contractor",
  ],
  revenue: ["Under $1M", "$1M to $5M", "$5M to $15M", "$15M to $50M", "Over $50M"],
  problem: [
    "Not enough inquiries",
    "Low conversion",
    "Delivery capacity",
    "Retention and repeat sales",
    "AI setup and privacy",
    "Team training",
    "It all runs through me",
    "Paying for tools nobody opens",
    "Lost between office and field",
    "Not sure yet",
  ],
  timeline: ["Now", "Within 90 days", "Later this year", "Just looking"],
} as const;
export const priorityRevenue: readonly string[] = ["$5M to $15M", "$15M to $50M", "Over $50M"];
export const priorityTimeline: readonly string[] = ["Now", "Within 90 days"];
