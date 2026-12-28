import { STATUS_CODES } from "node:http";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Answer a refused upgrade with a real HTTP response. Dropping the socket makes the
// hosting proxy retry the same request and report 502, which hides the reason from
// both the companion and the logs.
export function rejectUpgrade(socket, status, code, headers = {}) {
  const body = JSON.stringify({ error: code });
  const lines = [
    `HTTP/1.1 ${status} ${STATUS_CODES[status]}`,
    "Connection: close",
    "Content-Type: application/json; charset=utf-8",
    `Content-Length: ${Buffer.byteLength(body)}`,
    ...Object.entries(headers).map(([name, value]) => `${name}: ${value}`)
  ];
  socket.end(`${lines.join("\r\n")}\r\n\r\n${body}`);
}

// One line a minute at most, so an outage is visible without flooding the logs.
export function throttledLog(log = console.error, { intervalMs = 60_000, now = Date.now } = {}) {
  let lastLoggedAt = -Infinity;
  let suppressed = 0;
  return message => {
    if (now() - lastLoggedAt < intervalMs) {
      suppressed += 1;
      return;
    }
    log(suppressed > 0 ? `${message} (${suppressed} more since the last report)` : message);
    lastLoggedAt = now();
    suppressed = 0;
  };
}

/**
 * authenticate(deviceId, secret) resolves to { data, error } like a Supabase RPC.
 *   401 device_not_linked   the credentials were checked and refused: not linked yet, revoked, or wrong
 *   503 service_unavailable the credentials could not be checked, so the companion must keep them
 */
export function createUpgradeHandler({ authenticate, accept, logUnavailable = throttledLog() }) {
  return async (req, socket, head) => {
    socket.on("error", () => socket.destroy());

    let url;
    try {
      url = new URL(req.url, "http://localhost");
    } catch {
      return rejectUpgrade(socket, 400, "invalid_request");
    }
    if (url.pathname !== "/v1/device-connect") return rejectUpgrade(socket, 404, "not_found");

    const deviceId = url.searchParams.get("deviceId") || "";
    const secret = url.searchParams.get("secret") || "";
    if (!uuidPattern.test(deviceId) || !secret) return rejectUpgrade(socket, 400, "invalid_request");

    let result;
    try {
      result = await authenticate(deviceId, secret);
    } catch (error) {
      result = { data: null, error };
    }
    if (result.error) {
      logUnavailable(`Device sign-in check failed: ${result.error.message || "unknown error"}`);
      return rejectUpgrade(socket, 503, "service_unavailable", { "Retry-After": "30" });
    }
    if (result.data !== true) return rejectUpgrade(socket, 401, "device_not_linked");
    if (socket.destroyed) return;

    accept(req, socket, head, { deviceId, secret });
  };
}
