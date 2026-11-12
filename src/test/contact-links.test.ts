import { describe, expect, it } from "vitest";
import body from "@/site/body.html?raw";

const page = new DOMParser().parseFromString(body, "text/html");

describe("Official contact destinations", () => {
  const destinations = [
    ["booking", "https://cal.com/aetheristechnology/dean-network-meeting"],
    ["telephone", "tel:+13173762110"],
    ["email", "mailto:aetheris.technology@outlook.com"],
    ["business website", "https://BusinessForensics.tech"],
    ["business home", "https://aetheris.technology/"],
    ["LinkedIn", "https://linkedin.com/in/thejosephtoney"],
  ];

  for (const [name, destination] of destinations) {
    it(`provides the supplied ${name} destination`, () => {
      const link = Array.from(page.querySelectorAll("a")).find((anchor) => anchor.getAttribute("href") === destination);
      expect(link?.getAttribute("href")).toBe(destination);
    });
  }

  it("directs every email action to the official Outlook address", () => {
    const emails = Array.from(page.querySelectorAll('a[href^="mailto:"]'));
    expect(emails.length).toBeGreaterThan(0);
    expect(emails.map((link) => link.getAttribute("href"))).toEqual(
      emails.map(() => "mailto:aetheris.technology@outlook.com"),
    );
  });
});
