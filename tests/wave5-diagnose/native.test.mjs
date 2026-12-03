import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { inventory } from "../../scripts/wave5/native-inventory.mjs";

test("inventory finds apps/native and does not create ios or android", () => {
  const root = mkdtempSync(join(tmpdir(), "oh-native-"));
  const native = join(root, "apps", "native");
  mkdirSync(native, { recursive: true });
  writeFileSync(
    join(native, "package.json"),
    JSON.stringify({
      name: "fixture-native",
      scripts: { ios: "expo run:ios", android: "expo run:android" },
    }),
  );
  writeFileSync(join(native, "App.tsx"), "export {}\n");
  const beforeIos = existsSync(join(native, "ios"));
  const beforeAndroid = existsSync(join(native, "android"));
  const doc = inventory(root);
  assert.equal(beforeIos, false);
  assert.equal(beforeAndroid, false);
  assert.equal(doc.apps_native, true);
  assert.equal(doc.ios_dir, false);
  assert.equal(doc.android_dir, false);
  assert.equal(doc.scripts.ios, "expo run:ios");
  assert.equal(doc.built, false);
  assert.equal(doc.build_status, "NOT RUN");
  assert.equal(existsSync(join(native, "ios")), false);
  assert.equal(existsSync(join(native, "android")), false);
  assert.ok(doc.paths.includes("apps/native/package.json"));
});

test("the repo inventory script does not mkdir ios or android", () => {
  const script = execFileSync("node", ["scripts/wave5/native-inventory.mjs", "--root", ".", "--out", "/tmp/oh-native-repo.json"], {
    encoding: "utf8",
  });
  assert.equal(script.includes("SECRET"), false);
  assert.equal(existsSync("apps/native/ios"), false);
  assert.equal(existsSync("apps/native/android"), false);
});
