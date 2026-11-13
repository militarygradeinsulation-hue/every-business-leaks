/**
 * Server-to-server PIN and session verifier for the public portfolio portal.
 * Secret DB access remains in this Supabase Edge Function, not the website.
 * This endpoint intentionally has no CORS headers; browser access is disallowed.
 * Authorization is by the four-digit PIN, with limits enforced in Postgres.
 */
const allowedActions = new Set(["issue", "verify", "revoke"]);
const goodHash = /^[a-f0-9]{64}$/;
function response(ok: boolean, status = 200): Response {
  return Response.json({ ok }, { status, headers: {
    "Cache-Control": "no-store, max-age=0",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  } });
}
Deno.serve(async (request) => {
  if (request.method !== "POST") return response(false, 405);
  if (Number(request.headers.get("content-length") || 0) > 2048) return response(false, 413);
  try {
    const data = await request.json().catch(() => null);
    if (!data || typeof data !== "object" || !allowedActions.has(data.action)) return response(false, 400);
    const action: "issue" | "verify" | "revoke" = data.action;
    if (typeof data.tokenHash !== "string" || !goodHash.test(data.tokenHash)) return response(false, 400);
    if (action === "issue" &&
      (typeof data.pin !== "string" || !/^[0-9]{4}$/.test(data.pin) ||
       typeof data.source !== "string" || !goodHash.test(data.source))) return response(false, 400);

    const url = Deno.env.get("SUPABASE_URL");
    const serviceRole = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !serviceRole) return response(false, 503);

    const endpoint = action === "issue" ? "bfl_portal_issue" : "bfl_portal_session";
    const params = action === "issue"
      ? { p_pin: data.pin, p_source: data.source, p_token_hash: data.tokenHash }
      : { p_action: action, p_token_hash: data.tokenHash };
    const result = await fetch(url.replace(/\/$/, "") + "/rest/v1/rpc/" + endpoint, {
      method: "POST",
      headers: {
        "apikey": serviceRole,
        "Authorization": "Bearer " + serviceRole,
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify(params),
      signal: AbortSignal.timeout(6500),
    });

    if (!result.ok) {
      // No sensitive database details are exposed to the caller.
      console.error("Portal database verification error:", result.status);
      return response(false, 503);
    }
    const valid = await result.json();
    return response(valid === true);
  } catch {
    return response(false, 503);
  }
});
