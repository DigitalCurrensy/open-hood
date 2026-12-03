#!/usr/bin/env node
/**
 * Parse Lighthouse JSON into the wave 5 scores contract.
 * No product source writes. Node builtins only.
 * Lighthouse is Apache-2.0. This script does not vendor it.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

export const SOURCE_FREEZE =
  "Do not fix. Founder said leave open-hood alone. No source edit.";

export const WAVE4_COMPARE = {
  source:
    "docs/wave4/lighthouse/scores.json on draft PR 27 head 47bf79199226b0cac8428811b7ffca6ee3c95b55",
  note: "Compare only. Do not force a match. That file is not edited by this wave.",
  mobile: { performance: 80, accessibility: 95, "best-practices": 100, seo: 100 },
  desktop: { performance: 100, accessibility: 95, "best-practices": 100, seo: 100 },
};

const CATEGORY_KEYS = ["performance", "accessibility", "best-practices", "seo"];

function assertScoreable(lhr) {
  if (!lhr || typeof lhr !== "object") {
    throw new Error("REFUSE_RUNTIME");
  }
  if (typeof lhr.fetchStatus === "number" && lhr.fetchStatus !== 200) {
    throw new Error("REFUSE_NON_200");
  }
  if (lhr.runtimeError) {
    throw new Error("REFUSE_RUNTIME");
  }
  if (!lhr.categories || typeof lhr.categories !== "object") {
    throw new Error("REFUSE_RUNTIME");
  }
}

function categoryScore(categories, key) {
  const cat = categories[key];
  if (!cat || typeof cat.score !== "number" || Number.isNaN(cat.score)) return null;
  return Math.round(cat.score * 100);
}

function snippetFromItem(item) {
  if (!item || typeof item !== "object") return null;
  const node = item.node && typeof item.node === "object" ? item.node : item;
  const snippet = node.snippet || node.selector || node.nodeLabel || node.explanation || null;
  if (!snippet || typeof snippet !== "string") return null;
  return snippet.slice(0, 240);
}

function auditsUnderOne(lhr, categoryId) {
  const cat = lhr.categories[categoryId];
  const refs = Array.isArray(cat?.auditRefs) ? cat.auditRefs : [];
  const rows = [];
  for (const ref of refs) {
    const audit = lhr.audits?.[ref.id];
    if (!audit || typeof audit.score !== "number") continue;
    if (!(audit.score < 1)) continue;
    const items = Array.isArray(audit.details?.items) ? audit.details.items : [];
    const nodes = [];
    for (const item of items) {
      const snippet = snippetFromItem(item);
      if (!snippet) continue;
      nodes.push({ snippet });
      if (nodes.length >= 5) break;
    }
    rows.push({
      id: ref.id,
      title: typeof audit.title === "string" ? audit.title : ref.id,
      score: audit.score,
      weight: typeof ref.weight === "number" ? ref.weight : 0,
      group: typeof ref.group === "string" ? ref.group : null,
      displayValue: typeof audit.displayValue === "string" ? audit.displayValue : null,
      numericValue: typeof audit.numericValue === "number" ? audit.numericValue : null,
      numericUnit: typeof audit.numericUnit === "string" ? audit.numericUnit : null,
      nodes,
    });
  }
  rows.sort((a, b) => a.score - b.score || a.id.localeCompare(b.id));
  return rows;
}

export function parseLighthouse(lhr) {
  assertScoreable(lhr);
  const categories = {};
  for (const key of CATEGORY_KEYS) {
    categories[key] = categoryScore(lhr.categories, key);
  }
  return {
    formFactor: lhr.configSettings?.formFactor || null,
    lighthouseVersion: lhr.lighthouseVersion || null,
    requestedUrl: lhr.requestedUrl || lhr.finalUrl || null,
    fetchStatus: typeof lhr.fetchStatus === "number" ? lhr.fetchStatus : 200,
    runtimeError: null,
    categories,
    performanceAudits: auditsUnderOne(lhr, "performance"),
    accessibilityAuditsUnder1: auditsUnderOne(lhr, "accessibility"),
  };
}

export function buildScoresDocument({ mobile, desktop, meta }) {
  if (!mobile?.categories || !desktop?.categories) {
    throw new Error("REFUSE_RUNTIME");
  }
  return {
    measured: true,
    url: meta.url,
    measured_at: meta.measured_at,
    main_sha: meta.main_sha,
    node: meta.node,
    lighthouse_version: mobile.lighthouseVersion || desktop.lighthouseVersion || null,
    chrome_path: meta.chrome_path,
    tools: {
      lighthouse: "Apache-2.0",
      chrome_for_testing: "BSD-3-Clause",
    },
    mobile: mobile.categories,
    desktop: desktop.categories,
    wave4_compare: WAVE4_COMPARE,
    performance_audit_ids_mobile: mobile.performanceAudits.map((row) => row.id),
    performance_audit_ids_desktop: desktop.performanceAudits.map((row) => row.id),
    accessibility_audit_ids_mobile: mobile.accessibilityAuditsUnder1.map((row) => row.id),
    font_resolve_error: meta.font_resolve_error === true,
    source_freeze: SOURCE_FREEZE,
  };
}

export function assertScoresSchema(doc) {
  if (!doc || doc.measured !== true) throw new Error("SCHEMA");
  if (typeof doc.url !== "string" || !doc.url.startsWith("http://127.0.0.1")) {
    throw new Error("SCHEMA");
  }
  for (const side of ["mobile", "desktop"]) {
    for (const key of CATEGORY_KEYS) {
      if (typeof doc[side]?.[key] !== "number") throw new Error("SCHEMA");
    }
  }
  if (!Array.isArray(doc.performance_audit_ids_mobile)) throw new Error("SCHEMA");
  if (!doc.performance_audit_ids_mobile.every((id) => typeof id === "string" && id.length > 0)) {
    throw new Error("SCHEMA");
  }
  if (!Array.isArray(doc.performance_audit_ids_desktop)) throw new Error("SCHEMA");
  if (doc.source_freeze !== SOURCE_FREEZE) throw new Error("SCHEMA");
  if (doc.wave4_compare?.mobile?.performance !== 80) throw new Error("SCHEMA");
  if (doc.wave4_compare?.desktop?.performance !== 100) throw new Error("SCHEMA");
  if (typeof doc.font_resolve_error !== "boolean") throw new Error("SCHEMA");
  return true;
}

function argValue(argv, flag) {
  const index = argv.indexOf(flag);
  if (index === -1 || !argv[index + 1]) {
    throw new Error(`MISSING_ARG ${flag}`);
  }
  return argv[index + 1];
}

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

export function writeParsedReports({ mobilePath, desktopPath, outDir, meta }) {
  const mobile = parseLighthouse(readJson(mobilePath));
  const desktop = parseLighthouse(readJson(desktopPath));
  const scores = buildScoresDocument({ mobile, desktop, meta });
  assertScoresSchema(scores);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(`${outDir}/scores.json`, `${JSON.stringify(scores, null, 2)}\n`);
  writeFileSync(
    `${outDir}/audits-mobile.json`,
    `${JSON.stringify({ form_factor: "mobile", category_score: mobile.categories.performance, audits: mobile.performanceAudits }, null, 2)}\n`,
  );
  writeFileSync(
    `${outDir}/audits-desktop.json`,
    `${JSON.stringify({ form_factor: "desktop", category_score: desktop.categories.performance, audits: desktop.performanceAudits }, null, 2)}\n`,
  );
  writeFileSync(
    `${outDir}/a11y-mobile.json`,
    `${JSON.stringify({ form_factor: "mobile", category_score: mobile.categories.accessibility, audits_under_1: mobile.accessibilityAuditsUnder1 }, null, 2)}\n`,
  );
  return scores;
}

function main() {
  const argv = process.argv.slice(2);
  const outDir = argValue(argv, "--out");
  const fontFlag = argValue(argv, "--font-resolve-error");
  if (fontFlag !== "true" && fontFlag !== "false") {
    throw new Error("FONT_FLAG");
  }
  const meta = {
    url: argValue(argv, "--url"),
    measured_at: new Date().toISOString(),
    main_sha: argValue(argv, "--sha"),
    node: process.version,
    chrome_path: argValue(argv, "--chrome"),
    font_resolve_error: fontFlag === "true",
  };
  if (!meta.url.startsWith("http://127.0.0.1")) {
    throw new Error("REFUSE_HOST");
  }
  mkdirSync(dirname(`${outDir}/scores.json`), { recursive: true });
  const scores = writeParsedReports({
    mobilePath: argValue(argv, "--mobile"),
    desktopPath: argValue(argv, "--desktop"),
    outDir,
    meta,
  });
  process.stdout.write(
    `PARSED mobile_perf=${scores.mobile.performance} desktop_perf=${scores.desktop.performance} audits=${scores.performance_audit_ids_mobile.join(",")}\n`,
  );
}

const invoked = process.argv[1] && process.argv[1].endsWith("lighthouse-parse.mjs");
if (invoked) {
  try {
    main();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`${message}\n`);
    if (message.startsWith("REFUSE_NON_200") || message.startsWith("REFUSE_RUNTIME")) {
      process.exit(3);
    }
    process.exit(1);
  }
}
