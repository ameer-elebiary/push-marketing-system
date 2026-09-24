#!/usr/bin/env node
// Delete every pending team invite from the RL KV namespace. Human-run only.
//
// Required BEFORE rolling migration 0010 back (tools/down-0010_memberships.sql).
// After 0010 an invite to someone who already has a login is a KV token with
// kind "join" that can only add a seat. The pre-0010 accept-invite knows no
// kinds: it would treat that token as a password setter for its userId -- the
// exact takeover 0010 closed. Purging all invite keys is the simple, safe
// superset: pending invites to new emails must be sent again afterwards.
//
//   node tools/purge-invites.mjs            # production KV (wrangler's default for kv)
//   node tools/purge-invites.mjs --local    # local dev KV, to try it first
//
// Keys removed: invite:<token>, invite-join:<account>:<user>, and the
// invite-info:<ip> rate-limit counters, which share the prefix and are harmless to drop.

import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const extra = process.argv.slice(2);
const wrangler = (args) => execFileSync("npx", ["wrangler", ...args, ...extra], { encoding: "utf8" });

const keys = JSON.parse(wrangler(["kv", "key", "list", "--binding", "RL", "--prefix", "invite"]))
  .map((k) => k.name)
  .filter((n) => n.startsWith("invite:") || n.startsWith("invite-join:") || n.startsWith("invite-info:"));

if (keys.length === 0) {
  console.log("No invite keys found. Nothing to purge.");
} else {
  const file = join(mkdtempSync(join(tmpdir(), "purge-invites-")), "keys.json");
  writeFileSync(file, JSON.stringify(keys));
  wrangler(["kv", "bulk", "delete", file, "--binding", "RL", "--force"]);
  console.log(`Deleted ${keys.length} invite key(s).`);
}
