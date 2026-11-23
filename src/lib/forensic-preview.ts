/**
 * Branch-only investigation preview. All report-derived observations below come
 * from the historical, explicitly UNVERIFIED Nov 22, 2026 audit archive.
 * Do not use these figures as measured customer revenue loss.
 */
export type EvidenceStatus = "observed" | "inferred" | "unknown" | "disproved";
export type ReviewState = "needs-review" | "ready";

export interface InvestigationStage {
  id: string;
  name: string;
  count: number;
  status: EvidenceStatus;
  summary: string;
  question: string;
  nextTest: string;
  sources: string[];
}

export interface Hypothesis {
  id: string;
  title: string;
  theory: string;
  evidence: string[];
  alternative: string;
  missing: string;
  test: string;
  wouldDisprove: string;
  independentFamilies: number;
}

export const archiveQuality = {
  label: "Historical archive · 22 Nov 2026 · NOT VERIFIED",
  claims: 21,
  findings: 18,
  verified: 2,
  inferredOrUnverified: 16,
  modeledWithSupport: 3,
  ledgerPricedItems: 12,
  financialRange: "$151,902 – $342,032",
  missingEvidenceLinks: 3,
  chapterTotalMismatches: 3,
  source: "Uploaded BusinessForensics.tech forensic archive, pp. 1–5, 15–17",
} as const;

export const stages: InvestigationStage[] = [
  {
    id: "discovery", name: "Discovery", count: 3, status: "inferred",
    summary: "How qualified buyers first find the company. The archive suggests search context is incomplete.",
    question: "Do qualified searches produce the right visits?",
    nextTest: "Compare Search Console queries with qualified traffic and actual CRM opportunities.",
    sources: ["Archive p. 91", "SEO & Discoverability pp. 41–42"],
  },
  {
    id: "site", name: "Website visit", count: 4, status: "observed",
    summary: "A public-site crawl reported multiple calls to action and no detected inline intake form. Recheck both against the live DOM.",
    question: "Can a new visitor identify and complete the next step?",
    nextTest: "Use real iOS and desktop devices to complete the inquiry path, then inspect DOM and network submissions.",
    sources: ["Archive pp. 14, 39–40, 91"],
  },
  {
    id: "trust", name: "Trust and proof", count: 5, status: "inferred",
    summary: "The archive flags inconsistent brand voice and difficulty finding proof. These are hypotheses, not buyer interviews.",
    question: "Does a buyer understand the offer and supporting evidence?",
    nextTest: "Ask five buyers to explain the deliverables after viewing the page, then record their unanswered questions.",
    sources: ["Archive pp. 9–10, 91"],
  },
  {
    id: "inquiry", name: "Inquiry", count: 6, status: "inferred",
    summary: "The archive suggests friction at the point of inquiry. It contains no internal funnel or response-time records.",
    question: "What happens after someone requests a report?",
    nextTest: "Match five recent qualified requests to receipt, named owner, first reply, and outcome.",
    sources: ["Archive pp. 9–10, 91"],
  },
  {
    id: "handoff", name: "Follow up and sales", count: 0, status: "unknown",
    summary: "A public website scan cannot determine CRM ownership, follow-up frequency, or won deals.",
    question: "Is any lead lost between inquiry and the next recorded action?",
    nextTest: "Check real CRM activity history, timestamps, and closed-won attribution with permission.",
    sources: ["Archive pp. 9, 91"],
  },
  {
    id: "capacity", name: "Owner and capacity", count: 0, status: "unknown",
    summary: "Team workload, response capacity, and internal constraints were not observed.",
    question: "Who owns the next action when the normal owner is unavailable?",
    nextTest: "Map one real workflow with assigned owners, deadlines, and a backup handoff.",
    sources: ["Archive pp. 6–8, 91"],
  },
];

