#!/usr/bin/env node
/**
 * Inventory apps/native. Never creates ios/ or android/.
 * Does not run a store build and does not add a package.
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";

export function inventory(root) {
  const nativeDir = join(root, "apps", "native");
  const present = existsSync(nativeDir) && statSync(nativeDir).isDirectory();
  const result = {
    root,
    apps_native: present,
    paths: [],
    scripts: {},
    ios_dir: false,
    android_dir: false,
    built: false,
    build_status: "NOT RUN",
    build_reason:
      "apps/native scripts ios and android call expo run:ios and expo run:android. Those need an Apple or Google toolchain and a paid or signed account this host does not use. No new package was installed. Directories were not created.",
  };
  if (!present) return result;
  const names = readdirSync(nativeDir);
  result.paths = names.map((name) => `apps/native/${name}`).sort();
  result.ios_dir = existsSync(join(nativeDir, "ios"));
  result.android_dir = existsSync(join(nativeDir, "android"));
  const pkgPath = join(nativeDir, "package.json");
  if (existsSync(pkgPath)) {
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
    result.scripts = pkg.scripts && typeof pkg.scripts === "object" ? pkg.scripts : {};
    result.name = typeof pkg.name === "string" ? pkg.name : null;
  }
  return result;
}

function main() {
  const argv = process.argv.slice(2);
  const root = argv[argv.indexOf("--root") + 1] || process.cwd();
  const out = argv[argv.indexOf("--out") + 1];
  const doc = inventory(root);
  if (out) {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, `${JSON.stringify(doc, null, 2)}\n`);
  } else {
    process.stdout.write(`${JSON.stringify(doc, null, 2)}\n`);
  }
}

const invoked = process.argv[1] && process.argv[1].endsWith("native-inventory.mjs");
if (invoked) main();
