#!/usr/bin/env node
/**
 * Read a Lighthouse accessibility extract. Do not write product source.
 * A missing audit list is UNKNOWN, not a pass.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

export const SOURCE_FREEZE =
  "Do not fix. Founder said leave open-hood alone. No source edit.";

export const WAVE4_RECORD = {
  source: "docs/wave4/Y04-LIGHTHOUSE.md on draft PR 27 head 47bf79199226b0cac8428811b7ffca6ee3c95b55",
  audits: ["label", "label-content-name-mismatch"],
  locations: [
    "src/components/media-capture.tsx:269",
    "src/components/media-capture.tsx:278",
  ],
  quote:
    "Accessibility audits under score 1 (mobile), even if the category score is 100: label, label-content-name-mismatch. QUESTION: label and label-content-name-mismatch at src/components/media-capture.tsx:269 and :278.",
};

export function extractA11y(live) {
  const base = {
    source_freeze: SOURCE_FREEZE,
    source_edit: false,
    wave4: WAVE4_RECORD,
    founder_question: true,
  };
  if (!live || !Array.isArray(live.audits_under_1)) {
    return {
      ...base,
      status: "UNKNOWN",
      reason: "missing audit list",
      still_present: {
        label: "UNKNOWN",
        "label-content-name-mismatch": "UNKNOWN",
      },
      audits_under_1: null,
    };
  }
  const ids = live.audits_under_1
    .map((row) => (row && typeof row.id === "string" ? row.id : null))
    .filter(Boolean);
  return {
    ...base,
    status: "MEASURED",
    reason: null,
    category_score: typeof live.category_score === "number" ? live.category_score : null,
    still_present: {
      label: ids.includes("label"),
      "label-content-name-mismatch": ids.includes("label-content-name-mismatch"),
    },
    audits_under_1: live.audits_under_1,
  };
}

export function renderA11yMarkdown(doc) {
  const lines = [
    "# Open Hood wave 5 accessibility notes",
    "",
    "No source edit. These notes do not change `src/components/media-capture.tsx`.",
    "",
    `Founder quote: ${doc.source_freeze}`,
    "",
    "## Wave 4 record",
    "",
    doc.wave4.quote,
    "",
    `Locations as recorded, not re-edited: ${doc.wave4.locations.join(", ")}.`,
    "",
    "## This run",
    "",
    `Status: ${doc.status}.`,
  ];
  if (doc.status === "UNKNOWN") {
    lines.push("The audit list was missing. That is UNKNOWN, not a pass.");
  } else {
    lines.push(`Category score: ${doc.category_score === null ? "UNKNOWN" : doc.category_score}.`);
    lines.push(`label still present: ${doc.still_present.label}.`);
    lines.push(
      `label-content-name-mismatch still present: ${doc.still_present["label-content-name-mismatch"]}.`,
    );
    lines.push("");
    lines.push("| Audit id | Score | Title |");
    lines.push("| --- | --- | --- |");
    for (const row of doc.audits_under_1) {
      const score = typeof row.score === "number" ? String(row.score) : "UNKNOWN";
      const title = String(row.title || "").replaceAll("|", "/");
      lines.push(`| ${row.id} | ${score} | ${title} |`);
    }
    lines.push("");
    lines.push("## Snippets from this run");
    lines.push("");
    lines.push("Wave 4 recorded both audits at the button lines. This run's nodes are quoted below so the two audits are not collapsed into one line.");
    for (const row of doc.audits_under_1) {
      const nodes = Array.isArray(row.nodes) ? row.nodes : [];
      if (nodes.length === 0) {
        lines.push(`- ${row.id}: no node snippet in the parsed audit.`);
        continue;
      }
      for (const node of nodes) {
        const snippet = String(node.snippet || "").replaceAll("\n", " ").slice(0, 220);
        lines.push(`- ${row.id}: ${snippet}`);
      }
    }
  }
  lines.push("");
  lines.push("These remain founder questions. Waiting on founder yes before any label change.");
  lines.push("");
  return `${lines.join("\n")}`;
}

function main() {
  const argv = process.argv.slice(2);
  const inPath = argv[argv.indexOf("--in") + 1];
  const outJson = argv[argv.indexOf("--json") + 1];
  const outMd = argv[argv.indexOf("--md") + 1];
  let live = null;
  if (inPath && inPath !== "none") {
    try {
      live = JSON.parse(readFileSync(inPath, "utf8"));
    } catch {
      live = null;
    }
  }
  const doc = extractA11y(live);
  mkdirSync(dirname(outJson), { recursive: true });
  writeFileSync(outJson, `${JSON.stringify(doc, null, 2)}\n`);
  writeFileSync(outMd, renderA11yMarkdown(doc));
  process.stdout.write(`A11Y_STATUS ${doc.status}\n`);
}

const invoked = process.argv[1] && process.argv[1].endsWith("a11y-extract.mjs");
if (invoked) {
  main();
}
