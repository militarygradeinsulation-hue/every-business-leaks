import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const bookingScripts = [
  "public/forensics/booking.js",
  "public/forensics/red-booking.js",
];

describe("Cal.com loading performance", () => {
  it.each(bookingScripts)("%s loads the calendar only for booking interactions", (file) => {
    const source = readFileSync(file, "utf8");

    expect(source).not.toContain("const warm=");
    expect(source).not.toContain("requestIdleCallback");
    expect(source).not.toMatch(/addEventListener\(['"]pointerdown['"]/);
    expect(source).toContain("fab.addEventListener('click',popup)");
    expect(source).toContain("io.observe(inl)");
  });
});
