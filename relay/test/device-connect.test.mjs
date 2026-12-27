import assert from "node:assert/strict";
import http from "node:http";
import { once } from "node:events";
import test from "node:test";
import { createUpgradeHandler, throttledLog } from "../src/device-connect.js";

const deviceId = "11111111-2222-4333-8444-555555555555";

async function connect({ path, authenticate, logUnavailable = () => {} }) {
  let calls = 0;
  const server = http.createServer();
  server.on("upgrade", createUpgradeHandler({
    authenticate: async (...args) => { calls += 1; return authenticate(...args); },
    accept: (_req, socket) => socket.end("HTTP/1.1 101 Switching Protocols\r\nConnection: Upgrade\r\nUpgrade: websocket\r\n\r\n"),
    logUnavailable
  }));
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    const req = http.request({
      port: server.address().port,
      path,
      headers: { Connection: "Upgrade", Upgrade: "websocket" }
    });
    req.end();
    const result = await new Promise((resolve, reject) => {
      req.on("error", reject);
      req.on("upgrade", (res, socket) => { socket.destroy(); resolve({ status: res.statusCode }); });
      req.on("response", async res => {
        let body = "";
        for await (const chunk of res) body += chunk;
        resolve({ status: res.statusCode, body: JSON.parse(body), retryAfter: res.headers["retry-after"] });
      });
    });
    return { ...result, calls };
  } finally {
    server.closeAllConnections();
    server.close();
  }
}

const devicePath = `/v1/device-connect?deviceId=${deviceId}&secret=s3cret`;

test("a linked computer is accepted", async () => {
  const result = await connect({ path: devicePath, authenticate: async () => ({ data: true, error: null }) });
  assert.equal(result.status, 101);
});

test("a computer that is not linked gets a 401 instead of a dropped connection", async () => {
  const result = await connect({ path: devicePath, authenticate: async () => ({ data: false, error: null }) });
  assert.equal(result.status, 401);
  assert.deepEqual(result.body, { error: "device_not_linked" });
  assert.equal(result.calls, 1);
});

test("a database outage is a 503, never a verdict on the credentials", async () => {
  const logged = [];
  for (const authenticate of [
    async () => ({ data: null, error: { message: "fetch failed" } }),
    async () => { throw new Error("fetch failed"); }
  ]) {
    const result = await connect({ path: devicePath, authenticate, logUnavailable: message => logged.push(message) });
    assert.equal(result.status, 503);
    assert.equal(result.retryAfter, "30");
    assert.deepEqual(result.body, { error: "service_unavailable" });
  }
  assert.equal(logged.length, 2);
  assert.equal(logged.some(message => message.includes("s3cret") || message.includes(deviceId)), false);
});

test("malformed requests never reach the database", async () => {
  const authenticate = async () => ({ data: true, error: null });
  for (const [path, status] of [
    ["/v1/device-connect", 400],
    ["/v1/device-connect?deviceId=not-a-uuid&secret=x", 400],
    [`/v1/device-connect?deviceId=${deviceId}`, 400],
    ["/other", 404]
  ]) {
    const result = await connect({ path, authenticate });
    assert.equal(result.status, status, path);
    assert.equal(result.calls, 0, path);
  }
});

test("outage logging is limited to one line per interval and counts the rest", () => {
  const lines = [];
  let time = 0;
  const log = throttledLog(line => lines.push(line), { intervalMs: 1000, now: () => time });
  log("down"); log("down"); log("down");
  time = 1000;
  log("down");
  assert.deepEqual(lines, ["down", "down (2 more since the last report)"]);
});
