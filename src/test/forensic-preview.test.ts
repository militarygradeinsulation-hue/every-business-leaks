import { describe, expect, it } from "vitest";
import {
  estimateOpportunity, normalisePublicWebsite, validateFinancialLedger, stages, hypotheses,
} from "@/lib/forensic-preview";

describe("isolated forensic investigation preview", () => {
  it("keeps unknown internal stages unknown rather than inventing evidence", () => {
    expect(stages.find(stage => stage.id === "handoff")?.status).toBe("unknown");
    expect(stages.find(stage => stage.id === "capacity")?.count).toBe(0);
  });
  it("keeps hypotheses tentative and falsifiable", () => {
    expect(hypotheses.every(item => !!item.alternative && !!item.wouldDisprove && !!item.test)).toBe(true);
    expect(hypotheses.every(item => item.independentFamilies === 0)).toBe(true);
  });
  it("normalizes public website URLs without sending network requests", () => {
    expect(normalisePublicWebsite("example.com/careers")).toBe("https://example.com");
    expect(normalisePublicWebsite("https://www.example.com/info")).toBe("https://www.example.com");
    expect(normalisePublicWebsite("javascript:alert(1)")).toBe(null);
    expect(normalisePublicWebsite("http://localhost:5173")).toBe(null);
    expect(normalisePublicWebsite("http://127.0.0.1")).toBe(null);
    expect(normalisePublicWebsite("https://internal.local")).toBe(null);
  });
  it("calculates only incremental contribution using visitor inputs", () => {
    const result = estimateOpportunity({
      monthlyVisits: 2000, currentInquiryPct: 2.5,
      improvedInquiryPct: 3.5, winPct: 20, contributionPerWin: 1500,
    });
    expect(result.extraInquiries).toBe(20);
    expect(result.additionalWins).toBe(4);
    expect(result.annualContribution).toBe(72000);
  });
  it("never treats a negative or unachieved improvement as revenue loss", () => {
    const result = estimateOpportunity({
      monthlyVisits: 2000, currentInquiryPct: 4,
      improvedInquiryPct: 3, winPct: 20, contributionPerWin: 1500,
    });
    expect(result.annualContribution).toBe(0);
  });
  it("rejects invalid percentages", () => {
    expect(() => estimateOpportunity({
      monthlyVisits: 100, currentInquiryPct: 110,
      improvedInquiryPct: 1, winPct: 20, contributionPerWin: 1000,
    })).toThrow();
  });
  it("blocks published dollar totals when evidence IDs are missing", () => {
    const result = validateFinancialLedger([{
      id: "missing-source", title: "Unverified conversion gap",
      low: 2000, high: 5000, evidenceIds: [], confidence: "inferred",
    }], []);
    expect(result.state).toBe("needs-review");
    expect(result.totalLow).toBe(null);
    expect(result.issues.length).toBeGreaterThan(0);
  });
  it("accepts a traceable, uniquely priced sample item", () => {
    const result = validateFinancialLedger([{
      id: "L-01", title: "Measured exposure",
      low: 100, high: 250, evidenceIds: ["CLM-01"], confidence: "observed",
    }], ["CLM-01"]);
    expect(result.state).toBe("ready");
    expect(result.totalLow).toBe(100);
    expect(result.totalHigh).toBe(250);
  });
  it("blocks duplicate ledger IDs rather than double counting", () => {
    const rows = [1, 2].map(() => ({
      id: "L-01", title: "Repeated item", low: 100, high: 200,
      evidenceIds: ["CLM-01"], confidence: "observed" as const,
    }));
    expect(validateFinancialLedger(rows, ["CLM-01"]).state).toBe("needs-review");
  });
});
