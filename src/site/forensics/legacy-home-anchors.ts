// These historical homepage anchors still exist on the classic design but
// not on the red landing release. Leave all red and unknown anchors alone.
export const legacyHomeAnchors = [
  "speed", "scan", "exposure", "audit", "leadership", "contact",
  "questions", "demo", "investigation",
] as const;

export function legacyHomeLinks(html: string): string {
  const anchors = new Set<string>(legacyHomeAnchors);
  return html.replace(/(<a\b[^>]*?\shref=")\/#([a-z0-9-]+)"/gi, (link, prefix, id) =>
    anchors.has(id) ? prefix + "/?design=classic#" + id + '"' : link,
  );
}

// Fragments never reach the server. Repair old bookmarked links in the
// browser before the red bundle initializes, preserving campaign parameters.
export const legacyHomeRedirectScript = '<script>(function(){' +
  'var url=new URL(window.location.href);' +
  'var design=url.searchParams.get("design");' +
  'if(url.pathname==="/"&&design!=="classic"&&design!=="public"&&' +
  JSON.stringify(legacyHomeAnchors) + '.indexOf(url.hash.slice(1))!==-1){' +
  'url.searchParams.set("design","classic");window.location.replace(url.href);}' +
  '})();</script>';
