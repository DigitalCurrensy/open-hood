import assert from "node:assert/strict";
import test from "node:test";
import { assertLaneStatus, renderIdeas, renderLaneReport } from "../../scripts/wave5/lane-report.mjs";

function row(lane, branch) {
  return {
    lane,
    branch,
    pr: "UNKNOWN",
    head: "UNKNOWN",
    status: "WAIT",
    patch_applied: false,
    next_step: "founder yes before any source patch",
  };
}

const status = {
  freeze_held: true,
  patch_applied: false,
  next_step: "founder yes, not a hidden patch",
  rows: [
    row("OH1", "wave5/oh-stack"),
    row("OH2", "wave5/oh2-proposal"),
    row("OH3", "wave5/oh3-a11y"),
    row("OH4", "wave5/oh4-native"),
    row("OH5", "wave5/oh5-gtm"),
    row("OH6", "wave5/oh6-integrate"),
  ],
};

test("six rows, freeze held, next step is founder yes", () => {
  assert.equal(assertLaneStatus(status), true);
  const md = renderLaneReport(status);
  for (const lane of ["OH1", "OH2", "OH3", "OH4", "OH5", "OH6"]) {
    assert.match(md, new RegExp(lane));
  }
  assert.match(md, /founder yes/);
  assert.match(md, /Patch applied: false/);
  const ideas = renderIdeas([
    {
      name: "Open Hood",
      is_new: "Existing",
      next_step: "Founder yes before any source change.",
      evidence: "main dc826cc808894daa16bba88a642dd1937bbc53b5",
    },
  ]);
  assert.match(ideas, /Run S10b: save what we learned/);
});

test("a hidden patch fails the report", () => {
  assert.throws(() => renderLaneReport({ ...status, patch_applied: true }), /HIDDEN_PATCH/);
  const rows = status.rows.map((item) => ({ ...item }));
  rows[1].patch_applied = true;
  assert.throws(() => assertLaneStatus({ ...status, rows }), /HIDDEN_PATCH/);
  assert.throws(() => assertLaneStatus({ ...status, freeze_held: false }), /FREEZE_BROKEN/);
  const short = { ...status, rows: status.rows.slice(0, 5) };
  assert.throws(() => assertLaneStatus(short), /ROW_COUNT/);
});
