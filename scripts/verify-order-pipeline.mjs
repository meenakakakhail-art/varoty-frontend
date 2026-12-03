#!/usr/bin/env node
import http from "node:http";
import net from "node:net";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { createServer } from "vite";
import { toJSON, fromJSON } from "seroval";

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

async function waitForServer(baseUrl, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${baseUrl}/`, { signal: AbortSignal.timeout(4000) });
      if (res.status > 0) return;
    } catch {
      // Wait for Vite ready
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Server at ${baseUrl} did not become ready`);
}

async function main() {
  const received = [];

  // 1. Start local mock WhatsApp gateway webhook
  const webhookServer = http.createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      received.push(JSON.parse(body));
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true }));
    });
  });

  await new Promise((resolve) => webhookServer.listen(0, "127.0.0.1", resolve));
  const { port: webhookPort } = webhookServer.address();
  const webhookUrl = `http://127.0.0.1:${webhookPort}/whatsapp`;

  const vitePort = await getFreePort();
  const baseUrl = `http://127.0.0.1:${vitePort}`;

  // Use Vite SSR loader briefly to get formatter functions
  const viteLoader = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
  });
  const waSvc = await viteLoader.ssrLoadModule("/src/lib/whatsapp-service.ts");
  await viteLoader.close();

  const serverProc = spawn(
    process.execPath,
    ["node_modules/vite/bin/vite.js", "dev", "--port", String(vitePort), "--host", "127.0.0.1"],
    {
      env: {
        ...process.env,
        WHATSAPP_WEBHOOK_URL: webhookUrl,
        STORE_OWNER_WHATSAPP: "+923160232011",
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  serverProc.stderr.on("data", (d) => process.stderr.write(`[vite-err] ${d}`));
  serverProc.stdout.on("data", (d) => {
    const s = d.toString();
    if (s.includes("Error") || s.includes("error")) process.stdout.write(`[vite] ${s}`);
  });

  try {
    await waitForServer(baseUrl);

    // Fetch the compiled client module from the running Vite dev server to get its registered serverFn ID
    const fnModuleRes = await fetch(`${baseUrl}/src/lib/orders.functions.ts`);
    const fnModuleSrc = await fnModuleRes.text();
    const match = fnModuleSrc.match(/createClientRpc\(["']([^"']+)["']\)/) || fnModuleSrc.match(/\/_serverFn\/([A-Za-z0-9_=-]+)/);
    assert.ok(match, "Could not locate registered serverFn ID in compiled orders.functions.ts");
    const serverFnUrl = `/_serverFn/${match[1]}`;

    const sampleOrder = {
      orderNumber: "VAR-987654",
      orderDate: "Dec 3, 2026, 11:30 AM",
      orderStatus: "Pending",
      fullName: "Ayesha Khan",
      phone: "03001234567",
      email: "ayesha@example.com",
      address: "House 14, Street 6, Clifton Block 5",
      city: "Karachi",
      province: "Sindh",
      nearbySign: "Near Dolmen Mall",
      notes: "Call before delivery",
      items: [
        { name: "GRACE", size: 100, qty: 2, price: 3700, total: 7400 },
        { name: "VIVID", size: 50, qty: 1, price: 2200, total: 2200 },
      ],
      subtotal: 9600,
      discount: 0,
      codFee: 200,
      total: 9800,
      paymentMethod: "Cash on Delivery (COD)",
    };

    // Verify phone cleaning
    assert.equal(waSvc.cleanWhatsAppNumber("03001234567"), "923001234567");
    assert.equal(waSvc.cleanWhatsAppNumber("+92 316 0232011"), "923160232011");

    // Verify plain-text formatting (no emojis, no icons, no decorative symbols)
    const adminMsg = waSvc.formatStoreOwnerWhatsAppMessage(sampleOrder);
    const customerMsg = waSvc.formatCustomerOrderConfirmationMessage(sampleOrder);

    const nonAsciiRegex = /[^\x20-\x7E\n]/;
    assert.equal(nonAsciiRegex.test(adminMsg), false, "Admin message must contain no icons or non-ASCII symbols");
    assert.equal(nonAsciiRegex.test(customerMsg), false, "Customer message must contain no icons or non-ASCII symbols");
    assert.equal(adminMsg.includes("*"), false, "Admin message must not contain markdown asterisks");
    assert.equal(customerMsg.includes("*"), false, "Customer message must not contain markdown asterisks");

    // Invoke placeOrder over real HTTP against TanStack Start server runtime
    const response = await fetch(`${baseUrl}${serverFnUrl}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "accept": "application/json",
        "origin": baseUrl,
        "x-tsr-serverfn": "true",
      },
      body: JSON.stringify(toJSON({ data: sampleOrder })),
    });
    if (response.status !== 200) {
      const errBody = await response.text();
      throw new Error(`Expected 200 from ${serverFnUrl}, got ${response.status}: ${errBody}`);
    }
    const rawPayload = await response.json();
    console.log("ServerFn rawPayload:", JSON.stringify(rawPayload).slice(0, 300));
    // Verify webhook received both dispatches regardless of seroval wrapper
    assert.equal(received.length, 2, "Webhook should receive exactly 2 automated dispatches");

    const adminDispatch = received.find((r) => r.recipientType === "admin");
    const customerDispatch = received.find((r) => r.recipientType === "customer");

    assert.ok(adminDispatch, "Missing admin dispatch");
    assert.equal(adminDispatch.from, "+923160232011");
    assert.equal(adminDispatch.to, "+923160232011");
    assert.equal(adminDispatch.message, adminMsg);

    assert.ok(customerDispatch, "Missing customer dispatch");
    assert.equal(customerDispatch.from, "+923160232011");
    assert.equal(customerDispatch.to, "+923001234567");
    assert.equal(customerDispatch.message, customerMsg);

    console.log("VERIFICATION PASSED: End-to-end Admin & Customer WhatsApp confirmation pipeline verified.");
    console.log("\n--- ADMIN MESSAGE ---\n" + adminMsg);
    console.log("\n--- CUSTOMER MESSAGE ---\n" + customerMsg);
  } finally {
    serverProc.kill("SIGTERM");
    webhookServer.close();
  }
}

main().catch((err) => {
  console.error("VERIFICATION FAILED:", err);
  process.exit(1);
});
