// Writes the morning digest as Markdown for a GitHub issue.
import { writeFileSync } from "node:fs";
import { checks, type Card } from "./response-index";
import { readJson, today } from "./lib";

const q = readJson<{
  status: string[];
  hits: {
    title: string;
    url: string;
    source: string;
    slug: string;
    excerpt: string;
    draft: string;
  }[];
}>(`questions/${today()}.json`, { status: [], hits: [] });
const cards = Object.values(readJson<Record<string, Card>>("index/cards.json", {}));
const summary = readJson<{ companies?: number; averageScore?: number }>("index/summary.json", {});
const fresh = cards.filter((c) => c.checked === today()).sort((a, b) => a.score - b.score);

const out: string[] = [`# Lead radar for ${today()}`, ""];
out.push(
  `## Questions to answer (${q.hits.length})`,
  "",
  "Owners asking for help in public. Read the post, edit the draft so it answers their exact question, then post it yourself. Do not paste the same answer twice.",
  "",
);
for (const [i, h] of q.hits.entries()) {
  out.push(
    `### ${i + 1}. [${h.title}](${h.url})`,
    `${h.source} · topic: \`${h.slug}\``,
    "",
    `> ${h.excerpt.replace(/\n/g, " ")}`,
    "",
    "<details><summary>Draft answer</summary>",
    "",
    "```",
    h.draft,
    "```",
    "</details>",
    "",
  );
}
if (!q.hits.length) out.push("No new matching posts today.", "");
out.push(
  `## Response Index (${summary.companies ?? 0} companies, average score ${summary.averageScore ?? 0}/100)`,
  "",
);
if (fresh.length) {
  out.push(
    "Checked today, lowest scores first. Good teardown and podcast candidates.",
    "",
    "| Company | Trade | Score | Biggest gap |",
    "|---|---|---|---|",
  );
  for (const c of fresh.slice(0, 15))
    out.push(`| [${c.name}](${c.website}) | ${c.trade} | ${c.score} | ${c.gaps[0] ?? "None"} |`);
  out.push("");
} else out.push("No companies checked today. The Index runs on Mondays.", "");
out.push(
  "<details><summary>Feed status</summary>",
  "",
  ...q.status.map((s) => `- ${s}`),
  "</details>",
);
out.push("", `Scoring: ${checks.map(([, p, label]) => `${label} (${p})`).join(", ")}.`);
writeFileSync(process.env.DIGEST_OUT ?? "digest.md", out.join("\n"));
console.log(out.length, "lines");
