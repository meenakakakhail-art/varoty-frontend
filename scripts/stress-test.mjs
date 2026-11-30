#!/usr/bin/env node
import { spawn } from "node:child_process";
import net from "node:net";
import assert from "node:assert/strict";

const CONCURRENCY = Number(process.env.STRESS_CONCURRENCY || 50);
const TOTAL_REQUESTS = Number(process.env.STRESS_REQUESTS || 300);
const WAVE_COUNT = Number(process.env.STRESS_WAVES || 3);
const WAVE_SIZE = Number(process.env.STRESS_WAVE_SIZE || 60);

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      srv.close(() => resolve(addr.port));
    });
  });
}

async function waitForServer(getBaseUrl, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs;
  let lastErr = null;
  while (Date.now() < deadline) {
    const url = typeof getBaseUrl === "function" ? getBaseUrl() : getBaseUrl;
    try {
      const res = await fetch(`${url}/`, { signal: AbortSignal.timeout(5000) });
      if (res.status > 0) return;
    } catch (err) {
      lastErr = err;
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Server at ${typeof getBaseUrl === "function" ? getBaseUrl() : getBaseUrl} did not become ready within ${timeoutMs}ms (last error: ${lastErr?.message || lastErr})`);
}

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[idx];
}

async function runBatch(baseUrl, paths, total, concurrency) {
  const latencies = [];
  const statusCounts = new Map();
  let errors = 0;
  let nextIdx = 0;

  const startedAt = performance.now();

  async function worker() {
    while (true) {
      const i = nextIdx++;
      if (i >= total) break;
      const targetPath = paths[i % paths.length];
      const reqStart = performance.now();
      try {
        const res = await fetch(`${baseUrl}${targetPath}`, {
          signal: AbortSignal.timeout(10_000),
        });
        await res.arrayBuffer();
        const elapsed = performance.now() - reqStart;
        latencies.push(elapsed);
        statusCounts.set(res.status, (statusCounts.get(res.status) || 0) + 1);
      } catch {
        errors += 1;
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  const totalTimeMs = performance.now() - startedAt;
  latencies.sort((a, b) => a - b);

  return {
    total,
    errors,
    totalTimeMs,
    rps: (total / (totalTimeMs / 1000)).toFixed(1),
    statusCounts: Object.fromEntries(statusCounts),
    minMs: (latencies[0] || 0).toFixed(2),
    avgMs: (latencies.reduce((a, b) => a + b, 0) / Math.max(1, latencies.length)).toFixed(2),
    p50Ms: percentile(latencies, 50).toFixed(2),
    p95Ms: percentile(latencies, 95).toFixed(2),
    p99Ms: percentile(latencies, 99).toFixed(2),
    maxMs: (latencies[latencies.length - 1] || 0).toFixed(2),
  };
}

async function verifySecurity(baseUrl) {
  console.log("\n[1/4] Verifying Security Headers & Route Hardening...");

  const homeRes = await fetch(`${baseUrl}/`);
  assert.equal(homeRes.status, 200, "Home route should return 200");
  assert.equal(homeRes.headers.get("x-content-type-options"), "nosniff");
  assert.equal(homeRes.headers.get("x-frame-options"), "DENY");
  assert.equal(homeRes.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
  assert.ok(homeRes.headers.get("permissions-policy"), "Permissions-Policy header missing");
  assert.equal(homeRes.headers.get("cross-origin-opener-policy"), "same-origin");

  const oldAdminRes = await fetch(`${baseUrl}/admin`);
  assert.notEqual(oldAdminRes.status, 200, "/admin should not return 200");

  const newAdminRes = await fetch(`${baseUrl}/234admin234/login`);
  assert.equal(newAdminRes.status, 200, "/234admin234/login should return 200");
  assert.match(newAdminRes.headers.get("x-robots-tag") || "", /noindex/);
  assert.match(newAdminRes.headers.get("cache-control") || "", /no-store/);

  const robotsRes = await fetch(`${baseUrl}/robots.txt`);
  const robotsTxt = await robotsRes.text();
  assert.match(robotsTxt, /Disallow:\s*\/234admin234/);
  assert.match(robotsTxt, /Disallow:\s*\/admin/);

  console.log("  PASS: All security headers, /admin removal, and /234admin234 protections verified.");
}

async function verifyRateLimit(baseUrl) {
  console.log("\n[4/4] Verifying Rate Limiter on Admin POST Endpoints...");
  let got429 = false;
  for (let i = 0; i < 35; i++) {
    const res = await fetch(`${baseUrl}/234admin234/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    });
    if (res.status === 429) {
      got429 = true;
      assert.ok(res.headers.get("retry-after"), "429 response must include Retry-After");
      break;
    }
  }
  assert.ok(got429, "Rate limiter should trigger 429 after exceeding RATE_LIMIT_MAX");
  console.log("  PASS: Rate limiter triggered HTTP 429 with Retry-After header.");
}

