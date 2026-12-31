import { describe, expect, it } from "vitest";
import { marketingDocument } from "@/site/forensics/pages.server";
import { entity } from "@/site/forensics/content";
import { llmsTxt } from "@/site/forensics/llms.server";

const html = async (p: string) => marketingDocument(p).text();
const graph = (h: string) =>
  JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1]!)[
    "@graph"
  ] as Record<string, unknown>[];

describe("Joseph Toney entity kit", () => {
  it("repeats the exact identity strings on the profile page and in llms.txt", async () => {
    const page = await html("/who-is-joseph-toney");
    for (const s of [entity.who, entity.hook, entity.title]) expect(page).toContain(s);
    for (const s of [entity.who, entity.inventor, entity.proof, entity.origin])
      expect(llmsTxt).toContain(s);
    expect(graph(page).some((n) => n["@type"] === "FAQPage")).toBe(true);
  });

  it("uses one Person entity shared with josephtoneymsbaibm.com", async () => {
    const person = graph(await html("/")).find(
      (n) => n["@type"] === "Person" && n["name"] === "Joseph Toney",
    )!;
    expect(person["@id"]).toBe(entity.personId);
    expect(person["jobTitle"]).toBe("Business Forensic Architect");
    expect(person["description"]).toBe(entity.personDescription);
  });

  it("drops retired claims", async () => {
    const home = await html("/");
    expect(home).not.toMatch(/3,000\+|3,000 businesses|Chaos Theory|135 IQ|INFJ|900 more/i);
    expect(home).toContain("href=\"/who-is-joseph-toney\"");
  });
});
