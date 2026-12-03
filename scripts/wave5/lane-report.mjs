#!/usr/bin/env node
/**
 * Render the six-row wave 5 lane table.
 * A hidden source patch is a failure. Founder yes is the next step.
 */
import { readFileSync, writeFileSync } from "node:fs";

export const REQUIRED_LANES = ["OH1", "OH2", "OH3", "OH4", "OH5", "OH6"];

export function assertLaneStatus(status) {
  if (!status || status.freeze_held !== true) throw new Error("FREEZE_BROKEN");
  if (status.patch_applied === true) throw new Error("HIDDEN_PATCH");
  if (!Array.isArray(status.rows) || status.rows.length !== 6) throw new Error("ROW_COUNT");
  const ids = status.rows.map((row) => row.lane);
  for (const lane of REQUIRED_LANES) {
    if (!ids.includes(lane)) throw new Error("ROW_MISSING");
  }
  for (const row of status.rows) {
    if (row.patch_applied === true) throw new Error("HIDDEN_PATCH");
    if (typeof row.next_step !== "string" || !row.next_step.toLowerCase().includes("founder yes")) {
      throw new Error("FOUNDER_STEP");
    }
  }
  if (typeof status.next_step !== "string" || !status.next_step.toLowerCase().includes("founder yes")) {
    throw new Error("FOUNDER_STEP");
  }
  return true;
}

export function renderLaneReport(status) {
  assertLaneStatus(status);
  const lines = [
    "# Open Hood wave 5 lane report",
    "",
    "Draft. Do not merge without founder yes.",
    "",
    `Freeze held: ${status.freeze_held}. Product source diff is empty.`,
    `Patch applied: false. Next step for a source performance or accessibility fix: ${status.next_step}`,
    "",
    "| Lane | Branch | Draft PR | Head | Status | Next step |",
    "| --- | --- | --- | --- | --- | --- |",
  ];
  for (const row of status.rows) {
    const cells = [
      row.lane,
      row.branch || "UNKNOWN",
      row.pr || "UNKNOWN",
      row.head || "UNKNOWN",
      row.status || "UNKNOWN",
      row.next_step,
    ].map((cell) => String(cell).replaceAll("|", "/").replaceAll("\n", " "));
    lines.push(`| ${cells.join(" | ")} |`);
  }
  lines.push("");
  lines.push("UNKNOWN stays UNKNOWN. A missing PR URL is a FAIL for that lane, not a guess.");
  lines.push("");
  return `${lines.join("\n")}`;
}

export function renderIdeas(rows) {
  const lines = [
    "# IDEAS + NEXT STEPS",
    "",
    "| Name | New? | Next step | Evidence |",
    "| --- | --- | --- | --- |",
  ];
  for (const row of rows) {
    const cells = [row.name, row.is_new, row.next_step, row.evidence].map((cell) =>
      String(cell).replaceAll("|", "/").replaceAll("\n", " "),
    );
    lines.push(`| ${cells.join(" | ")} |`);
  }
  lines.push("");
  lines.push("Run S10b: save what we learned, winning prompts, patterns, and fixes to project memory.");
  lines.push("");
  return lines.join("\n");
}

function main() {
  const argv = process.argv.slice(2);
  const statusPath = argv[argv.indexOf("--status") + 1];
  const out = argv[argv.indexOf("--out") + 1];
  const status = JSON.parse(readFileSync(statusPath, "utf8"));
  const md = renderLaneReport(status);
  if (out) writeFileSync(out, md);
  else process.stdout.write(md);
}

const invoked = process.argv[1] && process.argv[1].endsWith("lane-report.mjs");
if (invoked) {
  try {
    main();
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exit(1);
  }
}
