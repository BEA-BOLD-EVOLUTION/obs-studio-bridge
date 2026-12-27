// "rejected"    the relay checked this computer's credentials and refused them
// "unavailable" the relay or its database could not answer, so the credentials may still be good
export type RelayOutcome = "connected" | "rejected" | "unavailable";
export type RelayLinkState = "linked" | "waiting" | "expired" | "unreachable";

const RECONNECT_MS = 3_000;
const WAITING_CAP_MS = 15_000;
const IDLE_MS = 5 * 60_000;

export function outcomeForStatus(status: number | null): RelayOutcome {
  return status === 401 || status === 403 ? "rejected" : "unavailable";
}

export function pairingCodeIsLive(expiresAt: string | undefined, now = Date.now()): boolean {
  const expiry = expiresAt ? Date.parse(expiresAt) : NaN;
  return Number.isFinite(expiry) && expiry > now;
}

export function relayRetryDelay(input: { outcome: RelayOutcome; failures: number; codeLive: boolean }): number {
  if (input.outcome === "connected") return RECONNECT_MS;
  // While a code is on screen, reconnect quickly so linking feels immediate. Once it has
  // expired nothing can change until the creator asks for a new code, so only check in.
  if (input.outcome === "rejected") return input.codeLive ? RECONNECT_MS : IDLE_MS;
  const backoff = RECONNECT_MS * 2 ** Math.min(Math.max(input.failures - 1, 0), 10);
  return Math.min(backoff, input.codeLive ? WAITING_CAP_MS : IDLE_MS);
}

export function relayLinkState(input: {
  connected: boolean;
  outcome: RelayOutcome | null;
  registered: boolean;
  codeLive: boolean;
}): RelayLinkState {
  if (input.connected) return "linked";
  if (input.outcome === "unavailable") return "unreachable";
  if (input.outcome === "rejected" && !input.codeLive) return "expired";
  if (!input.registered || input.codeLive) return "waiting";
  // Registered with an old code and no answer yet: usually a linked computer starting up.
  return "unreachable";
}

// A new code replaces this computer's saved credentials, so allow it only when the relay
// has said the saved ones are no good. Never do it during an outage.
export function canRequestNewCode(state: RelayLinkState): boolean {
  return state === "expired";
}
