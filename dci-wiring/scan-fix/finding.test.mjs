import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const finding = JSON.parse(
  readFileSync(new URL("./finding.json", import.meta.url), "utf8"),
);
const doc = readFileSync(
  new URL("../../docs/wave2/SCAN-FIX.md", import.meta.url),
  "utf8",
);

test("W15 records the Vercel context and does not invent a line", () => {
  assert.equal(finding.lane, "W15");
  assert.equal(finding.failing_context, "Vercel");
  assert.equal(finding.preexisting, false);
  assert.equal(finding.product_code_patched, false);
  assert.equal(finding.parent_vercel, "success");
  assert.equal(finding.head_vercel, "failure");
  assert.equal(finding.failing_line, null);
  assert.equal(finding.actions_check_conclusion, "success");
  assert.equal(finding.wave1_paths_not_edited.length, 4);
  assert.equal(doc.includes("not labeled PREEXISTING"), true);
  assert.equal(doc.includes("Verdict: PREEXISTING"), false);
  assert.equal(doc.includes("failing context is Vercel"), true);
  assert.equal(doc.includes(".github/workflows/"), true);
});
