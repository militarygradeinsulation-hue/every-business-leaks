// Sends the morning digest to Aetheris Command as one task. Skips quietly when no secret is set.
import { createHmac } from "node:crypto";
import type { Card } from "./response-index";
import { readJson, today } from "./lib";

type Hit = { title: string; url: string };
export function digestEvent(day: string, hits: Hit[], cards: Card[]) {
  const fresh = cards
    .filter((c) => c.checked === day)
    .sort((a, b) => a.score - b.score)
    .slice(0, 5);
  if (!hits.length && !fresh.length) return null;
  const lines = [
    ...(hits.length ? ["Questions to answer. Edit each draft, then post it yourself:"] : []),
    ...hits.slice(0, 15).map((h, i) => `${i + 1}. ${h.title.slice(0, 110)} ${h.url.slice(0, 130)}`),
    ...(fresh.length ? ["", "Lowest response scores:"] : []),
    ...fresh.map(
      (c) =>
        `- ${c.name.slice(0, 80)} (${c.score}/100): ${(c.gaps[0] ?? "No gap found").slice(0, 100)}`,
    ),
  ];
  return {
    source: "radar",
    kind: "radar.digest",
    key: "digest:" + day,
    title: hits.length
      ? `Answer ${hits.length} contractor questions`
      : "Review new response scores",
    summary: lines.join("\n").slice(0, 4000),
    url: "https://github.com/militarygradeinsulation-hue/every-business-leaks/issues",
  };
}

if (import.meta.main) {
  const secret = process.env["COMMAND_INTAKE_SECRET"];
  const event = digestEvent(
    today(),
    readJson<{ hits: Hit[] }>(`questions/${today()}.json`, { hits: [] }).hits,
    Object.values(readJson<Record<string, Card>>("index/cards.json", {})),
  );
  if (!secret || secret.length < 32)
    console.log("Command is not connected. Add the COMMAND_INTAKE_SECRET repository secret.");
  else if (!event) console.log("Nothing new to send.");
  else {
    const raw = JSON.stringify(event);
    const timestamp = String(Date.now());
    const res = await fetch("https://aetheriscommand.lovable.app/api/aetheris-systems", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
      headers: {
        "content-type": "application/json",
        "x-aetheris-timestamp": timestamp,
        "x-aetheris-signature": createHmac("sha256", secret)
          .update(timestamp + "." + raw)
          .digest("hex"),
      },
      body: raw,
    });
    if (!res.ok) throw new Error("Command refused the digest: HTTP " + res.status);
    console.log("Digest sent to Command.");
  }
}