async function main() {
  const externalUrl = process.env.STRESS_TARGET_URL;
  let serverProc = null;
  let baseUrl = externalUrl;

  if (!baseUrl) {
    const port = await getFreePort();
    baseUrl = `http://127.0.0.1:${port}`;
    console.log(`Starting Vite server (requested ${baseUrl})...`);
    serverProc = spawn(
      process.execPath,
      ["node_modules/vite/bin/vite.js", "dev", "--port", String(port), "--host", "127.0.0.1"],
      {
        env: {
          ...process.env,
          PORT: String(port),
          RATE_LIMIT_MAX: "25",
        },
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    serverProc.stdout.on("data", (d) => {
      const msg = d.toString();
      process.stdout.write(`[vite] ${msg}`);
      const match = msg.match(/https?:\/\/(?:127\.0\.0\.1|localhost):(\d+)/);
      if (match) {
        baseUrl = `http://127.0.0.1:${match[1]}`;
      }
    });
    serverProc.stderr.on("data", (d) => {
      process.stderr.write(`[vite-err] ${d.toString()}`);
    });
    serverProc.on("exit", (code, signal) => {
      console.error(`[vite-exit] code=${code} signal=${signal}`);
    });
  }

  try {
    await waitForServer(() => baseUrl);

    await verifySecurity(baseUrl);

    console.log(`\n[2/4] Running Concurrent Load Test (${TOTAL_REQUESTS} requests @ concurrency ${CONCURRENCY})...`);
    const loadStats = await runBatch(
      baseUrl,
      ["/", "/shop", "/about", "/contact", "/234admin234/login"],
      TOTAL_REQUESTS,
      CONCURRENCY,
    );
    console.log("  Results:", JSON.stringify(loadStats, null, 2));
    assert.equal(loadStats.errors, 0, "Load test should have 0 network errors");
    const serverErrors = Object.entries(loadStats.statusCounts)
      .filter(([code]) => Number(code) >= 500)
      .reduce((acc, [, count]) => acc + count, 0);
    assert.equal(serverErrors, 0, "Load test should have 0 5xx responses");

    console.log(`\n[3/4] Running ${WAVE_COUNT}-Wave Burst & 404 Resilience Test (${WAVE_SIZE} req/wave)...`);
    for (let w = 1; w <= WAVE_COUNT; w++) {
      const waveStats = await runBatch(
        baseUrl,
        ["/", "/non-existent-route-stress-check", "/admin", "/shop"],
        WAVE_SIZE,
        WAVE_SIZE,
      );
      const wave5xx = Object.entries(waveStats.statusCounts)
        .filter(([code]) => Number(code) >= 500)
        .reduce((acc, [, count]) => acc + count, 0);
      console.log(
        `  Wave ${w}: ${waveStats.rps} req/s | p95=${waveStats.p95Ms}ms | statuses=${JSON.stringify(waveStats.statusCounts)}`,
      );
      assert.equal(waveStats.errors, 0, `Wave ${w} had network errors`);
      assert.equal(wave5xx, 0, `Wave ${w} had 5xx errors`);
    }

    await verifyRateLimit(baseUrl);

    console.log("\nALL STRESS & SECURITY TESTS PASSED.");
  } finally {
    if (serverProc) {
      serverProc.kill("SIGTERM");
    }
  }
}

main().catch((err) => {
  console.error("\nSTRESS TEST FAILED:", err);
  process.exit(1);
});

