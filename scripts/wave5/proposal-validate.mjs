#!/usr/bin/env node
/**
 * Validate and render the wave 5 performance proposal.
 * Every row is an ARCHIE proposal. Nothing here is a founder decision.
 * Nothing here is applied to product source.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

export const ARCHIE_LABEL = "ARCHIE proposal";
export const SOURCE_FREEZE =
  "Do not fix. Founder said leave open-hood alone. No source edit.";

const CATALOG = {
  "unused-javascript": {
    file: "served chunk 05tem0visqf24.js",
    change:
      "Do not delete product features for this audit. The mobile trace names one script, transferred about 71 KiB with about 26 KiB unused. The on-disk chunk contains react-dom and does not contain the string tesseract. Leave the app code frozen.",
    why: "26 KiB is not the mobile 80. LCP, FCP, and Speed Index scored 1. The weighted miss is CLS plus some total blocking time.",
    risk: "Chasing a framework chunk can break hydration for a few KiB.",
  },
  "legacy-javascript-insight": {
    file: "served chunk 05tem0visqf24.js",
    change:
      "Same framework chunk, about 14 KiB of legacy transforms. Do not add a browserslist in this wave. A later founder-yes patch would inspect that chunk before any compile target change.",
    why: "Legacy bytes sit in the React runtime chunk, not in a page the owner reads.",
    risk: "A newer target can drop an older waiting-room phone.",
  },
  "render-blocking-insight": {
    file: "src/app/layout.tsx",
    change:
      "The blocking request is the generated CSS chunk 1rp-_8ph2hf0u.css (about 11 KiB, about 150 ms). That file starts with @font-face for Big Shoulders Stencil. Do not add another head asset. A founder-yes patch would cut unused font weights.",
    why: "The phone waits on the font CSS before first paint. Estimated savings are about 150 ms, not the whole 20 point gap.",
    risk: "Dropping a weight the nav uses changes the lockup.",
  },
  "network-dependency-tree-insight": {
    file: "src/app/layout.tsx",
    change:
      "The longest chain is the document, then the same font CSS, about 86 ms. No third-party origin was preconnected and none was a preconnect candidate. Do not add a preconnect.",
    why: "The chain is self-hosted font CSS, not a tracker.",
    risk: "A preconnect to a host the page does not call wastes a socket and looks like a tracker.",
  },
  "layout-shifts": {
    file: "src/app/layout.tsx",
    change:
      "Two shifts: footer.no-print (about 0.244 of the score) and main#main. On a 412 px wide viewport the main box was about 8815 px tall and the footer started near y=9351. The build skips a size-adjusted fallback for Big Shoulders Stencil while font-display is swap. A founder-yes patch would give that display face a metric fallback so the footer does not jump, and would ask whether the home document should be that tall.",
    why: "CLS 0.285 is the metric that pulls mobile performance to 80. Desktop thresholds scored 100 on the same build.",
    risk: "A fallback metric that is wrong still shifts, and folding the home page hides a stamp.",
  },
  "cls-culprits-insight": {
    file: "src/app/layout.tsx",
    change:
      "Same nodes as layout-shifts. Footer is the larger culprit. Do not patch the footer component until the font fallback is tested on a phone width.",
    why: "The insight and the layout-shifts audit name the same move.",
    risk: "Editing the footer markup misses the font swap that moves it.",
  },
  "cumulative-layout-shift": {
    file: "src/app/layout.tsx",
    change:
      "Measured CLS 0.285 (score 0.42). With LCP 0.9 s, FCP 0.9 s, and Speed Index 1.0 s all at score 1, this metric plus total blocking time is the mobile 80. No source edit in this wave.",
    why: "Lighthouse weights CLS at 25 percent. 0.285 is a large miss. 0.10 + 0.10 + 0.25 + 0.30*0.81 + 0.25*0.42 is about 0.80.",
    risk: "Treating a green LCP as the bug would send the patch at the wrong node.",
  },
  "total-blocking-time": {
    file: "UNKNOWN",
    change:
      "Measured 280 ms (score 0.81). The audit items did not name a long task URL. Do not blame a component that was not in the trace.",
    why: "Total blocking time is the other weighted miss, about 30 percent of the score. 280 ms is real and smaller than the CLS miss.",
    risk: "A guessed split of Ask or GarageBay can break the demo for a task we did not see.",
  },
  "max-potential-fid": {
    file: "UNKNOWN",
    change: "Measured 330 ms (score 0.29). No item URL. Leave it as a trace gap, not a patch.",
    why: "This audit is recorded. It is not proof of a specific function.",
    risk: "Inventing a handler to defer would be a fake fix.",
  },
  interactive: {
    file: "UNKNOWN",
    change: "Time to interactive 3.9 s (score 0.88). No item named a file. Do not add a client island and do not remove one without a trace.",
    why: "TTI moves with main-thread quiet time. It is not the 20 point gap by itself.",
    risk: "Hiding GarageBay hides the VIN field, which is the product.",
  },
};

function genericItem(audit) {
  return {
    file: "UNKNOWN",
    change:
      "No source edit. The audit scored under 1. A file-level patch needs founder yes and a trace, not a guess.",
    why: audit.title
      ? `Measured audit ${audit.id}: ${audit.title}.`
      : `Measured audit ${audit.id} scored under 1.`,
    risk: "Naming the wrong file would ship a fake fix. Left UNKNOWN.",
  };
}

export function proposalsFromAudits(auditsDoc) {
  const audits = Array.isArray(auditsDoc?.audits) ? auditsDoc.audits : null;
  if (!audits) throw new Error("MISSING_AUDIT_LIST");
  const items = audits.map((audit) => {
    if (!audit || typeof audit.id !== "string" || !audit.id) {
      throw new Error("MISSING_AUDIT_ID");
    }
    const known = CATALOG[audit.id] || genericItem(audit);
    return {
      audit_id: audit.id,
      label: ARCHIE_LABEL,
      applied: false,
      file: known.file,
      change: known.change,
      why: known.why,
      risk: known.risk,
      score: typeof audit.score === "number" ? audit.score : null,
      display_value: audit.displayValue || null,
    };
  });
  return {
    label: ARCHIE_LABEL,
    applied: false,
    source_freeze: SOURCE_FREEZE,
    founder_quote: SOURCE_FREEZE,
    note: "These rows are an ARCHIE proposal. They are not a founder decision and they are not applied.",
    measured_from: "docs/wave5/lighthouse/audits-mobile.json",
    items,
  };
}

export function validateProposal(doc, measuredIds) {
  if (!doc || typeof doc !== "object") throw new Error("PATCH_CLAIMED");
  if (doc.applied !== false) throw new Error("PATCH_CLAIMED");
  if (doc.label !== ARCHIE_LABEL) throw new Error("LABEL");
  if (doc.source_freeze !== SOURCE_FREEZE) throw new Error("FREEZE_LINE");
  if (!Array.isArray(doc.items) || doc.items.length === 0) throw new Error("EMPTY");
  const seen = [];
  for (const item of doc.items) {
    if (!item || typeof item.audit_id !== "string" || item.audit_id.length === 0) {
      throw new Error("MISSING_AUDIT_ID");
    }
    if (item.applied !== false) throw new Error("PATCH_CLAIMED");
    if (item.label !== ARCHIE_LABEL) throw new Error("LABEL");
    for (const key of ["file", "change", "why", "risk"]) {
      if (typeof item[key] !== "string" || item[key].length === 0) throw new Error("FIELD");
    }
    if (item.change.toLowerCase().includes("patch applied")) throw new Error("PATCH_CLAIMED");
    seen.push(item.audit_id);
  }
  if (Array.isArray(measuredIds)) {
    const have = new Set(seen);
    for (const id of measuredIds) {
      if (!have.has(id)) throw new Error("MISSING_AUDIT_ID");
    }
  }
  return true;
}

export function renderMarkdown(doc) {
  validateProposal(doc);
  const lines = [
    "# Open Hood wave 5 performance proposal",
    "",
    "ARCHIE proposal. Not a founder decision. Not applied.",
    "",
    `Founder quote from wave 4 draft #27: ${doc.founder_quote}`,
    "",
    "Product source stays frozen. This file does not change `src/`, `app/`, `apps/`, `public/`, `next.config.ts`, or `package.json`.",
    "",
    "| Audit id | Score | File | Change | Why | Risk |",
    "| --- | --- | --- | --- | --- | --- |",
  ];
  for (const item of doc.items) {
    const score = item.score === null || item.score === undefined ? "UNKNOWN" : String(item.score);
    const cells = [item.audit_id, score, item.file, item.change, item.why, item.risk].map((cell) =>
      String(cell).replaceAll("|", "/").replaceAll("\n", " "),
    );
    lines.push(`| ${cells.join(" | ")} |`);
  }
  lines.push("");
  lines.push("Waiting on founder: yes or no before any row is applied.");
  lines.push("");
  return lines.join("\n");
}

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function main() {
  const argv = process.argv.slice(2);
  const command = argv[0] || "check";
  if (command === "build") {
    const auditsPath = argv[argv.indexOf("--audits") + 1];
    const outJson = argv[argv.indexOf("--json") + 1];
    const outMd = argv[argv.indexOf("--md") + 1];
    const doc = proposalsFromAudits(readJson(auditsPath));
    validateProposal(
      doc,
      doc.items.map((item) => item.audit_id),
    );
    mkdirSync(dirname(outJson), { recursive: true });
    writeFileSync(outJson, `${JSON.stringify(doc, null, 2)}\n`);
    writeFileSync(outMd, renderMarkdown(doc));
    process.stdout.write(`PROPOSAL_ITEMS ${doc.items.length}\n`);
    return;
  }
  if (command === "check") {
    const jsonPath = argv[argv.indexOf("--json") + 1];
    const mdPath = argv[argv.indexOf("--md") + 1];
    const doc = readJson(jsonPath);
    validateProposal(doc);
    const md = readFileSync(mdPath, "utf8");
    if (md !== renderMarkdown(doc)) throw new Error("MARKDOWN_DRIFT");
    process.stdout.write("PROPOSAL_OK\n");
    return;
  }
  throw new Error("USAGE");
}

const invoked = process.argv[1] && process.argv[1].endsWith("proposal-validate.mjs");
if (invoked) {
  try {
    main();
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exit(1);
  }
}
