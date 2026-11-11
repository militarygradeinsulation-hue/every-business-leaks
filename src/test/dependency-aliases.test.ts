import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const config = readFileSync(resolve(process.cwd(), "vite.config.ts"), "utf8");
const aliases = Array.from(
  config.matchAll(/"(entities\/[^\"]+)": path\.resolve\(configDir, "([^\"]+)"\)/g),
  ([, name, target]) => ({ name: name ?? "", target: target ?? "" }),
);

describe("Email parser dependency resolution", () => {
  it.each([
    "entities/lib/decode.js",
    "entities/lib/encode.js",
    "entities/lib/escape.js",
    "entities/decode",
    "entities/encode",
    "entities/escape",
  ])("resolves %s to an existing ESM entry before the root alias", (name) => {
    const alias = aliases.find((entry) => entry.name === name);
    expect(alias).toBeDefined();
    if (!alias) return;
    expect(alias.target).toContain("/lib/esm/");
    expect(existsSync(resolve(process.cwd(), alias.target))).toBe(true);
    expect(config.indexOf(`"${name}":`)).toBeLessThan(config.indexOf("        entities:"));
  });
});