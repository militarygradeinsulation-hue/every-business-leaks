/** Turns the copper palette of the current stylesheets into the red, black and bone palette. */
function toHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    l = (max + min) / 2,
    d = max - min;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}

function toRgb(h: number, s: number, l: number): [number, number, number] {
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return [f(0), f(8), f(4)];
}

/** Only copper, amber and brown move. White, gray, black, green and near-white paper stay. */
export function recolorRgb(r: number, g: number, b: number): [number, number, number] {
  const [h, s, l] = toHsl(r, g, b);
  if (h < 6 || h > 54 || s < 0.14 || l > 0.93) return [r, g, b];
  if (l < 0.22) {
    const v = Math.round(255 * l * 0.6);
    return [v, v, v];
  }
  if (l > 0.62) return toRgb(4, Math.min(s, 0.95), Math.min(l, 0.71));
  return toRgb(3, Math.max(s, 0.85), l * 0.95);
}

const hex = (n: number) => n.toString(16).padStart(2, "0");

export function recolorCss(css: string): string {
  return css
    .replace(/#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![0-9a-z_-])/gi, (whole, raw: string) => {
      const full = raw.length < 5 ? [...raw].map((c) => c + c).join("") : raw;
      const at = (i: number) => parseInt(full.slice(i, i + 2), 16);
      const before = [at(0), at(2), at(4)] as const;
      const after = recolorRgb(...before);
      if (after.every((v, i) => v === before[i])) return whole;
      return "#" + after.map(hex).join("") + full.slice(6);
    })
    .replace(
      /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/g,
      (whole, r: string, g: string, b: string) =>
        whole.slice(0, whole.indexOf("(") + 1) + recolorRgb(+r, +g, +b).join(", "),
    )
    .replace(/url\((?!["']?(?:data:|https?:|\/|#))(["']?)([^)"']+)\1\)/g, "url(/forensics/$2)");
}
