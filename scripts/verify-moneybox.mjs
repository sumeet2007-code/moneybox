import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";

const PORT = 3098;
const BASE = `http://127.0.0.1:${PORT}`;

const PAGES = [
  "/",
  "/register",
  "/login",
  "/onboarding",
  "/dashboard",
  "/transactions/new",
  "/moneybox",
  "/goals",
  "/analytics",
  "/transactions",
  "/reports",
  "/notifications",
  "/settings",
  "/profile",
];

async function waitForServer(timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE}/api/health`);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`MONEYBOX server did not become ready on ${BASE} within ${timeoutMs}ms`);
}

async function calcApi(payload) {
  const res = await fetch(`${BASE}/api/transactions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return { status: res.status, data: await res.json() };
}

async function run() {
  const nextBin = path.resolve("node_modules/next/dist/bin/next");
  const server = spawn(process.execPath, [nextBin, "start", "-p", String(PORT), "-H", "127.0.0.1"], {
    stdio: ["ignore", "pipe", "pipe"],
  });

  try {
    await waitForServer();

    for (const route of PAGES) {
      const res = await fetch(`${BASE}${route}`);
      assert.equal(res.status, 200, `Expected HTTP 200 on ${route}, got ${res.status}`);
    }
    console.log(`✓ All ${PAGES.length} MONEYBOX pages returned HTTP 200`);

    const health = await fetch(`${BASE}/api/health`);
    assert.equal(health.status, 200);
    console.log("✓ /api/health returned HTTP 200");

    // Prompt examples + edge cases
    const cases = [
      { amount: 180, inc: 20, expRounded: 200, expSaved: 20 },
      { amount: 470, inc: 20, expRounded: 480, expSaved: 10 },
      { amount: 470, inc: 50, expRounded: 500, expSaved: 30 },
      { amount: 850, inc: 100, expRounded: 900, expSaved: 50 },
      { amount: 123, inc: 10, expRounded: 130, expSaved: 7 },
    ];

    for (let i = 0; i < cases.length; i++) {
      const c = cases[i];
      const { status, data } = await calcApi({
        amount: c.amount,
        settings: { incrementRupees: c.inc, isPaused: false, dailyLimit: null, monthlyLimit: null },
        idempotencyKey: `case-${i}`,
      });
      assert.equal(status, 200);
      assert.equal(data.roundedAmount, c.expRounded);
      assert.equal(data.savingsAmount, c.expSaved);
    }
    console.log("✓ All ₹10 / ₹20 / ₹50 / ₹100 round-up calculations verified");

    // Paused mode
    const paused = await calcApi({
      amount: 180,
      settings: { incrementRupees: 20, isPaused: true, dailyLimit: null, monthlyLimit: null },
      idempotencyKey: "paused-1",
    });
    assert.equal(paused.status, 200);
    assert.equal(paused.data.roundedAmount, 180);
    assert.equal(paused.data.savingsAmount, 0);

    // Daily limit cap
    const dailyCap = await calcApi({
      amount: 470,
      settings: { incrementRupees: 50, isPaused: false, dailyLimit: 25, monthlyLimit: null },
      todaySaved: 10,
      idempotencyKey: "daily-cap-1",
    });
    assert.equal(dailyCap.status, 200);
    assert.equal(dailyCap.data.savingsAmount, 15);
    assert.equal(dailyCap.data.roundedAmount, 485);

    // Monthly limit cap
    const monthlyCap = await calcApi({
      amount: 470,
      settings: { incrementRupees: 50, isPaused: false, dailyLimit: null, monthlyLimit: 100 },
      monthSaved: 95,
      idempotencyKey: "monthly-cap-1",
    });
    assert.equal(monthlyCap.status, 200);
    assert.equal(monthlyCap.data.savingsAmount, 5);
    assert.equal(monthlyCap.data.roundedAmount, 475);

    // Duplicate idempotencyKey blocked
    const dup = await calcApi({
      amount: 180,
      settings: { incrementRupees: 20, isPaused: false, dailyLimit: null, monthlyLimit: null },
      idempotencyKey: "dup-key",
      existingKeys: ["dup-key"],
    });
    assert.equal(dup.status, 409);
    console.log("✓ Pause, daily cap, monthly cap, and duplicate idempotency guard passed");
  } finally {
    server.kill();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
