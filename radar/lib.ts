// Shared helpers for the free Aetheris lead radar. No paid APIs, no AI calls.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname } from "node:path";

export const UA = "AetherisResponseIndex/1.0 (+https://businessforensics.tech/response-index)";
export const DATA = process.env["RADAR_DATA"] ?? "radar-data";

export async function get(
  url: string,
  ms = 12000,
): Promise<{ status: number; text: string; ms: number; url: string }> {
  const started = Date.now();
  try {
    const res = await fetch(url, {
      headers: { "user-agent": UA, accept: "*/*" },
      redirect: "follow",
      signal: AbortSignal.timeout(ms),
    });
    const text = (await res.text()).slice(0, 600_000);
    return { status: res.status, text, ms: Date.now() - started, url: res.url };
  } catch {
    return { status: 0, text: "", ms: Date.now() - started, url };
  }
}

// Minimal robots.txt check for the "*" group and our agent.
const robotsCache = new Map<string, string[]>();
export async function allowed(url: string): Promise<boolean> {
  const u = new URL(url);
  if (!robotsCache.has(u.origin)) {
    const r = await get(u.origin + "/robots.txt", 6000);
    const rules: string[] = [];
    let applies = false;
    for (const raw of r.status === 200 ? r.text.split(/\r?\n/) : []) {
      const line = (raw.split("#")[0] ?? "").trim();
      const [k = "", ...rest] = line.split(":");
      const v = rest.join(":").trim();
      if (/^user-agent$/i.test(k)) applies = v === "*" || /aetheris/i.test(v);
      else if (applies && /^disallow$/i.test(k) && v) rules.push(v);
    }
    robotsCache.set(u.origin, rules);
  }
  return !robotsCache.get(u.origin)!.some((p) => u.pathname.startsWith(p));
}

export function readJson<T>(path: string, fallback: T): T {
  const full = `${DATA}/${path}`;
  return existsSync(full) ? (JSON.parse(readFileSync(full, "utf8")) as T) : fallback;
}
export function writeJson(path: string, value: unknown) {
  const full = `${DATA}/${path}`;
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, JSON.stringify(value, null, 2) + "\n");
}

export const decode = (s: string) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&amp;/g, "&");
export const strip = (html: string) =>
  decode(html)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
export const today = () => new Date().toISOString().slice(0, 10);
