# 치수 수집 봇 런북

## 현재 구현 범위

- **웹 앱**은 판매처를 크롤링하지 않는다. `#/catalog`에서는 파일을 가져오고, `#/space-fit`에서는 빌드 시 `VITE_ZARI_CATALOG_R2_BASE`로 지정한 공개 R2의 v1 번들을 읽는다. 자료 갱신에 실패하면 같은 출처의 캐시를 재검증해 사용할 수 있다.
- **다이소 서버 수집기**(PR #139·#142·#144)는 [서버 런북](../tools/catalog-crawler-server/README.md)의 `run-pipeline.sh`로 실행한다. 상세 이미지에서 OCR로 치수·묶음 근거를 찾고 Rust로 번들을 검증한다. 수집 중 STOP이나 차단이 발생하면 게시하지 않는다. R2의 `latest.json` 갱신 결과가 불명확하면 `verification_pending`으로 기록하고 `publish-pending.json`이 남아 있는 동안 후속 게시를 막는다.
  - **치수 변경 감지**(PR #144, FIX-13) — 상품명·페이지 본문 해시나 추출 규칙 버전이 바뀌면 상세 재수집 대상으로 삼는다. 원격 이미지만 바뀐 경우는 감지하지 못한다. OCR 후보와 공개 치수가 다르면 공개 값을 유지한다. `status.json`의 `dimensionReview`에서 상품 번호를 찾고 `dimension-review.json`에서 상품별 최신 충돌을 수동으로 검토한다.
  - **실행 상태**(FIX-14) — 단계마다 `status.json`을 원자적으로 교체한다. `runId`로 실행을 구분하고 `stage`와 `exitCode`(진행 중에는 `null`)로 진행 상황을 확인한다. 같은 실행 ID로 수집에 성공한 `crawl-result.json`만 게시에 사용한다.
- **Chrome 확장 봇**은 [설계 결정](adr/SP-z-catalog-crawler.md)에 따른 별도 도구다. 아래 1–9절은 전용 프로필과 native host를 사용하는 이 봇의 절차다.

현재 서버 가동 여부, 판매처별 접근 가능 여부와 공개 R2 내용은 미확인이다. 과거 관찰은 문서 끝에 정리했다.

## 먼저 알아야 할 것

- **약관·IP 차단 위험.** 무인 자동 수집은 사이트 약관이 가장 자주 금지하는 행위 유형이다. 사용자의 IP가 차단되거나 계정 정책에 걸릴 수 있다. 소유자는 이 위험을 수용했지만 이 문서는 법률 자문이 아니다. 실행하는 사람이 책임진다. 위험을 줄이려면 시드를 적게, 상한을 낮게, 간격을 길게 두고 처음에는 한두 페이지로 시험한다.
- 모으는 것은 이름·브랜드·카테고리·상품 주소·가로/세로/높이 글자·가격 글자뿐이다. 이미지·후기·설명은 읽지 않는다. 항목은 모두 **미확인**이다.
- 로그인하지 않는다. 로그인·CAPTCHA·차단·403/429 화면이 보이면 그 호스트는 즉시 멈춘다. 우회하지 않는다.
- 앱은 아무것도 수집하지 않는다. 앱은 번들 파일을 읽기만 한다.

## 구성

```
스케줄러(cron/systemd, 사용자가 설치) → node tools/catalog-crawler-bot/cli.ts run
   봇: 큐·pacing·robots·백오프·검증·번들·게시         (TypeScript, Node 24 내장 모듈만)
    │  0600 Unix 소켓 (상태 디렉터리 안, 포트 없음)
   native host: Chrome이 stdio로 구동 ─ allowed_origins로 확장 ID 고정
    │
   사용자의 Chrome (보이는 창, 로그인 없는 전용 프로필) + MV3 확장 tools/catalog-extension/
```

## 1. 확장 설치 (개발자 모드)

Chrome 웹 스토어 게시·서명 키는 이 노드 범위 밖이다.

1. 봇이 쓰는 **전용 프로필**로 Chrome을 한 번 연다: `google-chrome --user-data-dir="$HOME/.local/state/zari-catalog-crawler/chrome-profile"`.
2. `chrome://extensions` → 개발자 모드 → "압축해제된 확장 프로그램을 로드" → `tools/catalog-extension/`.
3. 표시된 **확장 ID**(영문 소문자 32자)를 적어 둔다.
4. 이 프로필에 로그인하지 않는다.

`run`은 기본으로 `--load-extension`도 붙이지만 Chrome 137부터 정식 빌드는 이 플래그를 무시할 수 있다(`--disable-features=DisableLoadExtensionCommandLineSwitch`를 함께 붙이지만 보장하지 않는다 — 미검증). 위 3단계로 한 번 로드해 두면 같은 프로필에 남는다. 그럴 때는 `run --no-load-extension`을 쓴다. 이미 열려 있는 Chrome에 붙으려면 `run --attach`(Chrome을 띄우지 않고 확장이 연결되길 기다린다).

## 2. native host 등록

```
node tools/catalog-crawler-bot/cli.ts install-native-host --extension-id <확장ID>
```

전용 프로필의 `NativeMessagingHosts/com.zari.catalog_bot.json`(`allowed_origins`에 이 확장 ID만)과 상태 디렉터리의 실행 스크립트를 쓴다. 그 외 디렉터리·다른 프로필·시스템 파일은 건드리지 않는다. 지우려면 두 파일을 지운다.

## 3. 시드와 설정

```
node tools/catalog-crawler-bot/cli.ts seed add <목록/카테고리/상품 주소> ...
node tools/catalog-crawler-bot/cli.ts seed list
node tools/catalog-crawler-bot/cli.ts seed remove <주소>
```

[허용 목록](../tools/catalog-extension/lib/sites.js)에 있는 오늘의집·29CM·IKEA·무인양품·다이소몰의 지정 경로만 HTTPS로 받는다. 검색·필터·정렬 주소와 29cm의 `/my-page/`·`/order/` 등은 받지 않는다.

상태 디렉터리: `~/.local/state/zari-catalog-crawler/`(또는 `ZARI_CRAWLER_STATE_DIR`). 권한 0700. `config.json`을 만들면 기본값을 바꾼다. 모든 값은 하드 한도 안으로 잘린다.

| 키 | 기본 | 한도 |
|---|---|---|
| `minIntervalMs` | 8000 | 3000 이상(Crawl-delay가 크면 그것) |
| `jitterMs` | 4000 | 0–600000 |
| `pagesPerRun` | 100 | 최대 500 |
| `dailyPerHost` | 300 | 최대 1000 (robots 읽기도 센다) |
| `recrawlDays` | 30 | 7 이상 |
| `blockCooldownHours` | 6 | 6 이상, 연속 차단마다 2배, 최대 168 |
| `robotsTtlHours` | 24 | |
| `publishEvery` | 0 | 0이면 실행 끝에만 번들 |
| `chromePath` | null | 또는 `ZARI_CHROME_PATH` |

## 4. 실행

```
node tools/catalog-crawler-bot/cli.ts run
```

Chrome 창이 보이는 채로 뜨고 확장이 연결되면 시드부터 방문한다. 호스트마다 robots.txt를 먼저 사용자 Chrome에서 읽는다(읽지 못하면 그 호스트는 닫힌다). 목록 페이지에서 발견한 상품 주소만 큐에 들어간다(허용 호스트·robots 허용 경로, 정규화·중복 제거). 끝나면 유효한 항목 전체로 번들을 다시 만들고, R2가 설정되어 있으면 게시한다. Chrome 창을 닫으면 실행이 끝난다. 큐는 `queue.json`에 원자적으로 저장되어 중간에 끝나도 다음 실행이 이어서 한다. 한 번에 한 인스턴스만 돈다(`run.lock`). `CI`가 설정되어 있으면 Chrome을 띄우지 않는다.

### 스케줄 예시 (봇은 아무것도 설치하지 않는다)

cron(하루 한 번, 새벽):

```
17 3 * * *  cd /path/to/zari && /path/to/node tools/catalog-crawler-bot/cli.ts run >> ~/zari-crawl.log 2>&1
```

보이는 창이 필요하므로 로그인 세션의 디스플레이가 있어야 한다. systemd user timer:

```
# ~/.config/systemd/user/zari-crawl.service
[Service]
Type=oneshot
WorkingDirectory=/path/to/zari
ExecStart=/path/to/node tools/catalog-crawler-bot/cli.ts run
# ~/.config/systemd/user/zari-crawl.timer
[Timer]
OnCalendar=*-*-* 03:17:00
Persistent=false
[Install]
WantedBy=timers.target
```

`systemctl --user enable --now zari-crawl.timer`. 하루에 여러 번 돌리지 않는다.

## 5. 멈추기와 차단 대응

- **킬 스위치.** `cli.ts stop`이 `STOP` 파일을 만든다. 실행 중이면 다음 작업 전에 멈추고, 파일이 있는 동안 `run`은 시작하지 않는다. 지우기: `cli.ts stop --clear`. 파일을 직접 만들거나 지워도 같다. Chrome 창을 닫아도 끝난다.
- **차단 신호**(로그인 요구, CAPTCHA, 차단 문구, HTTP 403/429)가 오면 그 호스트는 즉시 멈추고 쿨다운이 영속된다(6시간, 연속이면 2배). 첫 차단부터 호스트가 비활성화되며 쿨다운이 끝나도 자동 재개하지 않는다.
- 차단을 받으면: 상태(`status`)와 로그(`run.log`)를 보고, 사이트를 사용자 Chrome에서 직접 열어 사람이 보는 화면이 정상인지 확인하고, 간격을 늘리고 상한을 낮춘 뒤 `cli.ts resume-host <ohou|29cm|ikea|muji|daiso>`로 재개한다(robots.txt도 다시 읽는다). 반복되면 그 사이트의 시드를 지우고 수집을 멈추는 것이 맞다.
- 로그에는 주소·건수·결과 코드만 남는다. 쿠키·토큰·비밀은 읽지도 쓰지도 않는다.

## 6. 수동 담기 (선택)

확장 아이콘 팝업의 "이 상품 담기"는 지금 보는 상품 페이지 하나를 `zari-collection/1` 파일(최대 50건)로 내려받는다. 봇은 그 파일(또는 폴더)을 읽는다:

```
node tools/catalog-crawler-bot/cli.ts ingest <파일|폴더>
```

항목마다 Rust 검증을 거쳐 거부된 것만 이유와 함께 빠진다(이미지 필드·알 수 없는 필드·허용 밖 주소·신뢰도 불일치 등).

## 7. 번들과 게시

```
node tools/catalog-crawler-bot/cli.ts build           # 상태 디렉터리/out/catalog/v1/... 에 번들 생성
node tools/catalog-crawler-bot/cli.ts publish --yes   # R2가 설정된 경우에만
```

`build`는 Rust(`catalog_bundle_tool`)에 항목 전체를 보내 거부된 항목을 빼고 정규 JSON·SHA-256 번들을 만든다. 같은 항목이면 같은 `bundleId`이고 새로 쓰지 않는다. 저장소 배치:

```
<prefix>/catalog/v1/<bundleId>/bundle.json
<prefix>/catalog/v1/<bundleId>/manifest.json
<prefix>/catalog/v1/latest.json        ← 마지막에 올린다
```

### R2에 필요한 설정값 (소유자가 제공, 저장소에는 없다)

환경변수로만 읽는다. 모두 있고 `ZARI_R2_ENABLED`가 정확히 `1`이어야 게시하며, 아니면 요청 없이 이유를 한 줄 쓰고 번들만 로컬에 둔다(`run`의 자동 게시도 같다).

| 변수 | 내용 |
|---|---|
| `ZARI_R2_ENABLED` | `1` |
| `ZARI_R2_ENDPOINT` | `https://<ACCOUNT_ID>.r2.cloudflarestorage.com` 형태만 (계정 ID는 32자리 16진수) |
| `ZARI_R2_BUCKET` | 버킷 이름 |
| `ZARI_R2_ACCESS_KEY_ID` | 액세스 키 ID |
| `ZARI_R2_SECRET_ACCESS_KEY` | 비밀 키(출력·로그·오류에 남기지 않는다) |
| `ZARI_R2_PREFIX` | 선택. 키 앞 경로 |

보내는 것은 SigV4(region `auto`)로 서명한 PutObject뿐이다. 버킷 생성·목록·삭제·계정 설정은 호출하지 않는다. 토큰의 권한은 해당 버킷의 객체 쓰기로 제한하는 것을 권장한다. 앱이 읽을 공개 읽기 base URL과 CORS는 소유자가 R2에서 따로 정한다(이 노드에 없음).

## 8. 출처 제거

```
node tools/catalog-crawler-bot/cli.ts remove-source <ohou|29cm|ikea|muji|daiso>
node tools/catalog-crawler-bot/cli.ts publish --yes
```

그 사이트의 수집 항목·큐·시드를 지우고 새 번들을 만든다. 저장소에서 사라지려면 새 번들을 게시해야 한다(옛 `<bundleId>` 폴더는 R2에서 직접 지운다 — 봇은 삭제를 호출하지 않는다). 앱에서는 이미 저장한 카탈로그를 `#/catalog`/`#/data`의 기존 경로로 지운다.

## 9. 앱에서 쓰기

`#/catalog` → "치수 번들 가져오기" → `bundle.json` 선택 → 검토 결과 확인 → "이 번들을 카탈로그로 저장". 오프라인에서도 된다. 저장된 카탈로그는 프로젝트의 "카탈로그 선택"에 "수집·치수만·미확인"으로 나타난다. Space Fit의 R2 읽기 설정은 위의 웹 앱 설명을 참고한다.

## 한계 (미검증 포함)

- 합성 fixture 시험만으로 실제 페이지 구조, Chrome과 native host 연결, 실서비스 R2 접근 여부를 보장할 수 없다.
- 수집한 변형은 "내 보유 수납함으로 복사"로 등록할 수 있다. 복사본은 카탈로그 근거(evidence) id를 들고 오지 않는다 — 출처 연결은 옵션 참조(`variantRef`)가 다이제스트 고정 스냅샷으로 유지한다. 내경·지지면은 항상 미확인이므로 물건을 안에 담는 지지면 결속 배치는 잠정(provisional) 배치로만 되고, 계산은 알 수 없음으로 남는다.
- 내경은 항상 알 수 없다. 외경만으로는 물건이 들어가는지 계산할 수 없고, 계산은 알 수 없음으로 남는다.
- 옵션 이름은 한글이면 해시 토큰이 id가 되고 이름은 항목 `name`의 괄호에만 남는다.

무인양품·다이소 확장 파서 시험은 `tests/fixtures/catalog-collection/{muji,daiso}`의 합성 자료를 쓴다. 포장·내경을 외경으로 쓰지 않으며 다이소의 `pdNo`는 상품 식별에 사용한다.

## Chrome 확장 봇의 서버용 DeepSeek fallback

`tools/catalog-crawler-bot/deepseek.ts` is called by the existing bot after rule
extraction, for MUJI/Daiso short specification text only. `DEEPSEEK_API_KEY` is
read exclusively from the server process environment. The adapter has no log
calls, exposes no public HTTP listener, follows no redirects, invokes no tools,
limits input to 1,024 characters and output to 400 tokens/16 KiB, and aborts at
30 seconds. Failures return a fixed empty result with no automatic retry.

Model `deepseek-flash` was verified against the official documentation on
2026-11-05: https://api-docs.deepseek.com/api/list-models/ and
https://api-docs.deepseek.com/updates/ . There is no fallback model. JSON must
identify the exact option and an outer-size evidence span; labeled values and
units must agree with that text, then the existing Rust bundle tool validates
numbers/precision. Confidence never confirms dimensions. Model/prompt/hash are
kept in the bot's private item record, outside the public v1 bundle.

The optional bot config field `aiCostCap` defaults to `null` (off). To enable a
**per-run** cap, provide `{ "limitUsd": <amount>, "inputUsdPerMillion": <verified
current price>, "outputUsdPerMillion": <verified current price> }`. Invalid
config stops setup. The adapter reserves a conservative input/output allowance
before HTTP, accounts reported usage, and closes the cap on unknown usage.
Failures keep their reservation. Calls are sequential; the cache (including
failures) is bounded to 1,000 entries and lasts for one run. Durable daily/monthly
accounting and cross-run AI cache are not implemented. Do not describe this
option as a durable account-wide spend limit. The adapter unit tests mock HTTP.

## 시점별 기록

- **2026-11-05 초기 조사** — 무인양품 한국 공식 경로는 `mujikorea.co.kr/products/category/24`로 확인했으나 당시 웹 도구로 robots.txt를 읽지 못했다. 다이소몰(`www.daisomall.co.kr`)은 HTTP 403으로 중단했다. 당시의 `robots_unverified`·`observed_http_403`은 해당 조사 결과다.
- **2026-11-05 후속 수집** — 승인된 Chrome 시험에서는 다이소몰 robots 응답이 200이었지만 상품 링크를 찾지 못했다. 무인양품 9개(모두 `unconfirmed`), 다이소 0개로 만든 번들 `b-cece21958d57f694`를 R2에 게시하고 공개 응답과 로컬 바이트 일치를 확인했다.
- **2026-11-06** — 다이소몰 재개 시험에서 robots 요청이 403으로 판정돼 상품 페이지 방문 없이 중단했다.
- **2026-11-11** — Space Fit 화면 시험에 당시 실번들 38개 상품을 사용했다. 상품 수와 화면에 표시되는 배치 수는 다르다. 자세한 시험 조건은 [구현 기록](IMPLEMENTATION_STATUS.md)을 참고한다.
