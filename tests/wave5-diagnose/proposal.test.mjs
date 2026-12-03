import assert from "node:assert/strict";
import test from "node:test";
import {
  proposalsFromAudits,
  renderMarkdown,
  validateProposal,
} from "../../scripts/wave5/proposal-validate.mjs";

const audits = {
  audits: [
    { id: "cumulative-layout-shift", score: 0.42, title: "Cumulative Layout Shift", displayValue: "0.285" },
    { id: "unused-javascript", score: 0.5, title: "Reduce unused JavaScript", displayValue: "Est savings of 26 KiB" },
  ],
};

test("a valid proposal passes and the markdown matches the JSON", () => {
  const doc = proposalsFromAudits(audits);
  assert.equal(validateProposal(doc), true);
  assert.equal(doc.applied, false);
  assert.equal(doc.items.every((item) => item.label === "ARCHIE proposal" && item.applied === false), true);
  const md = renderMarkdown(doc);
  assert.equal(md, renderMarkdown(JSON.parse(JSON.stringify(doc))));
  assert.match(md, /cumulative-layout-shift/);
  assert.match(md, /Not a founder decision/);
  assert.doesNotMatch(md, /patch applied/i);
});

test("a proposal that claims a patch was applied fails", () => {
  const doc = proposalsFromAudits(audits);
  doc.applied = true;
  assert.throws(() => validateProposal(doc), /PATCH_CLAIMED/);
  const again = proposalsFromAudits(audits);
  again.items[0].applied = true;
  assert.throws(() => validateProposal(again), /PATCH_CLAIMED/);
  const text = proposalsFromAudits(audits);
  text.items[0].change = "Patch applied in this wave.";
  assert.throws(() => validateProposal(text), /PATCH_CLAIMED/);
});

test("a proposal missing an audit id fails", () => {
  const doc = proposalsFromAudits(audits);
  delete doc.items[0].audit_id;
  assert.throws(() => validateProposal(doc), /MISSING_AUDIT_ID/);
  assert.throws(() => proposalsFromAudits({ audits: [{ title: "no id" }] }), /MISSING_AUDIT_ID/);
  assert.throws(
    () => validateProposal(proposalsFromAudits(audits), ["cumulative-layout-shift", "not-in-doc"]),
    /MISSING_AUDIT_ID/,
  );
});
