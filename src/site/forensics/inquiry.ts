import { leakFixes, quickFixes } from "./content";

const quickFixNames = quickFixes.flatMap((group) => group.items.map((item) => item[0]));

export const subjects = [
  "Business question",
  "Margin Leak Audit",
  "Founding contractor application",
  "Free Leak Scan",
  "Leak Watch pilot",
  "Custom contract work",
  ...quickFixNames,
  ...leakFixes.map(([name]) => name).filter((name) => !(quickFixNames as readonly string[]).includes(name)),
] as const;

// Topics sent by other forms, not shown in the contact dropdown.
export const formOnlySubjects = ["Owner Score results"] as const;

// Fit questions on the contact form. Fit decides the next step we show after sending.
export const fit = {
  trade: ["HVAC", "Mechanical", "Electrical", "Plumbing", "Roofing", "Fire protection", "Other trade", "Not a contractor"],
  revenue: ["Under $1M", "$1M to $5M", "$5M to $15M", "$15M to $50M", "Over $50M"],
  problem: ["It all runs through me", "Paying for tools nobody opens", "Lost between office and field", "Not sure yet"],
  timeline: ["Now", "Within 90 days", "Later this year", "Just looking"],
} as const;
export const priorityRevenue: readonly string[] = ["$5M to $15M", "$15M to $50M", "Over $50M"];
export const priorityTimeline: readonly string[] = ["Now", "Within 90 days"];
