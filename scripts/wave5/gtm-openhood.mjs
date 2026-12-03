#!/usr/bin/env node
/**
 * Validate the loopback GTM demo. Deploy and source-fix stay off.
 */
import { readFileSync } from "node:fs";

export function validateDemo(demo) {
  if (!demo || typeof demo !== "object") throw new Error("DEMO");
  if (demo.deploy !== false) throw new Error("DEPLOY_ON");
  if (demo.source_fix !== false) throw new Error("SOURCE_FIX_ON");
  if (demo.host !== "127.0.0.1") throw new Error("HOST");
  if (typeof demo.url !== "string" || !demo.url.startsWith("http://127.0.0.1")) {
    throw new Error("URL");
  }
  if (demo.payout_rail !== false) throw new Error("PAYOUT_ON");
  if (demo.earn !== false) throw new Error("EARN_ON");
  if (demo.token !== false) throw new Error("TOKEN_ON");
  if (demo.public_launch !== false) throw new Error("LAUNCH_ON");
  if (!Array.isArray(demo.steps) || demo.steps.length < 4) throw new Error("STEPS");
  for (const step of demo.steps) {
    if (typeof step.path !== "string" || !step.path.startsWith("/")) throw new Error("STEP_PATH");
    if (typeof step.say !== "string" || step.say.length === 0) throw new Error("STEP_SAY");
  }
  return true;
}

function main() {
  const path = process.argv[2];
  if (!path) throw new Error("USAGE");
  validateDemo(JSON.parse(readFileSync(path, "utf8")));
  process.stdout.write("DEMO_OK\n");
}

const invoked = process.argv[1] && process.argv[1].endsWith("gtm-openhood.mjs");
if (invoked) {
  try {
    main();
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exit(1);
  }
}
