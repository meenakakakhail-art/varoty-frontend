import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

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

type RateBucket = { count: number; resetAt: number };

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_BUCKETS = 5_000;
const rateBuckets = new Map<string, RateBucket>();

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return request.headers.get("cf-connecting-ip") || request.headers.get("x-real-ip") || "unknown";
}

function isRateLimited(request: Request, pathname: string): { limited: boolean; retryAfterSec: number } {
  const isProtectedPost =
    pathname.startsWith("/_serverFn") ||
    (request.method === "POST" && pathname.startsWith("/234admin234"));
  if (!isProtectedPost) return { limited: false, retryAfterSec: 0 };

  const maxPerWindow = Number(process.env["RATE_LIMIT_MAX"] || 120);
  if (!Number.isFinite(maxPerWindow) || maxPerWindow <= 0) {
    return { limited: false, retryAfterSec: 0 };
  }

  const now = Date.now();
  const key = `${getClientIp(request)}:${pathname.startsWith("/_serverFn") ? "fn" : "admin"}`;
  const existing = rateBuckets.get(key);

  if (!existing || existing.resetAt <= now) {
    if (rateBuckets.size >= RATE_MAX_BUCKETS) {
      for (const [k, v] of rateBuckets) {
        if (v.resetAt <= now) rateBuckets.delete(k);
        if (rateBuckets.size < RATE_MAX_BUCKETS) break;
      }
      if (rateBuckets.size >= RATE_MAX_BUCKETS) {
        const firstKey = rateBuckets.keys().next().value;
        if (firstKey) rateBuckets.delete(firstKey);
      }
    }
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return { limited: false, retryAfterSec: 0 };
  }

  existing.count += 1;
  if (existing.count > maxPerWindow) {
    return { limited: true, retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)) };
  }
  return { limited: false, retryAfterSec: 0 };
}

function withSecurityHeaders(response: Response, request: Request, pathname: string, durationMs: number): Response {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  headers.set("X-DNS-Prefetch-Control", "off");
  headers.set("Cross-Origin-Opener-Policy", "same-origin");
  headers.set("X-Response-Time", `${durationMs.toFixed(1)}ms`);

  if (request.url.startsWith("https://") || request.headers.get("x-forwarded-proto") === "https") {
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }

  if (pathname.startsWith("/234admin234")) {
    headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
    headers.set("Pragma", "no-cache");
  } else if (pathname.startsWith("/assets/")) {
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
  } else if (
    request.method === "GET" &&
    response.status === 200 &&
    !pathname.startsWith("/_serverFn") &&
    !pathname.startsWith("/checkout") &&
    !pathname.startsWith("/cart") &&
    !pathname.startsWith("/account")
  ) {
    headers.set("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    const start = performance.now();
    const url = new URL(request.url);
    const pathname = url.pathname;

    const rate = isRateLimited(request, pathname);
    if (rate.limited) {
      return withSecurityHeaders(
        new Response(JSON.stringify({ error: "Too Many Requests" }), {
          status: 429,
          headers: {
            "content-type": "application/json; charset=utf-8",
            "Retry-After": String(rate.retryAfterSec),
          },
        }),
        request,
        pathname,
        performance.now() - start,
      );
    }

    try {
      const handler = await getServerEntry();
      const rawResponse = await handler.fetch(request, env, ctx);
      const normalized = await normalizeCatastrophicSsrResponse(rawResponse);
      return withSecurityHeaders(normalized, request, pathname, performance.now() - start);
    } catch (error) {
      console.error(error);
      const errResp = new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
      return withSecurityHeaders(errResp, request, pathname, performance.now() - start);
    }
  },
};
