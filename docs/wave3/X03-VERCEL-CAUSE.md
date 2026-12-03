# X03 Vercel cause

Lane X03. Repo open-hood. Branch wave3/x03-open-hood from origin/main. PR base main. This lane writes this doc only.

## Step 0

Live origin/main is dc826cc808894daa16bba88a642dd1937bbc53b5. Proof prefix dc826cc. Difference: none.
Live PR #24 head is e9449e778101267f78b2d75b092bb6b7480dfa67. Proof prefix e9449e7. Difference: none.
Existing test command in package.json scripts.test: node --experimental-strip-types --test src/lib/agent/spoken-quote.test.ts src/lib/agent/safety.test.ts
This lane did not run it. node_modules was not installed. npm install was not run.

## CLI

Vercel CLI 56.1.0 is on the machine. `vercel whoami` failed with: No existing credentials found. Please run `vercel login` or pass "--token".
`vercel inspect --logs` was not run, because the CLI is not logged in. No token was passed. No redeploy. No project setting change.

## Build log

Read only, Vercel list deployment events, id dpl_GnkshA8wFQPZPmR3Uer4aziRXH4z, builds 1.
Build id bld_hfb6lrh29. Clone line: Cloning github.com/DigitalCurrensy/open-hood (Branch: gtm/a10, Commit: c7d7787).

First error line: `> Build error occurred`
Next error line: `Error: Turbopack build failed with 9 errors:`
First file:line: `[next]/internal/font/google/big_shoulders_stencil_118cdf58.module.css:7:8`
Next error line: `Error: Module not found: Can't resolve '@vercel/turbopack-next/internal/font/google/font'`
The import trace names `./src/app/layout.tsx` and does not print a line number for that source file.
Closing line: `Error: [BUILD_UTILS_SPAWN_1] Command "npm run build" exited with 1`

Lines before that error are warnings, not the failure:
- Warning: Failed to find font override values for font `Big Shoulders Stencil`
- ./src/lib/book/store.ts:11:10 Warning: Dynamic filesystem access causes tracing of the whole project
- ./src/lib/contact/store.ts:22:10 Warning: Dynamic filesystem access causes tracing of the whole project

## Status API

`gh api` commit status for c7d7787e62c0a3556885283cd713e26ab0ea8730: context Vercel, state failure. The description names dpl_GnkshA8wFQPZPmR3Uer4aziRXH4z. The raw description string is not copied here because it contains a dash character this doc does not use.

Parent commit d8f185c44ba98abd4341cf9a37beb42c4defcdd5: `gh api` commit status context Vercel, state success, description "Deployment has completed". That matches the lane proof and PR #24 body (parent d8f185c Vercel success). d8f185c is an ancestor of c7d7787. It is also contained in origin/main.

## Not done

No product file was edited. No preview was created. No project setting was changed.

## S gates

S1: closes open-hood #24 Vercel cause, proof section 5 and section 7 X03.
S2: docs only.
S3b: n/a
S4: pinned house versions UNKNOWN.
S7: tests NOT RUN. Reason: this lane is the doc only, and npm install was not run.
