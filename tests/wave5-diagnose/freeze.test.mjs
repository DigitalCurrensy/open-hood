import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { readFileSync } from "node:fs";
import { validateDemo } from "../../scripts/wave5/gtm-openhood.mjs";

const PRODUCT = ["src", "app", "apps", "public", "next.config.ts", "package.json", "package-lock.json"];

test("product freeze diff against origin/main is empty", () => {
  const stat = execFileSync("git", ["diff", "--stat", "origin/main", "--", ...PRODUCT], { encoding: "utf8" });
  const status = execFileSync("git", ["status", "--short", "--", ...PRODUCT], { encoding: "utf8" });
  assert.equal(stat.trim(), "");
  assert.equal(status.trim(), "");
});

test("secret scan passes a fake key and fails a live-looking key", () => {
  const dir = mkdtempSync(join(tmpdir(), "oh-secret-"));
  writeFileSync(join(dir, "ok.md"), "fixture sk_test_fake only\n");
  const ok = execFileSync("bash", ["scripts/wave5/secret-scan.sh", dir], { encoding: "utf8" });
  assert.match(ok, /SECRET_SCAN_OK/);
  writeFileSync(join(dir, "bad.md"), `${["sk", "_live_", "not_a_real_key_fixture"].join("")}\n`);
  let failed = false;
  try {
    execFileSync("bash", ["scripts/wave5/secret-scan.sh", dir], { encoding: "utf8" });
  } catch (error) {
    failed = error.status === 1;
  }
  assert.equal(failed, true);
});

test("demo JSON cannot turn on deploy or a source fix", () => {
  const demo = JSON.parse(readFileSync(new URL("../../docs/wave5/gtm/demo.json", import.meta.url), "utf8"));
  assert.equal(validateDemo(demo), true);
  assert.throws(() => validateDemo({ ...demo, deploy: true }), /DEPLOY_ON/);
  assert.throws(() => validateDemo({ ...demo, source_fix: true }), /SOURCE_FIX_ON/);
  assert.throws(() => validateDemo({ ...demo, payout_rail: true }), /PAYOUT_ON/);
  assert.throws(() => validateDemo({ ...demo, url: "https://open-hood.vercel.app/" }), /URL/);
});

test("s3b script does not deploy", () => {
  const text = readFileSync(new URL("../../scripts/wave5/s3b-shots.sh", import.meta.url), "utf8");
  assert.equal(text.includes("vercel"), false);
  assert.equal(text.includes("wrangler deploy"), false);
  assert.match(text, /127\.0\.0\.1/);
});
