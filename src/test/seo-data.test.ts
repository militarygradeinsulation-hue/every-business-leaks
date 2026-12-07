import { describe, it, expect } from "vitest";
import { parsePerformance, analysisInput, verifyReport } from "@/lib/seo/data";
import { passwordMatches, sessionConfig } from "@/lib/seo/auth.server";

const csv = 'Top queries,Clicks,Impressions,CTR,Position\n"business, systems",10,200,5%,8.3';
describe("SEO performance evidence", () => {
  it("parses Google query CSV and converts percentage CTR without losing quoted labels", () => {
    expect(parsePerformance(csv, "queries")).toEqual([
      { label: "business, systems", clicks: 10, impressions: 200, ctr: 0.05, position: 8.3 },
    ]);
  });
  it("accepts a Google pages export", () => {
    expect(
      parsePerformance(
        "Top pages,Clicks,Impressions,CTR,Position\nhttps://businessforensics.tech/,2,100,0.02,12",
        "pages",
      )[0]?.ctr,
    ).toBe(0.02);
  });
  it("requires both query and page evidence", () => {
    expect(
      analysisInput.safeParse({
        site: "https://businessforensics.tech/",
        startDate: "2026-11-01",
        endDate: "2026-11-28",
        goal: "Bookings",
        queries: parsePerformance(csv, "queries"),
        pages: [],
      }).success,
    ).toBe(false);
  });
  it("rejects negative metrics and impossible click totals", () => {
    expect(() =>
      parsePerformance("Query,Clicks,Impressions,CTR,Position\nx,-1,10,0%,1", "queries"),
    ).toThrow();
    expect(() =>
      parsePerformance("Query,Clicks,Impressions,CTR,Position\nx,20,10,0%,1", "queries"),
    ).toThrow();
  });
  it("rejects missing columns and invalid page URLs", () => {
    expect(() => parsePerformance("Query,Clicks\nx,1", "queries")).toThrow();
    expect(() =>
      parsePerformance(
        "Page,Clicks,Impressions,CTR,Position\njavascript:alert(1),0,10,0%,1",
        "pages",
      ),
    ).toThrow();
  });
  it("rejects reversed periods and invalid calendar dates", () => {
    const input = {
      site: "https://businessforensics.tech/",
      goal: "Bookings",
      queries: parsePerformance(csv, "queries"),
      pages: parsePerformance(
        "Page,Clicks,Impressions,CTR,Position\nhttps://businessforensics.tech/,1,10,10%,8",
        "pages",
      ),
    };
    expect(
      analysisInput.safeParse({ ...input, startDate: "2026-11-28", endDate: "2026-11-01" }).success,
    ).toBe(false);
    expect(
      analysisInput.safeParse({ ...input, startDate: "2026-02-30", endDate: "2026-11-01" }).success,
    ).toBe(false);
  });
  it("rejects invented evidence references", () => {
    expect(() =>
      verifyReport(
        {
          summary: "",
          caveats: [],
          opportunities: [
            {
              title: "Test",
              priority: "High",
              effort: "Small",
              confidence: "Low",
              action: "",
              evidence: "",
              impact: "",
              queryLabels: ["invented"],
              pageLabels: [],
            },
          ],
        },
        parsePerformance(csv, "queries"),
        [],
      ),
    ).toThrow();
  });
  it("sorts high priority before low priority", () => {
    const base = {
      title: "",
      effort: "Small" as const,
      confidence: "Low" as const,
      action: "",
      evidence: "",
      impact: "",
      queryLabels: [],
      pageLabels: [],
    };
    const report = verifyReport(
      {
        summary: "",
        caveats: [],
        opportunities: [
          { ...base, priority: "Low" },
          { ...base, priority: "High" },
        ],
      },
      [],
      [],
    );
    expect(report.opportunities.map((o) => o.priority)).toEqual(["High", "Low"]);
  });
});
describe("Administrator credentials", () => {
  const secret = "test-only-administrator-credential";
  it("rejects arbitrary credentials and accepts only the configured administrator password", () => {
    expect(passwordMatches("client-portal-code", secret)).toBe(false);
    expect(passwordMatches(secret, secret)).toBe(true);
    expect(passwordMatches("", "")).toBe(false);
  });
  it("uses an eight-hour HttpOnly same-origin session", () => {
    expect(sessionConfig("test-only-session-key-with-32-characters", true)).toMatchObject({
      maxAge: 28800,
      cookie: { httpOnly: true, secure: true, sameSite: "strict", path: "/" },
    });
    expect(() => sessionConfig("", true)).toThrow();
  });
});
