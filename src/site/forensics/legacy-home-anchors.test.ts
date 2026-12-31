import { describe, expect, it, vi } from "vitest";
import { legacyHomeAnchors, legacyHomeLinks, legacyHomeRedirectScript } from "./legacy-home-anchors";
import { marketingDocument } from "./pages.server";
import { redHomeDocument, redRelease } from "./red-home.server";

const origin = "https://businessforensics.tech";

describe("legacy homepage navigation", () => {
  it("rewrites only supported root-relative anchor links", () => {
    const unchanged = '<a href="#contact">Local</a><a href="/#home">Home</a><a href="/#reports">Reports</a><a href="/#unknown">Unknown</a><a href="https://example.com/#contact">External</a><form action="/#contact"></form>';
    expect(legacyHomeLinks('<a class="btn" href="/#contact">Contact</a>' + unchanged))
      .toBe('<a class="btn" href="/?design=classic#contact">Contact</a>' + unchanged);
  });

  it("all redirected anchors resolve to the retained classic page", async () => {
    const html = await marketingDocument("/").text();
    const classic = new DOMParser().parseFromString(html, "text/html");
    for (const anchor of legacyHomeAnchors) expect(classic.getElementById(anchor), anchor).toBeTruthy();
  });

  it.each(["/", "/margin-leak-audit", "/owner-score", "/audit-intake", "/podcast"])(
    "repairs links on %s without altering form actions", async (path) => {
      const response = await marketingDocument(path);
      expect(response.status).toBe(200);
      const doc = new DOMParser().parseFromString(await response.text(), "text/html");
      for (const anchor of legacyHomeAnchors) {
        expect(doc.querySelector('a[href="/#' + anchor + '"]')).toBeNull();
      }
      if (path === "/") {
        expect(doc.querySelector('a[href="/?design=classic#speed"]')).toBeTruthy();
      } else {
        expect(doc.querySelector('a[href="/?design=classic#speed"]')).toBeNull();
        expect(doc.querySelector('a[href="/?design=classic#contact"]')).toBeTruthy();
        expect(doc.body.classList.contains("red-resource")).toBe(true);
      }
      expect(doc.querySelector('a[href="/?design=classic#contact"], a[href="#contact"]')).toBeTruthy();
    },
  );

  it("installs the redirect on red only, ahead of the bundle", async () => {
    const red = await (await redHomeDocument(new Request(origin + "/"))).text();
    expect(red.indexOf(legacyHomeRedirectScript)).toBeGreaterThan(0);
    expect(red.indexOf(legacyHomeRedirectScript)).toBeLessThan(red.indexOf(redRelease.script));
    const classic = await (await redHomeDocument(new Request(origin + "/?design=classic"))).text();
    expect(classic).not.toContain(legacyHomeRedirectScript);
  });

  it.each([
    ["/#speed", "/?design=classic#speed"],
    ["/?utm_source=linkedin#contact", "/?utm_source=linkedin&design=classic#contact"],
    ["/#audit", "/?design=classic#audit"],
    ["/#reports", null],
    ["/#unknown", null],
    ["/?design=classic#audit", null],
    ["/?design=public#contact", null],
    ["/owner-score#contact", null],
    ["/", null],
  ])("handles old bookmarks without breaking current navigation: %s", (path, target) => {
    const replace = vi.fn();
    const script = legacyHomeRedirectScript.replace(/^<script>|<\/script>$/g, "");
    new Function("window", script)({ location: { href: origin + path, replace } });
    if (target) expect(replace).toHaveBeenCalledExactlyOnceWith(origin + target);
    else expect(replace).not.toHaveBeenCalled();
  });
});
