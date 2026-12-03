# W15 scan fix

Verdict: the failing context is Vercel, not a GitHub Actions scan job. No source line was present in the GitHub log. The wave 1 files are outside this lane's file list, so they were not edited. Product code was not patched.

This is not labeled PREEXISTING. The parent commit's Vercel status succeeded. The pull request head's Vercel status failed.

## Live check vs the 2026-12-03 proof line

Proof said pull request 18 was UNSTABLE, with 1 failing context, and that the context name was not captured (UNKNOWN).

Live reads on 2026-12-03, head c7d7787e62c0a3556885283cd713e26ab0ea8730:

- First `gh pr view`: mergeStateStatus BEHIND, base main, draft true.
- `gh pr checks`:
  - `Vercel` fail. Description: deployment has failed. The status points at deployment dpl_GnkshA8wFQPZPmR3Uer4aziRXH4z and tells the reader to run `npx vercel inspect` for logs.
  - `Vercel Preview Comments` pass.
  - `check` pass, 1m27s, run 47065502195, job 144111338594.
- A later `gh pr view` returned mergeStateStatus UNKNOWN. The failing context name did not change.

Difference from the proof: the context name is Vercel, not unknown. mergeStateStatus was BEHIND, then UNKNOWN. It was not left as UNSTABLE in these reads.

## What the logs said

GitHub Actions `check` (workflow CI, job name `check`) succeeded. On main, `.github/workflows/ci.yml` runs `npm ci`, `npm test`, `npx tsc --noEmit`, and `npm run lint`. That job is green on this head. There is no failed scan step in that run.

Commit status API for the head: state failure, only context Vercel, description that the deployment failed.

Commit status API for the parent d8f185c44ba98abd4341cf9a37beb42c4defcdd5: state success, context Vercel, deployment has completed.

The Vercel build log body was not retrieved. No Vercel credential was used. `vercel inspect` was not run. File and line of a compile error: UNKNOWN.

## Wave 1 files, not edited

`gh pr diff 18 --name-only` is only:

- `dci-wiring/pay/fixtures/payment-intent.json`
- `dci-wiring/pay/payment-intents.mjs`
- `dci-wiring/pay/payment-intents.test.mjs`
- `dci-wiring/pay/s3b-text-scan.test.mjs`

Those paths are outside `docs/wave2/SCAN-FIX.md` and `dci-wiring/scan-fix/**`. Line numbers for a Vercel failure inside them are UNKNOWN. They were not edited.

## Security workflow

`gh workflow list` shows a workflow named security, id 383750473, registered path `.github/workflows/security.yml`, state active.

The contents API and the tree at main 80530eefa92119f6171102977edddec41856d78b contain only `.github/workflows/ci.yml`. Pull request 18 did not run a security or scan job.

This lane did not edit `.github/workflows`.

## Branch base

This branch is cut from main 80530eefa92119f6171102977edddec41856d78b (`a21: wire events for open-hood (#20)`). That main is ahead of pull request 18's base d8f185c44ba98abd4341cf9a37beb42c4defcdd5. This branch does not contain the pull request 18 pay files.

## Tests

Existing command from `package.json` scripts.test:

`node --experimental-strip-types --test src/lib/agent/spoken-quote.test.ts src/lib/agent/safety.test.ts`

That suite was run on this branch. Counts are in the pull request body.

Also ran `node --test dci-wiring/scan-fix/finding.test.mjs`.

`npm run lint`, `npx tsc --noEmit`, and `next build`: NOT RUN. Vercel log: NOT RUN.

## UNKNOWN

- The Vercel deployment error text (file, line, or project setting).
- Why the Actions registry still lists security.yml when that file is absent on this main.
- Whether a rebuild of head c7d7787e would fail again. Not run.
