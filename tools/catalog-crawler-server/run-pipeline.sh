#!/bin/bash
# Unattended ZARI catalog pipeline for the Naver server (cron entry point).
#   ZARI_HOME=/opt/zari-crawler /opt/zari-crawler/app/tools/catalog-crawler-server/run-pipeline.sh [--dry-run]
# Needs: $ZARI_HOME/node (Node 24), app/ (repo subset with node_modules/playwright-core),
#        bin/catalog_bundle_tool (built from the same commit), Chrome, xvfb-run, tesseract kor+eng,
#        secrets/deepseek.env (DEEPSEEK_API_KEY=..., 600) and secrets/r2.env (ACCESS_KEY_ID/SECRET_ACCESS_KEY/ENDPOINT, 600).
# Locks: ZARI-only flock (no overlap) + shared /var/lock/zecbot-browser.lock for the browser phase.
# Guards: total timeout 90 min, browser phase in a memory-capped scope, nice/ionice.
set -uo pipefail
ZARI_HOME=${ZARI_HOME:-/opt/zari-crawler}
APP="$ZARI_HOME/app/tools/catalog-crawler-server"
LOGDIR="$ZARI_HOME/logs"
mkdir -p "$LOGDIR"
find "$LOGDIR" -maxdepth 1 -name 'run-*.log' -mtime +14 -delete 2>/dev/null
LOG="$LOGDIR/run-$(TZ=Asia/Seoul date +%Y%m%d-%H%M).log"
exec >>"$LOG" 2>&1
umask 077
note() { echo "$(date -u +%FT%TZ) $*"; }
status() { # stage result [exit code] [reason]
  python3 - "$ZARI_HOME" "$START" "$@" <<'PY' || exit 1
import datetime, json, os, sys, tempfile, time

home, start, stage, result, *args = sys.argv[1:]
path = os.path.join(home, 'status.json')
code = int(args[0]) if args else None
run = os.environ['ZARI_RUN_ID']
kst = datetime.timezone(datetime.timedelta(hours=9))
state = dict(runId=run, stage=stage, exitCode=code, result=result, reasons=args[1:],
             lastRunKst=datetime.datetime.fromtimestamp(int(start), kst).strftime('%F %H:%M KST'))
failed = False
if result == 'finish':
    # Preserve publisher details only for a matching, completed process.
    try:
        with open(path) as f:
            report = json.load(f)
    except (OSError, ValueError):
        report = None
    pending = os.path.exists(os.path.join(home, 'publish-pending.json'))
    allowed = ('published', 'no_change', 'built_dry_run') if code == 0 else ('error', 'not_published', 'verification_pending')
    if (isinstance(report, dict) and report.get('runId') == run and report.get('stage') == stage
            and report.get('exitCode') == code and report.get('result') in allowed
            and (not pending or report['result'] == 'verification_pending')):
        state = report
    else:
        failed = code == 0
        state.update(exitCode=code or 1, result='verification_pending' if pending else 'error',
                     reasons=['invalid_publish_status' if failed else f'publish_exit_{code}'])
state['durationSec'] = int(time.time()) - int(start)
with tempfile.NamedTemporaryFile(mode='w', dir=home, delete=False) as f:
    json.dump(state, f, ensure_ascii=False, indent=1)
os.replace(f.name, path)
if failed:
    sys.exit(1)
PY
}
exec 8>"$ZARI_HOME/pipeline.lock"
if ! flock -n 8; then note "skip: previous ZARI run still active"; exit 0; fi

export PATH="$ZARI_HOME/node/bin:$PATH" ZARI_HOME ZARI_BUNDLE_TOOL="$ZARI_HOME/bin/catalog_bundle_tool" HOME=/root
START=$(date +%s)
ZARI_RUN_ID=$(python3 -c 'import uuid; print(uuid.uuid4())') || exit 1
export ZARI_RUN_ID
status preflight running
if [ -e "$ZARI_HOME/publish-pending.json" ]; then
  note "previous publication needs verification"; status preflight verification_pending 1 previous_publication_unverified; exit 1
fi
if [ -f "$ZARI_HOME/secrets/deepseek.env" ]; then set -a; . "$ZARI_HOME/secrets/deepseek.env"; set +a; fi
if [ -f "$ZARI_HOME/state/STOP" ]; then note "skip: STOP file present"; status preflight skipped 0 stop_file; exit 0; fi
note "start pipeline $(cat "$ZARI_HOME/app/REVISION" 2>/dev/null)"
status crawl running
rm -f "$ZARI_HOME/crawl-result.json"

MEM=(); if command -v systemd-run >/dev/null && [ "$(id -u)" = 0 ]; then
  MEM=(systemd-run --scope --quiet --collect -p MemoryMax=${ZARI_MEM_MAX:-700M} -p MemorySwapMax=${ZARI_SWAP_MAX:-400M});
fi
# Browser phase: wait up to 5 min for the shared browser lock, else skip cleanly.
timeout --kill-after=60 75m flock -w 300 -E 75 /var/lock/zecbot-browser.lock \
  "${MEM[@]}" nice -n 10 ionice -c3 xvfb-run -a -s "-screen 0 1280x900x24" node "$APP/crawl.ts"
rc=$?
if [ $rc -eq 75 ]; then note "skip: zecbot browser lock busy"; status crawl skipped 75 browser_lock_busy; exit 0; fi
note "crawl phase exit=$rc"
if [ "$rc" -ne 0 ]; then status crawl not_published "$rc" "crawl_exit_$rc"; exit "$rc"; fi
if [ -f "$ZARI_HOME/state/STOP" ]; then status crawl not_published 1 stop_file; exit 1; fi
LEFT=$(( 90*60 - ($(date +%s) - START) - 30 ))
[ $LEFT -lt 120 ] && LEFT=120
status publish running
timeout --kill-after=30 ${LEFT}s nice -n 10 node "$APP/publish.ts" "$@"
rc=$?
note "publish phase exit=$rc duration=$(( $(date +%s) - START ))s"
status publish finish "$rc"
exit "$rc"
