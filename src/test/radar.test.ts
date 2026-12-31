import { describe, expect, it } from "vitest";
import { draft, match, topics } from "../../radar/questions";
import { checks, inspect } from "../../radar/response-index";
import { learnTerms } from "@/site/forensics/content";

describe("lead radar", () => {
  it("maps every topic to a real glossary page", () => {
    for (const [, slug] of topics) expect(learnTerms.some((t) => t.slug === slug)).toBe(true);
  });

  it("scores owner questions and ignores unrelated posts", () => {
    expect(
      match(
        "How do you make sure change orders get billed? My guys do extra work and we forget to bill it.",
      )?.slug,
    ).toBe("unbilled-change-orders");
    expect(match("Best boots for winter work?")).toBeNull();
    expect(
      match(
        "We built a missed call app for contractors, looking for feedback. How do you handle missed calls?",
      ),
    ).toBeNull();
    expect(
      match("Are my guys slow or am I not charging enough? How do you price jobs?")?.slug,
    ).toBe("busy-but-not-profitable");
    const draftText = draft("unbilled-change-orders", "https://example.com");
    expect(draftText).toContain("Disclosure: I run Aetheris");
    expect(draftText).toContain("https://businessforensics.tech/learn/unbilled-change-orders");
  });

  it("scores a contractor homepage from public signals", () => {
    const good = `<meta name="viewport" content="width=device-width"><a href="tel:3175550100">Call</a><form><input type="email"></form><a>Request a quote</a> 24/7 emergency service. Google reviews ★★★★★ © ${new Date().getFullYear()} <script src="https://calendly.com/x"></script>`;
    const r = inspect(good + "x".repeat(600), "", 900, true);
    expect(r.score).toBe(checks.reduce((s, [, p]) => s + p, 0));
    const bare = inspect("<html>" + "x".repeat(600) + "© 2015</html>", "", 5200, true);
    expect(bare.checks["tapToCall"]).toBe(false);
    expect(bare.gaps).toContain(
      "No tap-to-call phone number, so a buyer on a phone has to copy it.",
    );
    expect(bare.score).toBe(15);
  });
});
