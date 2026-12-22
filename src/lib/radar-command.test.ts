import { describe, expect, it } from "vitest";
import { digestEvent } from "../../radar/command";

const card = (name: string, score: number, checked = "2026-12-22") =>
  ({
    name,
    score,
    checked,
    gaps: ["No request form"],
    trade: "hvac",
    website: "https://example.com",
  }) as unknown as Parameters<typeof digestEvent>[2][number];

describe("radar digest for Command", () => {
  it("sends nothing on an empty day", () => {
    expect(digestEvent("2026-12-22", [], [card("Old", 10, "2026-12-01")])).toBeNull();
  });
  it("lists questions and the lowest fresh scores within the size limit", () => {
    const hits = Array.from({ length: 40 }, (_, i) => ({
      title: "Q" + i + "x".repeat(300),
      url: "https://example.com/" + i,
    }));
    const event = digestEvent("2026-12-22", hits, [card("High", 90), card("Low", 5)])!;
    expect(event.key).toBe("digest:2026-12-22");
    expect(event.summary.length).toBeLessThanOrEqual(4000);
    expect(event.summary.indexOf("Low")).toBeLessThan(event.summary.indexOf("High"));
  });
});
