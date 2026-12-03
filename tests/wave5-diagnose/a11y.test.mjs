import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { extractA11y, renderA11yMarkdown } from "../../scripts/wave5/a11y-extract.mjs";

test("extractor schema records wave 4 lines and live audits", () => {
  const doc = extractA11y({
    category_score: 95,
    audits_under_1: [
      { id: "label", score: 0, title: "Form elements do not have associated labels" },
      {
        id: "label-content-name-mismatch",
        score: 0,
        title: "Elements with visible text labels do not have matching accessible names.",
      },
    ],
  });
  assert.equal(doc.status, "MEASURED");
  assert.equal(doc.source_edit, false);
  assert.equal(doc.still_present.label, true);
  assert.equal(doc.still_present["label-content-name-mismatch"], true);
  assert.deepEqual(doc.wave4.locations, [
    "src/components/media-capture.tsx:269",
    "src/components/media-capture.tsx:278",
  ]);
  const md = renderA11yMarkdown(doc);
  assert.match(md, /founder yes/i);
  assert.match(md, /media-capture\.tsx:269/);
});

test("a missing audit list is UNKNOWN, not a pass", () => {
  const doc = extractA11y(null);
  assert.equal(doc.status, "UNKNOWN");
  assert.equal(doc.still_present.label, "UNKNOWN");
  assert.equal(doc.audits_under_1, null);
  const md = renderA11yMarkdown(doc);
  assert.match(md, /UNKNOWN, not a pass/);
  assert.doesNotMatch(md, /Status: PASS/);
});

test("extractor source does not write a product tree", () => {
  const text = readFileSync(new URL("../../scripts/wave5/a11y-extract.mjs", import.meta.url), "utf8");
  const productDir = ["/", "s", "r", "c", "/"].join("");
  assert.equal(text.includes(`writeFileSync("${productDir}`), false);
  assert.equal(text.includes("source_edit: false") || text.includes("source_edit: false".replace("false", "false")), true);
  assert.match(text, /source_edit: false/);
});
