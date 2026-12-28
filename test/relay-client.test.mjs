import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import { once } from "node:events";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { WebSocketServer } from "ws";

async function until(check, message) {
  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline) {
    const value = await check();
    if (value) return value;
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  assert.fail(message);
}

test("an expired code can be replaced from the setup page, and an outage never replaces it", async () => {
  const originalCwd = process.cwd();
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "relay-client-"));
  let mode = "outage";
  let registrations = 0;
  let connections = 0;

  const relay = http.createServer((req, res) => {
    assert.equal(req.url, "/v1/devices/register");
    registrations += 1;
    res.writeHead(201, { "content-type": "application/json" });
    res.end(JSON.stringify({
      deviceId: "new-device",
      deviceSecret: "new-secret",
      pairingCode: "654321",
      expiresAt: new Date(Date.now() + 600_000).toISOString()
    }));
  });
  const wss = new WebSocketServer({ noServer: true });
  relay.on("upgrade", (req, socket, head) => {
    connections += 1;
    const status = { outage: "503 Service Unavailable", refuse: "401 Unauthorized" }[mode];
    if (status) return socket.end(`HTTP/1.1 ${status}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`);
    wss.handleUpgrade(req, socket, head, ws => ws.send(JSON.stringify({ type: "connected", paired: true })));
  });
  relay.listen(0, "127.0.0.1");
  await once(relay, "listening");

  const probe = http.createServer().listen(0, "127.0.0.1");
  await once(probe, "listening");
  const onboardingPort = probe.address().port;
  probe.close();
  await once(probe, "close");

  process.env.RELAY_URL = `http://127.0.0.1:${relay.address().port}`;
  process.env.ONBOARDING_PORT = String(onboardingPort);
  process.chdir(root);
  fs.writeFileSync(".device.json", JSON.stringify({
    deviceId: "old-device", deviceSecret: "old-secret", pairingCode: "123456", expiresAt: "2026-01-01T00:00:00Z"
  }));
  const client = await import("../dist/relay-client.js");
  const setup = `http://127.0.0.1:${onboardingPort}`;
  const status = () => client.getRelayPairingState();
  const requestCode = headers => fetch(`${setup}/api/setup/new-code`, { method: "POST", headers });

  try {
    client.startRelayClient();
    await until(() => connections > 0 && status().linkState === "unreachable", "outage was not reported");
    assert.equal((await requestCode({ "x-obs-creator-assistant": "1" })).status, 400);
    assert.equal(registrations, 0, "an outage must not replace the saved credentials");

    mode = "refuse";
    await until(() => status().linkState === "expired", "the expired code was not reported");
    assert.equal((await requestCode({})).status, 403);
    assert.equal(registrations, 0);

    mode = "accept";
    assert.equal((await requestCode({ "x-obs-creator-assistant": "1" })).status, 200);
    assert.equal(registrations, 1);
    assert.equal(JSON.parse(fs.readFileSync(".device.json", "utf8")).pairingCode, "654321");
    await until(() => status().linkState === "linked", "the computer did not reconnect with its new code");
  } finally {
    client.stopRelayClient();
    for (const ws of wss.clients) ws.terminate();
    relay.closeAllConnections();
    relay.close();
    process.chdir(originalCwd);
    fs.rmSync(root, { recursive: true, force: true });
  }
});
