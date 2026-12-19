import { describe, expect, it } from "vitest";
import { marketingDocument } from "@/site/forensics/pages.server";
import { llmsTxt } from "@/site/forensics/llms.server";
import { entity } from "@/site/forensics/content";

const html = async (p: string) => (await marketingDocument(p).text());
const graph = (h: string) => JSON.parse(h.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)![1])["@graph"] as Record<string, unknown>[];

describe("entity kit", () => {
  it("publishes the Q&A entity page with the exact strings and one Person id", async () => {
    const h = await html("/who-is-joseph-toney");
    for (const s of [entity.title, entity.who, entity.inventor, entity.proof]) expect(h).toContain(s);
    const g = graph(h);
    const p = g.find(n => n["@type"] === "Person")!;
    expect(p["@id"]).toBe("https://josephtoneymsbaibm.com/#person");
    expect(p["jobTitle"]).toBe("Business Forensic Architect");
    expect(g.some(n => n["@type"] === "FAQPage")).toBe(true);
    expect(g.some(n => n["@type"] === "ScholarlyArticle")).toBe(true);
  });
  it("uses the same Person id on the homepage and drops retired claims", async () => {
    const h = await html("/");
    expect(graph(h).find(n => n["@type"] === "Person" && n["name"] === "Joseph Toney")?.["@id"]).toBe("https://josephtoneymsbaibm.com/#person");
    for (const bad of ["3,000", "Chaos Theory", "Quantum Brain", "135 IQ", "INFJ", "900 more"]) expect(h).not.toContain(bad);
  });
  it("redirects the retired term and lists the founder in llms.txt", async () => {
    const r = marketingDocument("/learn/chaos-theory-forensics");
    expect(r.status).toBe(301);
    expect(r.headers.get("Location")).toBe("/learn/business-forensics");
    expect(llmsTxt).toContain(entity.who);
    expect(llmsTxt).toContain("/who-is-joseph-toney");
  });
});
