import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { criarServidor } from "../src/servidor.ts";
import type { Server } from "node:http";

let server: Server, base = "";
before(async () => {
  server = criarServidor();
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const addr = server.address() as { port: number };
  base = `http://127.0.0.1:${addr.port}`;
});
after(() => server.close());

test("health contract", async () => {
  const r = await fetch(`${base}/api/health`);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true, agente: "ara1117", porta: 11170 });
});

test("demo endpoint and page", async () => {
  const d = await (await fetch(`${base}/api/demo`)).json();
  assert.equal(d.summary.days, 14);
  const html = await (await fetch(`${base}/`)).text();
  assert.ok(html.includes('data-lang="pt"'));
  assert.ok(html.includes("crisis") || html.includes("Crisis") || html.includes("crise"));
});

test("POST analyze works and invalid input is 400", async () => {
  const ok = await fetch(`${base}/api/analyze`, { method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ entries: [{ date: "2026-12-17", mood: 7, energy: 6, sleepHours: 7.5, symptoms: ["none"] }] }) });
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).summary.avgMood, 7);
  const bad = await fetch(`${base}/api/analyze`, { method: "POST",
    headers: { "content-type": "application/json" }, body: "{nope" });
  assert.equal(bad.status, 400);
  const nf = await fetch(`${base}/api/nope`);
  assert.equal(nf.status, 404);
});
