// BKL-2010: nessuna rotta oltre a /health risponde senza chiave, e il servizio
// non parte se API_KEY manca.

import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";

const radice = fileURLToPath(new URL("..", import.meta.url));
const PORTA = 34561;
const BASE = `http://127.0.0.1:${PORTA}`;

function avvia(env) {
  const p = spawn(process.execPath, ["--import", "./test/vercel-finto.mjs", "server.mjs"], {
    cwd: radice,
    env: { PATH: process.env.PATH, VERCEL_TOKEN: "finto", PORT: String(PORTA), ...env },
  });
  p.log = "";
  p.stdout.on("data", (d) => (p.log += d));
  p.stderr.on("data", (d) => (p.log += d));
  return p;
}

/** Aspetta l'ascolto (true) o l'uscita del processo (false). */
async function inAscolto(p) {
  while (p.exitCode === null) {
    if (p.log.includes("running on")) return true;
    await new Promise((r) => setTimeout(r, 20));
  }
  return false;
}

for (const [caso, env] of [["assente", {}], ["vuota", { API_KEY: "" }], ["di soli spazi", { API_KEY: "   " }]]) {
  test(`API_KEY ${caso}: il servizio non parte`, async () => {
    const p = avvia(env);
    const partito = await inAscolto(p);
    if (partito) { p.kill(); await once(p, "exit"); }
    assert.equal(partito, false, "il servizio è partito senza chiave");
    assert.equal(p.exitCode, 1);
    assert.match(p.log, /API_KEY/);
  });
}

let server;
before(async () => {
  server = avvia({ API_KEY: "giusta" });
  assert.ok(await inAscolto(server), server.log);
});
after(() => server.kill());

const chiamate = () => server.log.split("VERCEL_CHIAMATA").length - 1;

for (const [caso, headers] of [["assente", {}], ["errata", { "x-api-key": "sbagliata" }]]) {
  test(`chiave ${caso}: 401 su /status e /publish, nessuna chiamata a Vercel`, async () => {
    const prima = chiamate();
    const stato = await fetch(`${BASE}/status/demo`, { headers });
    const pubblica = await fetch(`${BASE}/publish`, { method: "POST", headers, body: JSON.stringify({ slug: "demo" }) });
    assert.deepEqual([stato.status, pubblica.status], [401, 401]);
    assert.equal(chiamate(), prima);
  });
}

test("chiave giusta: /status risponde, /publish arriva alla validazione", async () => {
  const headers = { "x-api-key": "giusta" };
  const stato = await fetch(`${BASE}/status/demo`, { headers });
  assert.equal(stato.status, 200);
  assert.equal((await stato.json()).project_id, "prj_finto");
  const pubblica = await fetch(`${BASE}/publish`, { method: "POST", headers, body: "{}" });
  assert.equal(pubblica.status, 400);
});

test("/health resta pubblico", async () => {
  assert.equal((await fetch(`${BASE}/health`)).status, 200);
});
