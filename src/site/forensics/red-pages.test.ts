import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { marketingDocument } from "./pages.server";
import { redResourceStylesheet } from "./red-pages.server";
import { redHomeDocument } from "./red-home.server";

const routes = ["/margin-leak-audit","/sample-audit","/calculator","/owner-score","/leak-ledger","/security","/work","/learn","/industries","/podcast","/ai-setup-audit","/combined-ai-audit","/enterprise-training","/founder-training","/strategic-advisory","/audit-intake","/audit-payment?type=business","/learn/business-forensics","/industries/hvac"];
describe("Aetheris Red resource theme",()=>{
  it.each(routes)("applies the same complete theme to %s",async path=>{
    const response=marketingDocument(path);
    expect(response.status).toBe(200);
    const page=await response.text();
    const doc = new DOMParser().parseFromString(page,"text/html");
    expect(doc.body.classList.contains("red-resource")).toBe(true);
    expect(doc.querySelector('link[href="'+redResourceStylesheet+'"]')).not.toBeNull();
    expect(doc.querySelector('link[href="/forensics/style.css"]')).toBeNull();
    expect(doc.querySelector('header a.logo img')?.getAttribute("src")).toBe("/red-release/assets/aetheris-red-icon.svg");
    expect(doc.querySelector("header #menu")).not.toBeNull();
    expect(doc.querySelector('header a[href="/portal"]')).not.toBeNull();
    expect(doc.querySelector('link[rel="canonical"]')).not.toBeNull();
    expect(doc.querySelector('script[type="application/ld+json"]')).not.toBeNull();
    expect(doc.querySelectorAll("h1")).toHaveLength(1);
    expect(existsSync("public"+redResourceStylesheet)).toBe(true);
  });
  it("keeps the full traditional content, but with the Red theme",async()=>{
    const page=await (await redHomeDocument(new Request("https://businessforensics.tech/?design=classic"))).text();
    expect(page).toContain('class="red-resource"');
    expect(page).toContain(redResourceStylesheet);
    expect(page).toContain('id="contact"');
    expect(page).toContain('/forensics/app.js');
  });
  it("retains native forms and calculators",async()=>{
    const pod=await marketingDocument("/podcast").text();
    expect(pod).toContain('action="/podcast-guest"');
    const calc=await marketingDocument("/calculator").text();
    expect(calc).toContain('id="inputs"');
    const intake=await marketingDocument("/audit-intake").text();
    expect(intake).toContain('method="post" action="/"');
    expect(marketingDocument("/audit-intake").headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
  });
});
