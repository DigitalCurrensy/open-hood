import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  assertScoresSchema,
  buildScoresDocument,
  parseLighthouse,
  SOURCE_FREEZE,
} from "../../scripts/wave5/lighthouse-parse.mjs";

function lhr(overrides = {}) {
  return {
    lighthouseVersion: "13.7.0",
    requestedUrl: "http://127.0.0.1:34026/",
    configSettings: { formFactor: "mobile" },
    categories: {
      performance: {
        score: 0.8,
        auditRefs: [
          { id: "unused-javascript", weight: 0, group: "diagnostics" },
          { id: "mainthread-work-breakdown", weight: 0, group: "diagnostics" },
          { id: "first-contentful-paint", weight: 10, group: "metrics" },
        ],
      },
      accessibility: {
        score: 0.95,
        auditRefs: [
          { id: "label", weight: 7, group: "a11y-names-labels" },
          { id: "label-content-name-mismatch", weight: 7, group: "a11y-names-labels" },
          { id: "document-title", weight: 7, group: "a11y-names-labels" },
        ],
      },
      "best-practices": { score: 1, auditRefs: [{ id: "errors-in-console", weight: 1 }] },
      seo: { score: 1, auditRefs: [{ id: "document-title", weight: 1 }] },
    },
    audits: {
      "unused-javascript": {
        title: "Reduce unused JavaScript",
        score: 0.5,
        displayValue: "Est savings of 120 KiB",
        numericValue: 120000,
        numericUnit: "byte",
        details: { items: [{ url: "http://127.0.0.1:34026/_next/static/chunks/app.js" }] },
      },
      "mainthread-work-breakdown": {
        title: "Minimize main-thread work",
        score: 1,
        numericValue: 400,
        numericUnit: "millisecond",
      },
      "first-contentful-paint": {
        title: "First Contentful Paint",
        score: 0.9,
        displayValue: "1.8 s",
        numericValue: 1800,
        numericUnit: "millisecond",
      },
      label: {
        title: "Form elements do not have associated labels",
        score: 0,
        details: {
          items: [{ node: { snippet: "<input id=\":r1:\" type=\"file\">", selector: "input" } }],
        },
      },
      "label-content-name-mismatch": {
        title: "Elements with visible text labels do not have matching accessible names",
        score: 0,
        details: {
          items: [{ node: { snippet: "<button>Choose photo</button>", explanation: "mismatch" } }],
        },
      },
      "document-title": { title: "Document has a title", score: 1 },
      "errors-in-console": { title: "No browser errors", score: 1 },
    },
    ...overrides,
  };
}

test("parser fixture keeps audits under 1 and drops a perfect score", () => {
  const parsed = parseLighthouse(lhr());
  assert.equal(parsed.categories.performance, 80);
  assert.equal(parsed.categories.accessibility, 95);
  assert.equal(parsed.categories["best-practices"], 100);
  assert.equal(parsed.categories.seo, 100);
  const ids = parsed.performanceAudits.map((row) => row.id);
  assert.ok(ids.includes("unused-javascript"));
  assert.ok(ids.includes("first-contentful-paint"));
  assert.equal(ids.includes("mainthread-work-breakdown"), false);
  const unused = parsed.performanceAudits.find((row) => row.id === "unused-javascript");
  assert.equal(unused.score, 0.5);
  assert.equal(parsed.accessibilityAuditsUnder1.length, 2);
  assert.equal(parsed.accessibilityAuditsUnder1[0].nodes[0].snippet.includes("input"), true);
});

test("refuse to score a non-200 and a runtime error", () => {
  assert.throws(() => parseLighthouse(lhr({ fetchStatus: 500 })), /REFUSE_NON_200/);
  assert.throws(() => parseLighthouse(lhr({ runtimeError: { code: "NO_NAVSTART" } })), /REFUSE_RUNTIME/);
  assert.throws(() => parseLighthouse({ fetchStatus: 200 }), /REFUSE_RUNTIME/);
  assert.doesNotThrow(() => parseLighthouse(lhr({ fetchStatus: 200 })));
});

test("serve script binds 127.0.0.1 only", () => {
  const text = readFileSync(new URL("../../scripts/wave5/serve-loopback.sh", import.meta.url), "utf8");
  assert.match(text, /127\.0\.0\.1/);
  assert.match(text, /WAVE5_HOST/);
  assert.match(text, /REFUSE_HOST/);
  assert.equal(text.includes("0.0.0.0"), false);
  assert.match(text, /npx next start -H 127\.0\.0\.1/);
});

test("scores schema accepts a real document and rejects a missing audit id list", () => {
  const mobile = parseLighthouse(lhr());
  const desktop = parseLighthouse(lhr({ configSettings: { formFactor: "desktop" } }));
  desktop.categories.performance = 100;
  const doc = buildScoresDocument({
    mobile,
    desktop,
    meta: {
      url: "http://127.0.0.1:34026/",
      measured_at: "2026-12-03T21:00:00.000Z",
      main_sha: "dc826cc808894daa16bba88a642dd1937bbc53b5",
      node: "v22.23.3",
      chrome_path: "/opt/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell",
      font_resolve_error: false,
    },
  });
  assert.equal(assertScoresSchema(doc), true);
  assert.equal(doc.source_freeze, SOURCE_FREEZE);
  assert.equal(doc.wave4_compare.mobile.performance, 80);
  assert.deepEqual(doc.performance_audit_ids_mobile, ["unused-javascript", "first-contentful-paint"]);
  const broken = { ...doc, performance_audit_ids_mobile: undefined };
  assert.throws(() => assertScoresSchema(broken), /SCHEMA/);
});

test("parser and runner do not write a product source tree", () => {
  const parser = readFileSync(new URL("../../scripts/wave5/lighthouse-parse.mjs", import.meta.url), "utf8");
  const runner = readFileSync(new URL("../../scripts/wave5/lighthouse-run.sh", import.meta.url), "utf8");
  const self = readFileSync(new URL(import.meta.url), "utf8");
  const productDir = ["/", "s", "r", "c", "/"].join("");
  const writeCall = ["write", "FileSync"].join("");
  assert.equal(parser.includes(productDir), false);
  assert.equal(runner.includes(productDir), false);
  assert.equal(self.includes(writeCall), false);
  assert.equal(parser.includes(writeCall), true);
  assert.match(parser, /outDir/);
});
