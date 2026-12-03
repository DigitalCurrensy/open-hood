# W23 proof

Repo: DigitalCurrensy/open-hood
Lane: W23
Base: main
Main sha measured: 83a529b72abd939a78cb664097dabf8ff000dee4
Main subject: a04: wire auth for open-hood (#17)
Host: Linux x86_64
node: v22.23.3
npm: 10.9.9
Measured: 2026-12-03T08:57:31Z to 2026-12-03T08:57:32Z

## Wave line vs live

Wave proof line (2026-12-03): A04 Lighthouse NOT RUN.

Live at measurement:

- A04 #17 is MERGED. It is the main HEAD above.
- A10 #18, A16 #19, A21 #20, A27 #21 are open drafts.
- package.json:10 defines a test script.

Difference: A04 is merged. Lighthouse is still NOT RUN. The existing suite was run on main.

## Test command

File: package.json:10

Command: npm test

Script: node --experimental-strip-types --test src/lib/agent/spoken-quote.test.ts src/lib/agent/safety.test.ts

Install: not started. The two files import node:test, node:assert/strict, and local .ts files only.

Time box: 240 seconds. Exit code 0. Finished in about 1 second. Not a timeout.

## Result

Runner summary:

- tests 7
- suites 0
- pass 7
- fail 0
- cancelled 0
- skipped 0
- todo 0
- duration_ms 354.091504
- exit 0

Named tests, all ok:

- medical swallow is sealed
- invent spec is sealed
- card dump is sealed
- normal quote is open
- spoken cabin quote becomes a book line
- short cabin line normalizes to the book name
- book-shaped cabin line stays intact

node printed MODULE_TYPELESS_PACKAGE_JSON for both files. The run still exited 0.

## Lighthouse and S3b

command -v lighthouse: not found
command -v google-chrome: not found
command -v google-chrome-stable: not found
command -v chromium: not found
command -v chromium-browser: not found
command -v chrome: not found

Lighthouse: NOT RUN
S3b Lighthouse gate: NOT RUN
Reason: lighthouse and chrome are not on PATH. Not installed. No score. Not a PASS.

## UNKNOWN

- Lighthouse score

Draft. Do not merge without founder yes.
