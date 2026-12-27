import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("dual-PC preset migration enforces ownership and authenticated-only Data API access", async () => {
  const sql = await readFile(new URL("../migrations/20260820_phase_2_dual_pc_presets.sql", import.meta.url), "utf8");
  assert.match(sql, /enable row level security/i);
  assert.match(sql, /foreign key \(owner_user_id, background_device_id\)/i);
  assert.match(sql, /foreign key \(owner_user_id, compositor_device_id\)/i);
  assert.match(sql, /revoke all on table public\.obs_dual_pc_presets from anon/i);
  assert.match(sql, /grant select, insert, update, delete on table public\.obs_dual_pc_presets to authenticated/i);
  assert.doesNotMatch(sql, /grant .*obs_dual_pc_presets to anon/i);
});

test("pairing RPC grants are limited to the role that needs each operation", async () => {
  const sql = await readFile(new URL("../migrations/20260820_phase_2_advisor_hardening.sql", import.meta.url), "utf8");
  assert.match(sql, /register_obs_device[\s\S]*from authenticated/i);
  assert.match(sql, /claim_obs_device\(uuid, text\) from anon/i);
  assert.match(sql, /claim_obs_device_by_code\(text\) from anon/i);
});

test("production sessions are account-owned, non-deletable audit records", async () => {
  const sql = await readFile(new URL("../migrations/20260820_phase_2_production_sessions.sql", import.meta.url), "utf8");
  assert.match(sql, /foreign key \(owner_user_id, preset_id\)/i);
  assert.match(sql, /enable row level security/i);
  assert.match(sql, /grant select, insert, update on table public\.obs_dual_pc_sessions to authenticated/i);
  assert.doesNotMatch(sql, /grant[^;]*delete[^;]*obs_dual_pc_sessions/i);
  assert.doesNotMatch(sql, /users_can_delete_own_dual_pc_sessions/i);
  assert.match(sql, /one_unresolved_per_preset/i);
});

test("unresolved production sessions lock both creator-owned computers", async () => {
  const sql = await readFile(new URL("../migrations/20260820_phase_2_session_device_locking.sql", import.meta.url), "utf8");
  assert.match(sql, /foreign key \(owner_user_id, background_device_id\)/i);
  assert.match(sql, /foreign key \(owner_user_id, compositor_device_id\)/i);
  assert.match(sql, /background_device_lock/i);
  assert.match(sql, /compositor_device_lock/i);
  assert.match(sql, /background_device_id <> compositor_device_id/i);
});

test("a computer cannot open the relay connection until it is linked to an account", async () => {
  const sql = await readFile(new URL("../schema.sql", import.meta.url), "utf8");
  const body = /function public\.authenticate_obs_device\([\s\S]*?\$\$([\s\S]*?)\$\$/.exec(sql)?.[1] ?? "";
  assert.match(body, /owner_user_id is not null/);
  assert.match(body, /paired_at is not null/);
  assert.match(body, /revoked_at is null/);
});
