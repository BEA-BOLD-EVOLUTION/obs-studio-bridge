import assert from "node:assert/strict";
import test from "node:test";
import {
  canRequestNewCode,
  outcomeForStatus,
  pairingCodeIsLive,
  relayLinkState,
  relayRetryDelay
} from "../dist/relay-retry.js";

test("only a clear refusal counts as rejected", () => {
  assert.equal(outcomeForStatus(401), "rejected");
  assert.equal(outcomeForStatus(403), "rejected");
  for (const status of [null, 400, 404, 500, 502, 503]) assert.equal(outcomeForStatus(status), "unavailable");
});

test("pairing codes expire", () => {
  assert.equal(pairingCodeIsLive("2026-01-01T00:10:00Z", Date.parse("2026-01-01T00:09:59Z")), true);
  assert.equal(pairingCodeIsLive("2026-01-01T00:10:00Z", Date.parse("2026-01-01T00:10:00Z")), false);
  assert.equal(pairingCodeIsLive(undefined), false);
  assert.equal(pairingCodeIsLive("nonsense"), false);
});

test("an unlinked computer polls quickly only while its code can still be used", () => {
  assert.equal(relayRetryDelay({ outcome: "rejected", failures: 0, codeLive: true }), 3_000);
  assert.equal(relayRetryDelay({ outcome: "rejected", failures: 0, codeLive: false }), 300_000);
});

test("outages back off to five minutes, or fifteen seconds while a code is live", () => {
  const delays = [1, 2, 3, 4, 20].map(failures => relayRetryDelay({ outcome: "unavailable", failures, codeLive: false }));
  assert.deepEqual(delays, [3_000, 6_000, 12_000, 24_000, 300_000]);
  assert.equal(relayRetryDelay({ outcome: "unavailable", failures: 20, codeLive: true }), 15_000);
  assert.equal(relayRetryDelay({ outcome: "connected", failures: 0, codeLive: false }), 3_000);
});

test("a new code is offered only after the relay refuses an expired one", () => {
  const state = (outcome, codeLive, connected = false) => relayLinkState({ connected, outcome, registered: true, codeLive });
  assert.equal(state("rejected", false), "expired");
  assert.equal(state("rejected", true), "waiting");
  assert.equal(state("unavailable", false), "unreachable");
  assert.equal(state("connected", false, true), "linked");
  assert.equal(relayLinkState({ connected: false, outcome: null, registered: false, codeLive: false }), "waiting");

  assert.equal(canRequestNewCode("expired"), true);
  // A linked computer keeps its credentials through an outage.
  for (const other of ["linked", "waiting", "unreachable"]) assert.equal(canRequestNewCode(other), false);
});
