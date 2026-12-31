import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { handlePortalRequest } from "./lib/portal-access.server";
import { auditPayment } from "./lib/audit-payment.server";
import { designExit, designResponse, designGate, designArtwork } from "./site/forensics/private-design.server";
import { styleResponse, styleRoute } from "./site/forensics/dissolve.server";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

// Hosting compresses every response at the edge. Never compress a body (gzip, brotli,
// CompressionStream) or set content-encoding here or in a server route: the body gets encoded
// twice and renders garbled.
export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const url = new URL(request.url);
      if (url.pathname.replace(/\/$/, "") === "/private-design") return designGate(request);
      if (url.pathname === "/__design/artwork") return designArtwork(request);
      if (url.pathname === "/__design/exit") return designExit(request);
      const styled = await styleRoute(request);
      if (styled) return styled;
      // The public Portal option opens the existing Aetheris login. Do not
      // forward query strings, credentials or form bodies to the other origin.
      if (url.pathname.replace(/\/$/, "") === "/portal" &&
          ["GET", "HEAD", "POST"].includes(request.method)) {
        return new Response(null, {status: request.method === "POST" ? 303 : 302, headers: {
          Location: "https://aetheris.technology/portal",
          "Cache-Control": "private, no-store",
          "Referrer-Policy": "no-referrer",
          "X-Robots-Tag": "noindex, nofollow",
        }});
      }
      // Retain the existing protected legacy logout and reject unsupported methods.
      const portalResponse = await handlePortalRequest(request, env);
      if (portalResponse) return portalResponse;
      // Older copies used this site as the host for Mindprint's read-only shares.
      // The Mindprint server still enforces token expiry, revocation and audience.
      if ((request.method === "GET" || request.method === "HEAD") &&
          /^\/shared-intel\/[A-Za-z0-9._~-]+\/?$/.test(url.pathname)) {
        return new Response(null,{status:302,headers:{
          Location:"https://mindsteal.lovable.app"+url.pathname+url.search,
          "Cache-Control":"private, no-store","Referrer-Policy":"no-referrer"
        }});
      }
      if (request.method === "GET" && url.pathname.replace(/\/$/, "") === "/audit-payment") return await styleResponse(request, auditPayment(request, env));
      if (request.method === "GET" && url.pathname.replace(/\/$/, "") === "/archive") return new Response(null, {status:301,headers:{Location:"/work"}});
      if (request.method === "GET" && url.pathname === "/forensics/sample-audit.pdf") return new Response(null, {status:301,headers:{Location:"/sample-audit"}});
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await styleResponse(
        request,
        await designResponse(request, await normalizeCatastrophicSsrResponse(response)),
      );
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};

