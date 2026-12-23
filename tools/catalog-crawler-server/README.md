# catalog-crawler-server — unattended Daiso pipeline (Naver server)

One cron entry runs `run-pipeline.sh`, which does:

1. **Locks** — ZARI-only `flock` on `$ZARI_HOME/pipeline.lock` (no overlap) and, for the
   whole browser phase, the shared `/var/lock/zecbot-browser.lock` (waits ≤5 min, then
   exits cleanly with `status.json` = `skipped/browser_lock_busy`).
2. **Browser phase** (`crawl.ts`, Chrome under Xvfb, memory-capped scope, `nice`/`ionice`):
   the repo crawl scheduler (allowlisted hosts only, robots.txt, Crawl-delay ≥ 30 s,
   `dailyPerHost`, block detection → host paused) over the categories in
   `$ZARI_HOME/pipeline.json`; then detail pages for missing evidence or changes to
   the product name, page text or extraction rules. A page fingerprint and rule
   version in each detail file keep refreshes within the existing detail cap. Each run creates a private temporary directory (0700) for images
   and Tesseract tiles. Only text and processing metadata are kept in `detail/<pdNo>.json`.
   Incomplete OCR stays eligible for a later run and is listed in `crawl-result.json`
   under `detail.reprocess`. A STOP during collection also prevents publication.
   Default UA, no proxy, no login, no captcha handling: any block stops the run.
3. **Publish phase** (`publish.ts`): sizes from name/option text, then OCR text
   with explicit units. Conflicting sizes are withheld. DeepSeek Flash can confirm a
   single labelled measurement within `deepseekMaxCalls` and results are cached in
   `dims-cache.json`. Previously published sizes and confirmed pack values are kept
   except for the old automatic purchase-control inference. When new dimensions
   disagree with published values, `dimension-review.json` keeps the latest conflict
   per product number until manual review, even across runs without evidence.
   `status.json` lists these numbers under `dimensionReview`. The bundle is built and
   reviewed by the repo's Rust `catalog_bundle_tool` and gated: no publish on a block,
   an error spike, validator codes, rejected items, or an item drop > `maxDropRatio`
   (20%). If nothing changed nothing is uploaded. Otherwise bundle + manifest are
   uploaded, the public bundle is verified byte-for-byte, then `latest.json` is
   repointed. The public baseline must pass Rust review before building and remain
   unchanged before the pointer update. Old bundles are never deleted.
4. **Status** — The wrapper assigns a fresh `ZARI_RUN_ID` under the lock. Publication
   requires a successful `crawl-result.json` with the same ID. Each stage atomically
   replaces `$ZARI_HOME/status.json` with `runId`, `stage` and `exitCode` (null while
   running). A completed publication report includes last run KST, result, reasons, counts,
   DeepSeek calls, peak memory, duration, published bundle id. Logs:
   `$ZARI_HOME/logs/run-YYYYMMDD-HHMM.log`, kept 14 days.

Timeout: 75 min browser phase, 90 min total.

Only a verified public bundle ID and checksum yield `published`. An uncertain
pointer update leaves `$ZARI_HOME/publish-pending.json` and reports
`verification_pending` with a nonzero exit. This blocks subsequent runs. An operator
must reconcile the public pointer and bundle against the recorded previous and
intended versions before clearing the file. A successful `--dry-run` exits zero.

## Layout on the server (`ZARI_HOME=/opt/zari-crawler`)

| Path | What |
| --- | --- |
| `app/` | this repo's `tools/catalog-crawler-{bot,server}`, `tools/catalog-extension`, `apps/web/src/contracts/generated`, `node_modules` (playwright-core), `REVISION` |
| `bin/catalog_bundle_tool` | `cargo build --release -p zari-core --example catalog_bundle_tool` from the same commit |
| `node/` | Node 24 |
| `pipeline.json` | categories, caps, `publicBase`, `bucket`, `skipIds` (see `config.ts`) |
| `secrets/deepseek.env` | `DEEPSEEK_API_KEY=…` (root, 600) |
| `secrets/r2.env` | `ACCESS_KEY_ID=…`, `SECRET_ACCESS_KEY=…`, `ENDPOINT=https://<account>.r2.cloudflarestorage.com` — an R2 token limited to the catalog bucket (root, 600) |
| `state/` | crawl scheduler state (queue, hosts, items, Chrome profile); `state/STOP` pauses runs |

Run by hand: `ZARI_HOME=/opt/zari-crawler /opt/zari-crawler/app/tools/catalog-crawler-server/run-pipeline.sh`
(add `--dry-run` to build and validate without uploading).

Cron (server clock is KST): `0 3 * * * ZARI_HOME=/opt/zari-crawler /opt/zari-crawler/app/tools/catalog-crawler-server/run-pipeline.sh`
