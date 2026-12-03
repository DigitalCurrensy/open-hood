import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import fs from "node:fs";
import test from "node:test";

const SHA = "dc826cc808894daa16bba88a642dd1937bbc53b5";
const DOC = "docs/wave5/MOBILE-80.md";

test("diagnosis doc exists and contains NOT and the recorded sha", () => {
  assert.equal(fs.existsSync(DOC), true);
  const text = fs.readFileSync(DOC, "utf8");
  assert.equal(text.includes("NOT"), true);
  assert.equal(text.includes(SHA), true);
});

test("git diff against origin/main stays inside docs/wave5 and tests/wave5", () => {
  const out = execSync("git diff --name-only origin/main", { encoding: "utf8" });
  const paths = out
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const outside = paths.filter(
    (path) => !path.startsWith("docs/wave5/") && !path.startsWith("tests/wave5/"),
  );
  assert.deepEqual(outside, []);
});
