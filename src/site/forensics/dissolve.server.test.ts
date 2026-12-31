import { afterEach, describe, expect, it } from "vitest";
import {
  PUBLIC_STYLE,
  dissolveHtml,
  siteStyle,
  styleCodeMatches,
  styleResponse,
  styleRoute,
} from "./dissolve.server";
import { recolorRgb } from "./dissolve-recolor";
import { marketingDocument } from "./pages.server";

const base = "https://businessforensics.tech";
const pages = ["/", "/work", "/podcast", "/calculator", "/margin-leak-audit", "/audit-intake"];
const hrefs = (html: string) =>
  new Set([...html.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)].map((m) => m[1]!));
const names = (html: string) =>
  [...html.matchAll(/<(?:input|select|textarea)\b[^>]*?\sname="([^"]+)"/g)]
    .map((m) => m[1]!)
    .sort();
const post = (body: string, origin = base) =>
  new Request(base + "/style", {
    method: "POST",
    headers: { origin, "content-type": "application/x-www-form-urlencoded" },
    body,
  });

afterEach(() => {
  delete process.env["STYLE_SWITCH_CODE"];
  delete process.env["SITE_STYLE"];
});

describe("dissolve style", () => {
  it("keeps the current style for the public", () => {
    expect(PUBLIC_STYLE).toBe("classic");
    expect(siteStyle(new Request(base + "/"))).toBe("classic");
    expect(
      siteStyle(new Request(base + "/", { headers: { cookie: "aetheris-site-style=forged" } })),
    ).toBe("classic");
  });

  it("keeps every link and form field on each page", async () => {
    for (const path of pages) {
      const before = await marketingDocument(path).text();
      const after = dissolveHtml(before, path, false);
      expect(after, path).toContain('<html class="ds"');
      const kept = hrefs(after);
      expect(
        [...hrefs(before)].filter((h) => !kept.has(h)),
        path,
      ).toEqual([]);
      expect(names(after), path).toEqual(names(before));
    }
  });

  it("does not touch a page without the cookie and marks a preview private", async () => {
    process.env["STYLE_SWITCH_CODE"] = "TEST-CODE";
    const before = await marketingDocument("/").text();
    const plain = await styleResponse(new Request(base + "/"), marketingDocument("/"));
    expect(await plain.text()).toBe(before);
    const set = (await styleRoute(post("code=test-code")))!;
    expect(set.status).toBe(303);
    const cookie = set.headers.get("set-cookie")!.split(";")[0]!;
    const preview = await styleResponse(
      new Request(base + "/", { headers: { cookie } }),
      marketingDocument("/"),
    );
    expect(preview.headers.get("cache-control")).toContain("no-store");
    expect(preview.headers.get("x-robots-tag")).toContain("noindex");
    expect(await preview.text()).toContain("Switch back");
  });

  it("refuses a wrong code and a request from another site", async () => {
    process.env["STYLE_SWITCH_CODE"] = "TEST-CODE";
    expect(styleCodeMatches("nope")).toBe(false);
    expect((await styleRoute(post("code=nope")))!.status).toBe(401);
    expect((await styleRoute(post("code=TEST-CODE", "https://evil.example")))!.status).toBe(403);
  });

  it("accepts the live site when the hosting proxy changes the origin", async () => {
    process.env["STYLE_SWITCH_CODE"] = "TEST-CODE";
    const send = (site: string) =>
      styleRoute(
        new Request("http://worker.internal/style", {
          method: "POST",
          headers: { origin: "http://worker.internal:8080", "sec-fetch-site": site },
          body: "code=TEST-CODE",
        }),
      );
    expect((await send("same-origin"))!.status).toBe(303);
    expect((await send("cross-site"))!.status).toBe(403);
  });

  it("can become the public style with one setting", async () => {
    process.env["SITE_STYLE"] = "dissolve";
    const res = await styleResponse(new Request(base + "/"), marketingDocument("/"));
    expect(res.headers.get("x-robots-tag") || "").not.toContain("noindex");
    expect(await res.text()).not.toContain("ds-switch");
  });

  it("turns copper to red and leaves neutral colors", () => {
    const [r, g, b] = recolorRgb(255, 112, 40);
    expect(r).toBeGreaterThan(g * 2);
    expect(r).toBeGreaterThan(b * 2);
    expect(recolorRgb(128, 128, 128)).toEqual([128, 128, 128]);
  });
});
