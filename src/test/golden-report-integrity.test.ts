import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Byte-for-byte verification against the original, previously published
 * Mindprint Golden Report files. Git blob SHAs are content-addressed hashes.
 * This tests source fidelity, not whether the modeled financial claims are true.
 */
const ORIGINAL_FILES: Record<string, string> = {
  "stay-dry-roofing.pdf": "1b7fc1acafb17b3badc6d7e4807402f66e734a7d",
  "joe-degrandis.pdf": "705777eb0ec2154c5b34a044d7f88de9fdf0388e",
  "joe-ciuni.pdf": "0b1105dbac03b23c267680b85b54e82de679d8ae",
  "hamida-architects.pdf": "2b355cdef9c57261d005f327cc3643f811ed4239",
  "stay-dry-roofing-cover.jpg": "0f5f1a175137b7e8f35783470069b0074de923f4",
  "joe-degrandis-cover.jpg": "690dc14d13b020fed6f6195218e9cd27c07ee8c2",
  "joe-ciuni-cover.jpg": "f346ff5044153bededb4c24e058412f2716af8c7",
  "hamida-architects-cover.jpg": "38707b17a7652b5f7d5596720f5200c6f19f1249",
};

function gitBlobSha(data: Buffer): string {
  return createHash("sha1").update(`blob ${data.length}\0`).update(data).digest("hex");
}

describe("Self-hosted original Golden Reports", () => {
  it.each(Object.entries(ORIGINAL_FILES))("preserves %s without changing its source bytes", (name, expectedSha) => {
    const bytes = readFileSync(resolve(process.cwd(), "public/golden-reports", name));
    expect(gitBlobSha(bytes)).toBe(expectedSha);
    if (name.endsWith(".pdf")) {
      expect(bytes.subarray(0, 5).toString("ascii")).toBe("%PDF-");
    } else {
      expect(bytes.subarray(0, 3).toString("hex")).toBe("ffd8ff");
    }
  });
});