export const hypotheses: Hypothesis[] = [
  {
    id: "response", title: "The inquiry handoff",
    theory: "An unclear response owner may delay action after a qualified inquiry.",
    evidence: [
      "The archive notes competing action prompts.",
      "An embedded contact form was not detected in its crawl.",
      "No internal response timestamps were supplied.",
    ],
    alternative: "Prospects may already receive rapid responses through phone, email, or another system.",
    missing: "Inquiry receipt time, assigned owner, first response, and outcome.",
    test: "Review five recent qualified inquiries end-to-end in the CRM and inbox.",
    wouldDisprove: "Every inquiry has a named owner, prompt reply, and documented next step.",
    independentFamilies: 0,
  },
  {
    id: "buyer", title: "The buyer confidence gap",
    theory: "Buyers may have unanswered questions about evidence, deliverables, or terms.",
    evidence: [
      "The archive reports several competing calls to action.",
      "It flags a possible gap between proof assets and buyer questions.",
      "No actual buyer interviews appear in the public scan.",
    ],
    alternative: "The sales process may already answer these questions in a private meeting.",
    missing: "Recorded objections, buyer feedback, actual proposals, and decision outcomes.",
    test: "Ask five recent buyers which question stayed unanswered before their decision.",
    wouldDisprove: "Buyers consistently understand the offer without added explanation.",
    independentFamilies: 0,
  },
  {
    id: "mobile", title: "The mobile next step",
    theory: "A mobile layout or transition might interfere with completion of the inquiry path.",
    evidence: [
      "Mobile conversion friction is inferred in the archive.",
      "Capture routes were not fully established by its crawl.",
      "No real-device funnel completion measurements are attached.",
    ],
    alternative: "Mobile visitors may complete the task successfully or convert through other channels.",
    missing: "Mobile form errors, completion rates, and real-device observations.",
    test: "Complete the journey on iPhone and Android, then compare actual funnel completion.",
    wouldDisprove: "Qualified mobile sessions complete at rates comparable with other devices.",
    independentFamilies: 0,
  },
];

export interface OpportunityInputs {
  monthlyVisits: number;
  currentInquiryPct: number;
  improvedInquiryPct: number;
  winPct: number;
  contributionPerWin: number;
}

export function estimateOpportunity(input: OpportunityInputs) {
  const nums = Object.values(input);
  if (nums.some((value) => !Number.isFinite(value) || value < 0)) {
    throw new Error("All inputs must be nonnegative, finite numbers.");
  }
  if (input.currentInquiryPct > 100 || input.improvedInquiryPct > 100 || input.winPct > 100) {
    throw new Error("Percentages cannot exceed 100.");
  }
  const currentInquiries = input.monthlyVisits * input.currentInquiryPct / 100;
  const extraInquiries = input.monthlyVisits * Math.max(0, input.improvedInquiryPct - input.currentInquiryPct) / 100;
  const additionalWins = extraInquiries * input.winPct / 100;
  const annualContribution = additionalWins * input.contributionPerWin * 12;
  return { currentInquiries, extraInquiries, additionalWins, annualContribution };
}

export function normalisePublicWebsite(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : "https://" + trimmed);
    if (!["http:", "https:"].includes(url.protocol)) return null;
    const host = url.hostname.toLowerCase();
    if (!host.includes(".") || host.endsWith(".local") || host === "localhost") return null;
    if (/^\d+(\.\d+){3}$/.test(host) || host.includes(":") || host.includes("..")) return null;
    if (!/^[a-z0-9.-]+$/.test(host)) return null;
    return url.origin;
  } catch {
    return null;
  }
}

export interface LedgerItem {
  id: string;
  title: string;
  evidenceIds: string[];
  low: number | null;
  high: number | null;
  confidence: EvidenceStatus;
}
export interface LedgerResult {
  state: ReviewState;
  issues: string[];
  totalLow: number | null;
  totalHigh: number | null;
}

/**
 * A release gate, not a substitute for evidence verification.
 * Null totals mean financial claims are not publishable.
 */
export function validateFinancialLedger(items: LedgerItem[], knownEvidenceIds: string[]): LedgerResult {
  const issues: string[] = [];
  const ids = new Set<string>();
  const known = new Set(knownEvidenceIds);
  let low = 0;
  let high = 0;
  for (const item of items) {
    if (!item.id || ids.has(item.id)) issues.push("Missing or repeated ledger id: " + (item.id || item.title));
    ids.add(item.id);
    if (!item.evidenceIds.length || item.evidenceIds.some((id) => !known.has(id))) {
      issues.push(item.title + ": no complete traceable evidence link");
    }
    if (item.low === null || item.high === null || item.low < 0 || item.high < item.low) {
      issues.push(item.title + ": amount or range is missing or invalid");
    } else {
      low += item.low;
      high += item.high;
    }
    if (item.confidence !== "observed") issues.push(item.title + ": not a verified observed finding");
  }
  return {
    state: issues.length ? "needs-review" : "ready",
    issues,
    totalLow: issues.length ? null : low,
    totalHigh: issues.length ? null : high,
  };
}
