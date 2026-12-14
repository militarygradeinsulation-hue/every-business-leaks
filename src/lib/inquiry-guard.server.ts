// Bound requests before decoding, including submissions without Content-Length.
const maxBytes = 24 * 1024;
export async function readForm(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return new URLSearchParams();
  const decoder = new TextDecoder();
  let body = "",
    bytes = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > maxBytes) {
      await reader.cancel();
      return null;
    }
    body += decoder.decode(value, { stream: true });
  }
  return new URLSearchParams(body + decoder.decode());
}

// Supplement the email provider's limits with a short per-worker burst limit.
const windows = new Map<string, { count: number; until: number }>();
export function tooFrequent(ip: string | null) {
  if (!ip) return false;
  const now = Date.now();
  for (const [key, value] of windows) {
    if (now >= value.until) windows.delete(key);
  }
  const window = windows.get(ip);
  if (window) return ++window.count > 4;
  if (windows.size < 2048) windows.set(ip, { count: 1, until: now + 600_000 });
  return false;
}
