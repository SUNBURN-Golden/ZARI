# ZARI 구현 상태

## 현재 구현 범위 (2026-12-23 확인, 로컬 기준 `65b5537`)

- **Space Fit** — PR #140(`fa49130`)에서 결과 카드·손그림·참고치 안내를 병합했고 PR #141(`c0a36db`)에서 중복 가격 안내를 삭제했다. PR #143(`93d08f9`)은 배치별 예상 수량과 근거, 탐색 미완료·이전 결과·캐시 안내, 오프라인 자산 검증을 반영했다.
- **카탈로그** — PR #139(`f873c2e`)에서 다이소 서버 파이프라인을 병합했다. PR #142(`983ddfa`)는 중단 신호 처리, 치수·묶음 근거 검사와 게시 결과가 불명확할 때의 후속 실행 차단을 반영했다. PR #144(`65b5537`, FIX-13·14)는 치수 변경 감지와 수동 검토 목록, 실행별 상태의 원자적 저장을 추가했다. 같은 실행에서 수집에 성공한 결과만 게시에 사용한다. [수집 런북](CATALOG_COLLECTION.md)에 확장 봇과 서버 경로를 구분했다.
- **운영 확인 범위** — 현재 배포 버전, 서버 실행 여부, 판매처별 접근 상태와 R2 최신 번들은 확인하지 않았다. 병합 이력과 과거 실번들 시험만으로 화면 승인이나 출시 여부를 판단할 수 없다.

### FIX-17 문서 검증 (2026-12-23)

- README·이 문서·수집 런북에서 현재 구현과 당시 관찰을 분리했다. 로컬 Git 이력과 앱 진입 경로, 수집·게시 코드를 대조했다.
- PR #146 검토 후 PR #143의 정정 문구와 PR #144의 검증 기록을 함께 보존하고 수집 런북에 치수 충돌 검토와 실행 상태 확인 절차를 추가했다. 앱 CI가 호출하는 `npm test`에서 문서 검사 후 Vitest를 실행하도록 연결했다.
- 최초 오프라인 설치는 캐시 누락으로 실패했다. 이후 Node 24.24.0·npm 11.21.2에서 `npm ci`, `npm run wasm:build`, `npm run typecheck`, `npm run lint`, `npm test`(문서 3건·Vitest 649건), `git diff --check`가 통과했다. 세 문서의 상대 링크 85개도 확인했다.
- 이번 문서 변경에서 브라우저 대조나 운영 수집·게시는 실행하지 않았다. 다음 확인 항목은 PR 갱신 후 해당 커밋의 CI 결과와 비작성자 검토다.

## 시점별 기록

아래의 ‘현재’, ‘다음’, 시험 수치와 미완료 항목은 각 기록 작성 시점 기준이다. 문서 순서는 시간순이 아니다.

# 2026-10-22 — ZARI-SPATIAL-audit-03-fix (#121): F2/F3 사후 정합

관찰한 base는 `1aa3c1cbee36be4e2182e929b4fc7043f9487e49`, branch는 `astra/zari-spatial-audit-03-fix`, plan pin은 `0847d1b065627938acfad3a941de79e357570e43`다. audit-fix pseudo-node의 F2/F3만 수정했다. 산출물은 감독자가 여는 PR로 전달된다. 독립 검토 PASS나 CI·화면 승인·출시를 주장하지 않는다. 상세 수용 매핑·명령·결과·한계는 [evidence](evidence/ZARI-SPATIAL-audit-03-fix.md)에 기록한다.

- F2: README/DESIGN의 병합 범위를 현재 main에 맞추고 DOMAIN_MODEL §20–24(이식·구매 준비·위치·피드백·치수 번들), FRONTEND §25–27(내 데이터·첫 사용 안내·BundlePanel), SCREENS 초안 S09–S16과 `reviewCatalogBundle` 자유 함수 설명을 추가했다. 기존 구현을 문서화했으며 화면·계산·토큰·승인 baseline은 바꾸지 않았다.
- F3 사후 병합 정합: 2026-10-22 04:40 KST 소유자 결정을 적용했다. z-product-qualification의 기존 MERGED/PR #117 포인터는 유지하고 실제 final-head 리뷰 댓글 2개를 기록했다. z-local-delivery는 MERGED/PR #119, delivery `108667cceb00be4455ae113da44776683fa5102f`, merge `a785b63c5b5c7306fddb39be3a9c12d2cfc04618`와 실제 final-head 리뷰 댓글 2개로 고쳤다. 두 PR 메타데이터·리뷰 본문을 읽고 merge의 두 번째 부모와 head를 대조했다. 완료된 독립 리뷰를 여전히 BLOCKED라고 하던 gap만 제거했다. 모든 21행은 MERGED이고 PARTIAL/PENDING/NOT_AUTHORIZED와 실기기·GPU·실상품·URL 읽기 미검증 등 나머지 gap은 그대로다.
- checker와 단위 시험은 21 MERGED를 요구하며 과거 IN_PROGRESS/NOT_STARTED/UNKNOWN/DONE 회귀, 중복·누락·다른 PR의 리뷰 포인터를 거절한다. 두 최종 리뷰 URL과 SHA도 고정한다. 런타임·도메인 validator·저장 schema 변경은 없다.
- 필수 단위 시험에서 release-candidate checker의 별도 IN_PROGRESS 강제가 드러나 동일 F3의 MERGED로 고쳤다. 매니페스트의 수기 gap 메타데이터에서도 완료된 리뷰의 BLOCKED만 제거했고 생성된 dist 절·13 해시·buildId·다른 필드는 base와 동일하다. 새 gap 시험은 candidate/ledger의 남은 gap과 자격 축 일치도 검사한다. 첫 단위 실행 426 통과/1 실패는 수정 원인과 함께 evidence에 보존한다.
- 실제 검증(최종 대응 상태): fmt·clippy·cargo test **260 passed / 1 existing ignored**, bootstrap/full fixture **28/124**, WASM feature tree·wasm:build·contracts:check **124 structures**, typecheck·lint·unit **51 files / 427 passed**(qualification 8개), production build·release manifest **13 assets/errors 없음**, candidate **13 digests/buildId 8f4710817afdc756 일치**, tokens **12 self-tests / 41 contrast pairs**, 분모 16/21·review-package 3 files·product-contract 모두 exit 0. npm 11.17.0은 요구 engines 11.x 안이며 packageManager 11.9.0과 minor가 다르다.
- 전체 최종 Chromium: `npm run test:browser -- --project=chromium --workers=1`, **147 passed / 1 failed**, exit 1, 955.94s. lifecycle.spec.ts:180이 seededPlan(:32, 호출 :192)에서 done을 기다렸으나 running인 채 기존 timeout에 도달했다. trace console-error event는 없고 DRAFT 실패 화면에서도 계산 중임을 확인했다. 원인은 미규명이며 host-only/알려진 create-project flake로 단정하지 않는다. 소유자 결정(2026-10-22 13:57 KST)에 따라 그 spec만 1 worker·retries 0·timeout 변경 없이 3회 재실행해 **3/3 passed**(8.5s/8.3s/8.2s)였고, 기존(pre-existing) flaky 시험으로 기록한다. 앱·Rust·fixture·browser test 소스는 base와 동일하다. F2 표면 31개·응답 수·키보드·반응형·forced-colors는 통과했으나 전체 green은 아니다. 앞선 145 통과/3 실패도 별도 역사로 evidence에 남겼다. 실패 재시도·timeout/threshold 변경·skip은 없다.
- parity는 **2/2 passed, 124 native/실제 Chromium Worker-WASM fixture 일치**, exit 0, 36.88s. 실패 trace/png/context와 전체 report는 parity 전에 보존했다. `contract_change=NO`; Rust·앱·browser tests·생성 계약·fixture·lock·보존 원문·CI·승인 baseline·SPATIAL-001 PNG는 바꾸지 않았다. candidate 생성 dist 절도 byte-identical이다. commit/push/PR/GitHub 변경은 없다.
- 최종 무결성: `git diff --check`·보호 경로 diff·정확한 13파일 범위·로컬 Markdown 대상 170개·21 merge 포인터·나머지 gap 보존·candidate 생성 dist byte 비교 모두 exit 0이다. 최종 source HEAD와 branch는 supplied base 그대로다.
- 다음/한계: 빌더 상태 `STATUS: READY`(lifecycle.spec.ts:180은 위 pre-existing flaky로 기록, CI와 독립 검토 2회가 게이트). 감독자가 commit/push/PR, 최종 exact-HEAD 독립 검토 2회와 CI bridge를 진행한다. Firefox/WebKit·실기기·GPU·실상품 사이트·배포·release·새 화면 승인은 이 작업에서 수행하지 않는다. 새 program node는 시작하지 않았다.

# 2026-10-21 — ZARI-SPATIAL-audit-01-fix 기존 7건 수정의 supplied-base 재검증 (#82)

관찰한 base/시험 source HEAD는 `a785b63c5b5c7306fddb39be3a9c12d2cfc04618`, 브랜치는 `astra/zari-spatial-audit-01-fix`, plan pin은 `0847d1b065627938acfad3a941de79e357570e43`다. 기존 audit-fix 전달 커밋 `2c214a25ea1e3467fe25664eed7e7049f4bf2b82`가 이미 조상이다. F1/F4/F5/F6/F7/F9/F10은 모두 현재 base에 수정되어 있어 구현·시험·디자인을 중복 변경하지 않았다. 이번 산출물은 evidence와 이 상태 기록 두 문서이며, 감독자가 여는 PR로 전달된다. 독립 검토 PASS나 GitHub CI 결과를 뜻하지 않는다. 아래 2026-10-08 감사 수정 기록은 당시 base와 결과를 보존한 역사다.

- 재확인: 생성 버튼은 목록 paint까지 대기하고, 분모 016은 지정 SHA/PR #74의 MERGED이며 DONE은 금지다. 현재 화면 문서와 draft S04–S08/5개 컴포넌트, 기존 semantic token/대비 쌍, unknown 수량과 Rust BOM 기반 구매 없음, 프로토콜/저장 문서, 접근성 의미와 18개 후속 표면 axe scan이 이미 있다. 상세 근거와 acceptance→시험 대응은 `docs/evidence/ZARI-SPATIAL-audit-01-fix.md`의 2026-10-21 절에 기록했다.
- 이번 실제 검증은 모두 exit 0: cargo fmt/clippy/test **260 passed, 기존 emitter 1 ignored**, bootstrap/full fixture **28/124**, WASM feature tree, wasm:build와 contracts:check **124 structures**, typecheck/lint, vitest **51 files/421 tests**, production build, release-manifest/candidate pin·dist 검사, 토큰 **12 self-tests/41 contrast cases**, 16단계 분모·product-contract·z분모·review-package 검사. Node v24.19.0, npm 11.17.0(engines 11.x 충족; packageManager 11.9.0과 minor 차이), Rust 1.98.1, wasm-bindgen 0.2.128을 사용했다.
- 전체 `npm run test:browser -- --project=chromium` **148/148 passed**(3.9m, 4 workers, 한 번 실행), 과거 실패 `measurement-regression.spec.ts:48`/`workspace.spec.ts:191` 포함. flake·실패·시험 재시도는 없고 timeout·workers 설정을 바꾸지 않았다. 상세/다음 사실/채택 가이드/복구/중단/빈 실카탈로그의 1440·390·390 forced-colors axe, 이유 연결·읽기 전용 완료·목록/status 의미, 키보드, 반응형 320/390/768/1280/1440·200% 확대, 기존 projection/edit call-count 단정이 통과했다. 해당 후속 표면 시험의 console/page errors는 비어 있었다.
- `npm run test:parity` **2/2 passed**, native/실제 Worker-WASM **124 fixtures 일치**. 시험 빌드 후 production dist를 다시 만들고 release manifest와 candidate `--dist`를 확인했다. **13 file digests**, buildId `8f4710817afdc756`가 기존 candidate와 일치한다. `contract_change=NO`; Rust·생성 계약·fixture·lockfile·의존성·버전·보존 원문·워크플로·기존 SPATIAL-001 PNG는 바꾸지 않았다. 새 토큰/대비 쌍/승인 baseline도 없다.
- 한계/다음: 이 호스트는 `webgl_unavailable`로 2D/text fallback을 검증했으므로 GPU 렌더링·전화·전용 GPU는 이번 실행에서 UNVERIFIED다. Firefox/WebKit·benchmark·화면 승인은 수행하지 않았다. 로컬 결과는 exact-final-HEAD GitHub `bridge`와 독립 읽기 전용 검토 2회를 대체하지 않는다. 감독자가 commit/push/PR와 그 게이트를 진행한다. 빌더는 GitHub 변경이나 다른 노드 작업을 하지 않았다. 상세 로그/HTML report 위치와 정확한 명령·exit·횟수는 evidence에 있다.

# 2026-10-21 — ZARI-z-local-delivery 검토 수정 3라운드 (Reviewer 1 B1)

issue #118 / node z-local-delivery의 기존 작업을 전달 HEAD `8b9458c31a17dc33ff7699b7c1961fe1f1099d38`에서 이어 마무리했다. 원래 base `3e76e96512a50cd13167587d7539d38454501813`, plan pin `0847d1b065627938acfad3a941de79e357570e43`, 기존 채택은 그대로다. 산출물은 감독자가 여는 PR로 전달된다. 이 기록은 독립 검토 PASS나 GitHub CI 근거가 아니다.

- B1: 종전 차단 시험은 다른 탭이 업그레이드를 요청한 경우였고, 이 앱의 v1→v6 요청이 구 탭에 막혔을 때는 안내가 없었다. `repository.ts`가 Dexie `blocked` 상태를 보관·통지하고 `App.tsx`가 `db-upgrade-blocked-notice` (`role="alert"`)로 다른 ZARI 탭을 닫으라고 안내한다. 늦게 구독해도 현재 상태를 읽는다. 구 연결이 닫히면 같은 요청이 이어지고 open 성공·실패 시 안내가 해제된다. 삭제·추가 open·자동 재시도는 없다.
- 새 실제 브라우저 시험 2개는 `/`, `/#/data`에서 구 탭이 실제 v1 DB를 유지한 채 안내·생성 비활성·native version 10·store 집합·전체 캡처 행 보존을 확인한다. 구 탭만 닫으면 새로고침 없이 v6·다섯 migration 일지·기존 행이 복원되고 안내가 사라진다. 기존 채택 snapshot migration·신형 DB 거절·경합 회귀도 유지한다. 320/390/768/1280/1440px, 200% 확대, forced-colors, 키보드 및 콘솔 오류 없음 단정을 포함한다.
- 디자인: 기존 `notice notice-error` semantic token/대비 쌍을 재사용했다. 새 토큰·색 쌍·route·승인 baseline은 없다. Dz-local-delivery, FRONTEND/PERSISTENCE, 설치 안내와 release candidate 관측 해시를 갱신했다. `contract_change=NO`; Rust·프로토콜·DB/schema/export 버전·BUILD_ID·생성 계약·fixture·의존성·CI·보존 원문은 그대로다.
- 검증 완료: Rust fmt/clippy/test(260 통과, 기존 fixture emitter 1 ignored), bootstrap/full fixture 28/124, WASM feature tree, wasm:build/contracts:check(124), typecheck/lint, 단위 51 files/421 통과, production build와 release manifest(13 assets, errors 없음), candidate pin/dist 해시, 토큰 self-test 12 및 대비 41/41, 분모 16+21·review-package·product-contract 검사. Firefox delivery 9/9 통과. WebKit delivery 9건은 호스트 라이브러리 부족으로 앱 시작 전 launch 실패: UNVERIFIED.
- 실행 환경 보정: 첫 Firefox 명령은 이전 runner가 이 worktree에서 남긴 Chromium/preview의 4173 점유로 시험 시작 전 exit 1이었다. 해당 이전 검증 process tree만 종료하고 test bundle을 다시 빌드한 뒤 Firefox 9/9를 확인했다. 중단한 이전 Chromium 실행은 근거로 세지 않는다. 시험 retry/skip·timeout/threshold 완화·다른 worktree 변경은 없다. 기존 runner의 초기 회귀 시험 8 통과/1 실패는 read-only data route의 `db:verno` 단정을 교정한 뒤 9/9 통과했다. 상세 실행 기록은 evidence의 round 3 표다.
- 최종 검증 완료: 전체 `npm run test:browser -- --project=chromium` 148/148 통과(exit 0, 3.5m, delivery 9개 포함), `npm run test:parity` 2/2 통과 및 native/실제 Worker-WASM 124 fixture 일치(exit 0). 뒤이어 production 재빌드와 release-manifest 검사도 통과했고 13 digest·buildId `8f4710817afdc756`가 첫 production build와 일치했다. 최종 앱/시험 소스에서 수행했고 이후에는 문서만 정리했다. 보호 경로의 base 대비 diff와 기존 SPATIAL-001 캡처 diff는 없고 `git diff --check`도 통과했다. 정확한 명령·exit·횟수·로컬 DRAFT 캡처 해시는 `docs/evidence/ZARI-z-local-delivery.md`의 round 3 표와 `target/local-delivery-final/` 로그에 기록했다.
- 하지 않은 것/다음: 전화·전용 GPU·실상품 사이트·앱 URL 읽기 자격, 화면 채택, 공개·배포·release는 미완료/미승인 그대로다. npm 실측 11.17.0은 engines 11.x 안이며 packageManager pin 11.9.0과 minor가 다르다. 감독자는 최종 커밋 exact HEAD의 독립 읽기 전용 검토 2회와 CI `bridge`를 수행한다. 이 빌더는 commit/push/PR/GitHub 변경을 하지 않는다.

# 2026-10-21 — ZARI-z-local-delivery 검토 수정 2라운드 (Reviewer 2 R1/R2)

issue #118 / node z-local-delivery만 수정했다. 관찰한 전달 HEAD는 `0be1865d3310e9ae5fa8033417f39f297bad306b`, 원래 base는 `3e76e96512a50cd13167587d7539d38454501813`, plan pin은 `0847d1b065627938acfad3a941de79e357570e43`다. 기존 채택은 유효하며 재채택하지 않았다. 산출물은 감독자가 여는 PR로 전달된다. 이 기록은 독립 검토 PASS나 CI 근거가 아니다.

- R1: 첫 읽기에서 false인 latch만 확인해 Dexie가 자동으로 열던 경로를 수정했다. 모든 직접 읽기와 쓰기 큐가 같은 비동기 first-open 호환 검사에 들어간다. `#/data` 직접 진입도 이 검사를 거친다. 동시 첫 접근은 opening promise를 공유한다.
- R2: probe를 닫은 뒤 native open 전에 다른 탭이 신형 DB를 만들 수 있었다. `ZariDb`의 IndexedDB 어댑터가 버전 있는 native open만 허용하고, 지원 native version 60을 넘는 요청·Dexie의 버전 없는 fallback을 reconciliation 전에 거절한다. 더 새로운 DB에 store를 추가하는 version 71 조정이 실행되지 않는다. 진단용 재-probe가 실패해도 fence를 유지한다. native version 61도 60으로 반올림하지 않고 거절한다. IndexedDB API가 없는 경우의 기존 unavailable 동작은 유지한다. 저장소 버전·store/index·migration 선언은 그대로다.
- 회귀: `localDelivery.test.ts`에 7건 추가(첫 읽기/쓰기, explicit open·compatibility·read·write의 probe/open 경합 4건, native 61); 이 파일 12건. 브라우저에는 직접 데이터 화면과 `/`·`/#/data`의 실제 native open 순서 경합 3건을 더해 7건이다. version 70·store 집합·프로젝트 및 미래 store 행이 같고, 거절 후 create도 저장되지 않음을 확인한다. 기존 설치·v1→v6·거절·차단 시험은 유지한다.
- 디자인: 화면 코드·문구·토큰·대비 조합 변경 없음. 기존 alert·비활성 컨트롤을 재사용하며 320/390/768/1280/1440 CSS px, forced colors, 200% CSS zoom, Tab 탐색을 실제 Chromium/Firefox에서 확인했다. 실전화 검증은 아니다.
- 이번 검증 환경: Node v24.19.0, npm 11.17.0(요구 engines 11.x), Rust 1.98.1, wasm-bindgen 0.2.128, `CARGO_BUILD_JOBS=4`. 모든 빌드·스위트는 직렬 foreground로 실행했다. Rust fmt/clippy/test(**260 passed**, 기존 fixture emitter 1건 ignored 유지), fixture_runner 28+124, cargo tree, wasm:build, contracts:check(124), typecheck, lint, npm test(**51 files / 421**), production build, release-manifest(13 assets·errors 없음), design-tokens(12 self-tests·41/41), z-denominator(21)·qualification(16)·review-package(3 files)·product-contract 모두 exit 0. candidate manifest는 스크립트로 재생성했고 첫 production build의 13 digest·buildId `d0b3763b11d9180c`와 일치했다.
- 최종 브라우저/재현 검사: Firefox local-delivery **7/7**, exit 0. WebKit은 **7건 모두 호스트 라이브러리 부족으로 launch 실패**, exit 1, 앱 UNVERIFIED. 전체 `npm run test:browser -- --project=chromium` **146/146**(3.5m, 최종 앱/시험 트리), `npm run test:parity` **2/2**(124 native/실제 Worker-WASM fixtures 일치), 최종 `npm run build` + release-manifest + release-candidate `--dist` 모두 exit 0. 두 production build의 13 digest·buildId `d0b3763b11d9180c`가 같다. create-project flake는 관찰되지 않았고 재시도는 없었다.
- 개발 중 첫 typecheck는 spy의 native Promise/Dexie PromiseExtended 차이로 exit 2였고 Dexie.Promise를 사용해 수정했다. 교정한 typecheck/lint와 전체 단위 suite는 통과했다. 실패 시험 삭제·skip·threshold/timeout 완화·자동 재시도 없음. 보호 경로 base 대비 diff가 없음을 확인했다. 정확한 명령/로그/경로별 한계는 `docs/evidence/ZARI-z-local-delivery.md`의 round 2 표다. 이전 round 1의 포괄적 보존 주장은 이 절로 대체한다.
- 미완료/다음: 전화·GPU·실상품 사이트 UNQUALIFIED, WebKit UNVERIFIED, 공개·release NOT_AUTHORIZED, 화면 채택 PENDING. 감독자가 최종 SHA로 커밋하고 독립 읽기 전용 검토 2회와 CI `bridge`를 다시 수행한다. 이 빌더는 commit/push/PR/GitHub 변경을 하지 않는다.

# 2026-10-21 — ZARI-z-local-delivery 검토 수정 1라운드 (R1)

이 절은 이전 검증 기록이다. 검토 2에서 first-access 읽기·쓰기와 probe/open 경합의 보존 결함이 확인되어, 포괄적인 auto-open 차단 주장은 위 수정 2라운드로 대체한다.

정본·base·채택 근거는 아래 전달 기록과 같다. 이번 세션은 `c79dbaa6488a0d6cccd0a9fa038d38cf7c2508fe`의 부분 수정에서 이어갔다. 산출물은 감독자가 여는 PR로 전달된다. 아래 2026-10-20 검증은 이전 실행 기록이며, 이번 수정의 근거는 이 절과 `docs/evidence/ZARI-z-local-delivery.md`다. 독립 검토 PASS나 CI 통과를 주장하지 않는다.

- R1 원인: 처음부터 더 새로운 DB를 발견했을 때 오류만 던져 연결과 쓰기 큐가 살아 있었다. `repository.ts`는 이제 raw IDB version을 Dexie open 전에 확인하고, 호환 불가를 영구 latch한 뒤 연결을 닫는다. 후속 open·쓰기·직접 읽기(auto-open 포함)를 차단하고 호환 보고는 latch에서 반환한다. Dexie가 신형 DB에 누락 store를 추가하는 경로도 막는다. DB version·행·Rust·프로토콜·fixture·생성 계약은 변경하지 않는다.
- `App.tsx`는 peer upgrade와 이미 신형인 저장소의 안내를 구분한다. `ProjectsScreen.tsx`는 거절 뒤 생성·예제·가져오기 등 변경 컨트롤을 비활성화한다. 기존 notice semantic token과 `role="alert"` 재사용, 새 색 쌍 없음.
- 회귀: 단위 시험 5개(후속 create/delete/list/load/open 거절, 연결 닫힘, 원시 저장 내용·버전·store 보존, compatibility-first 경로 포함). 브라우저 4개는 기존 경로에 모든 캡처 행 비교(v1 migration에서는 새 일지만 제외), 거절 뒤 비활성 단추 활성화 시도·키보드·390px·forced-colors를 추가했다. release manifest는 스크립트로 관측 해시를 재기록했다.
- 검증: `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`, `cargo test --workspace --locked`(241), `cargo run -p zari-core --locked --example fixture_runner -- fixtures/bootstrap`(28) 및 `-- fixtures`(124), `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`, `npm run wasm:build`, `npm run contracts:check`(124), `npm run typecheck`, `npm run lint`, `npm test`(51 files/414), `npm run build` 두 번, `node scripts/check-release-manifest.mjs`(13 assets, errors 없음), `node scripts/check-release-candidate.mjs --write`/기본/`--dist`(13 해시 일치, buildId `16ba680e28d482d3`), `node scripts/check-design-tokens.mjs --self-test`(12 self-tests, 41/41), z-denominator/qualification/review-package/product-contract 검사 모두 exit 0.
- 실제 브라우저: 전체 `npm run test:browser -- --project=chromium` 143/143, 최종 앱/시험 트리에서 exit 0(3.9m). `npx vite build --mode test` 후 `npx playwright test local-delivery.spec.ts --project=firefox --workers=1` 4/4, exit 0. 동일 WebKit 명령은 exit 1(4건 모두 host libraries 부족으로 launch 실패, 앱 실행 전): UNVERIFIED. `npm run test:parity` 2/2, native/실제 Worker WASM 124 fixture 일치, exit 0.
- 실패 기록: 강화한 브라우저 단정의 nullable 배열로 첫 typecheck exit 2; 수정 후 전체 체인 통과. suite retry·skip·timeout/threshold 완화 없음. 보호 경로의 base 대비 `git diff --exit-code` exit 0. 배포·release·화면 승인 없음. 전화·전용 GPU 미검증, 다른 머신 dist 바이트 일치 보장 없음.
- 다음: 감독자가 커밋한 최종 exact HEAD에 독립 검토 2회와 CI를 다시 수행한다. 이 빌더는 commit/push/GitHub 변경을 하지 않는다.

# 2026-10-20 — ZARI-z-local-delivery 설치·업데이트·사용 안내와 로컬 제품 인계

정본은 GitHub issue #118, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-z-local-delivery`이다. 관찰한 base SHA는 `3e76e96512a50cd13167587d7539d38454501813`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 12:42 KST. 원문은 각 z-노드와 동일하다. 이 전달은 z-local-delivery만 구현한다. Fable NONE과 비작성자 A2는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- `docs/delivery/LOCAL_DELIVERY.md`: 지원 브라우저·기기 표(Chromium 검증, Firefox 부분, WebKit 미검증, 전화·전용 GPU UNQUALIFIED), 설치·빌드 명령, 앱 껍데기(SW 무대→승격·이전 빌드 보존·`builtAt` 다운그레드 방지)와 IndexedDB migration(v1→v6 일지) 두 겹 업데이트 경로, 실패 경로표, 기존 데이터 업그레이드 결과, 검수 명령, 실제 범위와 장기 미구현의 구분.
- `docs/delivery/release-candidate/`: `manifest.json`(소스·toolchain·저장 형식·지원 대상·미해결 gap·관측 dist 해시, `releaseState NOT_AUTHORIZED`, `sourceCommit`은 전달 PR이 채울 값으로 null)과 `index.md`. `scripts/check-release-candidate.mjs`가 manifest를 저장소 pin(DB_VERSION·schema·exportVersion·BUILD_ID·fixture 수·toolchain·분모 포인터·gap)과 비교하고 `--dist`로 방금 빌드한 산출물과 대조한다.
- 실제 브라우저 스펙 `apps/web/tests/browser/local-delivery.spec.ts` 4개: 처음 설치(저장·복원·호환 `ok`·일지 `없음`), 실제 행을 실은 v1→v6 업그레이드(일지 `1→2,…,5→6`, 채택 snapshot 그대로), 신형 DB(v70) 거절과 `newer_database` 보고·행 보존, 연결 유지 중 아무것도 적용하지 않는 차단된 업그레이드.
- 저장소 수정(인계 경로의 실제 구멍): Dexie 4는 저장소가 선언보다 새 버전이어도 `db.open()`이 오류 없이 연다(`verno`는 선언값). `repository.open()`이 `backendDB().version`으로 신형 DB를 `migration_blocked`으로 거절하고, `versionchange`로 닫힌 탭은 `movedToNewer` 펜스로 열기·쓰기를 막는다. `repository.onVersionChange`는 이제 App이 연결해 `role="alert"` 새로고침 안내(`db-version-notice`)를 보이고, 프로젝트 목록의 저장소 오류도 `describeStoreFailure`로 읽힌다. 새 색 토큰 없음.
- `docs/qualification/z-denominator.json` 갱신: z-product-qualification `MERGED`(PR 117), z-local-delivery `IN_PROGRESS`(issue 118, review BLOCKED). `check-z-denominator.mjs`와 `zQualification.test.ts`를 새 상태에 맞췄다. 16단계 분모는 그대로다.
- 채택 기록: `docs/adr/SP-z-local-delivery.md`, `design/DECISIONS.md` Dz-local-delivery, `docs/PRODUCT_COMPLETION_EVOLUTION_KO.md`·`design/SPATIAL_WORKSPACE.md` 노드 노트, `docs/PERSISTENCE.md` §22, `docs/FRONTEND.md` §24.
- `contract_change=NO`: Rust·프로토콜·스키마·DB version·`BUILD_ID`·fixture·생성 계약 변경 없음. `.aiops/**`, `docs/aiops/**`, `.github/**`, `SOURCE_MANIFEST.json`은 그대로다. 새 의존성은 없다.

이 머신에서 실행한 검증(Node v24.19.0, CARGO_BUILD_JOBS=4), 최종 트리: cargo fmt/clippy/test(241), fixture_runner 28+124, cargo tree, wasm:build, contracts:check(124), typecheck, lint, npm test(51 files/413, 새 4개 포함), build×2(같은 buildId `b2040d4a0970b60c`·13 digest 일치 — 이 호스트에서 결정적), release-manifest(`errors: []`), design-tokens 41/41, product-contract, qualification, review-package, z-denominator, release-candidate(기본·--dist 모두), 전체 Chromium 143/143, local-delivery spec firefox 4/4(webkit은 호스트 의존성 부족 UNVERIFIED), parity(124) 전부 exit 0. 이 세션은 커밋·push하지 않았다. GitHub Actions는 아직 실행하지 않았다.

하지 않은 것: release·배포·공개, 승인 baseline, 실기기 검증, 실제 판매처·결제, 남은 프로그램 노드(없음). 전화·전용 GPU·실제 사이트·앱 URL 읽기는 UNQUALIFIED다. dist digest 비교는 같은 소스·도구의 재현 검사이지 다른 머신의 바이트 보증이 아니다. 상세는 `docs/evidence/ZARI-z-local-delivery.md`.

다음: 감독자가 커밋하고 `Refs #118` ready PR을 연다. CI 초록 + 독립 검토 2회 뒤 머지한다.

# 2026-10-20 — ZARI-z-product-qualification 정리 제품 확장 전체 여정 qualification

정본은 GitHub issue #116, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-z-product-qualification`이다. 관찰한 base SHA는 `abb0a474caac7233e4a30e31c479770f67b1b3b3`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 12:42 KST. 원문은 각 z-노드와 동일하다. 이 전달은 z-product-qualification만 구현한다. Fable NONE과 비작성자 A2는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- `apps/web/tests/browser/product-journey.spec.ts`: 실제 Worker·IndexedDB 위 한 여정(측정→실상품 검토→대안→구매 준비→실행→계획 패키지→위치 검색→재정리)을 같은 accepted snapshot·`data-revision`으로 단정. 부족 측정·품절(전량 outOfStock 카탈로그)→`out_of_stock` Fail·오류 import·미배정·취소·다중 탭 시나리오 포함.
- `docs/qualification/z-denominator.json`: z-노드 분모 21(프로그램20+소유자 추가1) 별도 투영. IN_PROGRESS 1·NOT_STARTED 1·미완료 항목을 분모에서 지우지 않는다. `scripts/check-z-denominator.mjs` + `zQualification.test.ts`.
- `docs/qualification/Z-JOURNEY-QUALIFICATION.md`: 여정 단계별·시나리오별 결과와 실제 기기 자격 표(전화·전용 GPU·실제 사이트 UNQUALIFIED).
- `docs/qualification/review-package/`: 채택 snapshot에서 실제 출력 패널이 만든 검수용 패키지(합성 표기). `check-review-package.mjs`가 해시를 검증한다.
- `contract_change=NO`: Rust·계약·fixture·앱 코드 변경 없음.

수정 1라운드(검토 지적 B1): 패키지 CSV가 CRLF 바이트로 해시된 뒤 커밋에서 LF로 정규화되어 `check-review-package.mjs`가 커밋된 head에서 실패했다. `writeReviewPackage`가 CSV를 LF로 정규화해 쓰고 해시하도록 고치고, `.gitattributes`에 `docs/qualification/review-package/** -text`(print-share 선례와 동일)를 추가해 기록 바이트가 그대로 커밋·체크아웃되게 했다. 패키지를 재생성해 같은 `planRevision 1b018645bb5a…`를 확인했고, `zQualification.test.ts`에 이 스크립트를 실행하는 vitest 케이스를 추가해 `npm test`가 이탈을 잡는다. `.github/workflows`는 건드리지 않는다.

이 머신에서 실행한 검증(Node v24.19.0, CARGO_BUILD_JOBS=4): cargo fmt/clippy/test, fixture_runner 28+124, cargo tree, wasm:build, contracts:check, typecheck, lint, npm test 409, build+release-manifest, design-tokens 41/41, test:parity(124) 전부 exit 0. 전체 Chromium 스위트 139/139 통과(새 journey 3 포함). journey spec은 firefox 3/3 통과; webkit은 호스트 의존성 부족으로 실행 불가(UNVERIFIED). `check-z-denominator`·`check-review-package`·`check-qualification`·`check-product-contract` exit 0.

하지 않은 것: z-local-delivery(다음 노드), 새 계약·명령, 승인 baseline, 출시, 실제 결제·판매처, 전화·전용 GPU 검증.

다음: 감독자가 커밋하고 `Refs #116` ready PR을 연다. CI 초록 + 독립 검토 2회 뒤 머지한다.

# 2026-10-15 — ZARI-z-print-share 도면·BOM·실행 가이드의 한 묶음 출력

정본은 GitHub issue #106, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-z-print-share`이다. 관찰한 base SHA는 `3274613051142b125e818f1dd912d310d959fbfd`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 12:42 KST. 원문: "012·013·014·015·016 전부 채택한다. 게이트는 독립 리뷰 2회로 대체하고, user_merge도 네가 머지해라. 이후 z-노드도 같은 방식으로 끝까지 진행해." 이 전달은 z-print-share만 구현한다. Fable NONE과 비작성자 A2는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-z-print-share.md`와 `design/DECISIONS.md` Dz-print-share. `docs/PRODUCT_COMPLETION_EVOLUTION_KO.md`와 `design/SPATIAL_WORKSPACE.md` §8에는 이 노드 노트만 추가했다.
- 출력은 새 도메인 계약이 아니라 host 쪽 보기다. `features/print/package.ts`의 순수 함수 `buildPrintPackage`가 하나의 PlanSnapshot과 Rust가 그 계획에 찍은 공간 투영만 읽어 표지·위/앞 도면·배치·물건별 위치·미배치·모든 검사·구매 목록·실행 순서를 만든다. 수량·가격·적합성·좌표 계산은 없고 Rust 값을 글자로 옮길 뿐이며 미확인은 `미확인`으로 남는다.
- revision 차단: 투영이 다른 계획·입력·카탈로그에서 나왔거나 없거나 실패하면 패키지와 CSV를 만들지 않는다. 조립 뒤 `verifyPackage`가 섹션 revision과 행 개수를 다시 세어 빠진 행이 있으면 출력하지 않는다. 출력 지문은 패키지 JSON의 SHA-256이다.
- 개인정보 포함 범위는 출력마다 고르는 네 가지 체크(프로젝트 이름·물건 이름·구매 링크·진행 기록)이고 기본은 모두 제외, 저장하지 않는다. 이름을 끄면 저장된 입력 순서 번호로 바뀌고 사진·위치 기록·피드백·메모·계정 정보는 항상 제외다. 구매 링크는 켰을 때도 평문 http(s)만 적는다.
- CSV 두 종(구매 목록·계획 전체)은 모든 줄이 계획 ID로 시작하고 모든 칸이 수식 안전 `csvCell`을 지나며 카탈로그·출처 가져오기 형식이 아니다. 기존 BOM 단독 CSV 단추는 이 패널로 대체됐다.
- 인쇄 미리보기는 `role="dialog"` 전체 화면(포커스 가둠·Esc·복귀·앱 루트 `inert`)이고 `인쇄`는 `window.print()` 한 번이다. 인쇄 CSS는 미리보기가 열린 동안만 앱을 숨기고, A4의 모든 쪽 머리·바닥 띠에 계획 ID·단위 mm·입력/카탈로그/규칙·포함 범위·미확인 안내가 반복된다. 새 색 쌍·토큰은 없다.
- 테스트: vitest `print.test.ts` 20개(실제 빌드 WASM으로 공용 도메인 fixture 두 건을 통과시킨 스냅샷·투영 사용) + 재현 헬퍼 `printFixture.ts`, 브라우저 `print-share.spec.ts` 6개. `apps/web/tests/fixtures/print-share/`에 범위별 HTML·CSV·지문 13개를 바이트로 대조한다. 생성 CSV가 CRLF를 쓰고 바이트 비교이므로 `.gitattributes`에 `apps/web/tests/fixtures/print-share/** -text` 한 줄을 추가해 체크아웃 정규화로 깨지지 않게 했다. 상위 `fixtures/` 124건의 바이트와 manifest는 그대로다. `.aiops/**`, `docs/aiops/**`, `.github/**`, `Cargo.lock`, 생성 계약, 저장소는 그대로다. 새 의존성은 없다. `BUILD_ID` `zari-domain-7` 유지.

이 머신에서 실행한 검증 (Node v24.19.0, npm 11.x, Rust 1.98.1, `CARGO_BUILD_JOBS=4`), 최종 트리:

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked`: exit 0, 241개 통과(0 실패)
- fixture_runner `fixtures/bootstrap`, `fixtures`(124건): exit 0. `git status fixtures Cargo.lock` 비어 있음
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0
- `npm run wasm:build`, `npm run contracts:check`: exit 0, fixture 구조 124
- `npm run typecheck`, `npm run lint`: exit 0
- `npm test`: exit 0, 34 files / 229 tests 통과(기존 209 + 새 20)
- `npm run build`, `node scripts/check-release-manifest.mjs`(`errors: []`, buildId `e523533848307a97`), `node scripts/check-design-tokens.mjs --self-test`(12 self-test, 대비 39/39), `node scripts/check-product-contract.mjs`(id 16·fixture 124 그대로, runtime hits 0): exit 0
- `npm run test:browser -- --project=chromium`: exit 0, 117 passed·0 failed(5.4m). 최종 트리의 `--workers=1` 전체 재실행도 exit 0, 117 passed·0 failed(17.6m) — 이전 동일 트리 재검증에서 나온 간헐 실패는 호스트 메모리 압박(OOM kill·search_stalled)으로 분석했고 evidence에 기록했다. `print-share.spec.ts`는 firefox 6/6·webkit 6/6 통과(skip 없음; PDF 두 테스트는 Chromium에서 PDF, 다른 엔진에서 인쇄 미디어 레이아웃을 검사). `npm run test:parity`: exit 0, 2 passed, 124 fixture 네이티브·브라우저 WASM 일치
- 실제 인쇄 경로는 Chromium `page.pdf()`로 검증했다: 미리보기가 열린 실제 화면과 90행 BOM·도면 40도형의 긴 한글 패키지를 A4 PDF로 찍고 `pdftotext`로 쪽마다 계획 ID·단위·포함 범위를 읽어 확인했고 모든 행·반복 머리글·도면별 쪽 시작·한글을 확인했다
- 이 세션은 커밋·push하지 않았다. GitHub Actions는 아직 실행하지 않았다

하지 않은 것: 다음 z-노드, PDF·이미지 생성 기능(브라우저가 인쇄한다), 이메일·공유 링크·클라우드 전송, 구매·결제 연결, 사진 동의, 인쇄물 서명, 도면의 새 계산·치수 선, 3D 출력, 서버 렌더링, 승인 baseline 변경. 실제 프린터 출력·전화·전용 GPU는 미검증이다(Chromium PDF로만 쪽 나눔을 봤다). 390px·forced-colors·키보드는 데스크톱 에뮬레이션이다. 상세는 `docs/evidence/ZARI-z-print-share.md`.

다음: 감독자가 이 작업 트리를 커밋하고 `Refs #106` ready PR을 연다. CI `bridge`가 초록이고 같은 head에서 독립 읽기 전용 검토 2회가 끝난 뒤 머지한다. 다음 z-노드는 이 노드가 시작하지 않는다.

# 2026-10-14 — ZARI-z-feedback-reorganize 사용 피드백에서 다음 정리로 이어지는 루프

정본은 GitHub issue #104, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-z-feedback-reorganize`이다. 관찰한 base SHA는 `dca8fc401bea33966682b2fb98fe1a53c043c7e9`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 12:42 KST. 원문: "012·013·014·015·016 전부 채택한다. 게이트는 독립 리뷰 2회로 대체하고, user_merge도 네가 머지해라. 이후 z-노드도 같은 방식으로 끝까지 진행해." 이 전달은 z-feedback-reorganize만 구현한다. Fable NONE과 비작성자 A2는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-z-feedback-reorganize.md`와 `design/DECISIONS.md` Dz-feedback-reorganize. `docs/PRODUCT_COMPLETION_EVOLUTION_KO.md`와 `design/SPATIAL_WORKSPACE.md` §8에는 이 노드 노트만 추가했다.
- `crates/core/src/feedback_reorganize.rs`: 프로젝트별 append-only `FeedbackLog`(접근 불편·사용 빈도 변경·정리 유지 어려움, 철회는 별도 id 목록). `applyFeedbackLog`는 stateless이고 Rust가 채택 snapshot id를 찍는다. `proposeFeedbackReorganize`는 채택한 계획의 최상위 배치 위치 맞바꿈(깊이/바닥 위치) 후보를 세 규칙(접근·빈도·유지)으로 고르고 모든 후보를 `evaluate_candidate`로 검증한다. 채택한 계획보다 어느 검사도 나빠지면 거절한다. 빈도를 모르면 비교·이동하지 않는다. 응답은 기록마다 원인(규칙·결과·이유·측도·막힌 이유·참고한 위치 관측), 이동, 검사 변화, Rust가 비교한 `preserved`, 항상 false인 `autoDiscard`·`autoPurchase`·`reusedPass`, 재현 기록(`requestDigest`)이다. 채택하지 않고 입력 사실도 바꾸지 않는다.
- 프로토콜: 두 명령·두 이벤트·capability 두 이름(base 24, 엔진 포함 32). `BUILD_ID` `zari-domain-7` 유지. 생성 계약은 스크립트로 재생성했고 `contract.json`은 `baseCapabilities` 두 줄만 바뀌었다.
- IndexedDB `DB_VERSION` 6: `feedbackLogs` 저장소, `migration:5->6` 일지만 쓰고 기존 바이트는 읽거나 다시 쓰지 않는다. `deleteProject`가 같은 트랜잭션에서 지우고 내보내기·가져오기는 싣지 않는다.
- 계획 화면의 `FeedbackPanel`: 기록·철회, 검토 횟수 선택, 제안·취소·재시도, 원인 목록, 현재/제안 위치(mm) 비교, 검사 변화, 그대로 둔 것, 재현 정보, 초안 보기·채택·닫기. session은 epoch로 취소·늦은 응답·입력 커밋·새 탐색·채택에서 낡은 응답을 버린다. 새 색 토큰·대비 조합은 없다.
- 테스트: Rust `feedback_reorganize.rs` 25개 + 인라인 1개, fixture 17건(시나리오·거절·WASM parity 오라클). vitest `feedback.test.ts` 6, `feedbackWasm.test.ts` 1, 저장소 테스트 1 추가. 브라우저 `feedback-reorganize.spec.ts` 3개. 상위 `fixtures/` 124건의 바이트와 manifest는 그대로다. `.aiops/**`, `docs/aiops/**`, `.github/**`, `Cargo.lock`은 그대로다. 캡처가 다시 쓴 `ZARI-SPATIAL-001-*.png`는 `git checkout`으로 되돌렸다. 새 의존성은 없다.

이 머신에서 실행한 검증 (Node v24.19.0, npm 11.x, Rust 1.98.1, `CARGO_BUILD_JOBS=4`), 최종 트리:

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked --no-fail-fast`: exit 0, 241개 통과. 플레인 명령의 첫 실행은 부하(load 6–7)에서 `completion_query::warm_query_p95_stays_within_the_rust_target`(20ms 벽시계 게이트) 1건이 실패했고 단독·재실행에서 통과했다. 임계값은 그대로
- fixture_runner `fixtures/bootstrap`, `fixtures`(124건): exit 0. `git status fixtures Cargo.lock` 비어 있음
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0
- `npm run wasm:build`, `npm run contracts:check`: exit 0, fixture 구조 124
- `npm run typecheck`, `npm run lint`, `npm run build`, `node scripts/check-release-manifest.mjs`(`errors: []`), `node scripts/check-design-tokens.mjs --self-test`(12 self-test, 대비 39/39), `node scripts/check-product-contract.mjs`(DB_VERSION pin 5→6): exit 0
- `npm test`: 최종 트리 재실행에서 exit 0, 33 files / 209 tests 통과. 앞선 두 실행은 호스트 부하와 시계 도약 중 `session.test.ts`의 실제 WASM 탐색 대기 1건씩이 실패했고(서로 다른 테스트) `session.test.ts` 단독은 35/35, 전체 재실행은 209/209였다. 타임아웃·테스트는 바꾸지 않았다
- `npm run test:browser -- --project=chromium`: 최종 트리에서 exit 0, 111 passed·0 failed(5.3m)
- `feedback-reorganize.spec.ts`: firefox 3/3, webkit 3/3(부하 load≈11에서 한 번 3개 중 1개가 `toHaveAttribute` 타임아웃으로 실패했고 두 번의 재실행에서 통과)
- `npm run test:parity`: exit 0, 2 passed, 124 fixture 네이티브·브라우저 WASM 일치
- 이 세션은 커밋·push하지 않았다. GitHub Actions는 아직 실행하지 않았다

하지 않은 것: 다음 z-노드, 전체 재탐색, 형상·용기 교체, 폐기·구매의 자동 추천, 입력 사실의 자동 수정, 위치 관측으로부터 피드백 추론, 클라우드 동기화, `BUILD_ID`·스키마·버전 변경. 초안은 위치 맞바꿈의 유한 이웃 탐색이고 깊이(입구 거리)와 빈도만 본다. 390px·forced-colors·키보드는 데스크톱 에뮬레이션이고 전화·전용 GPU는 미검증이다. 상세는 `docs/evidence/ZARI-z-feedback-reorganize.md`.

다음: 감독자가 이 작업 트리를 커밋하고 `Refs #104` ready PR을 연다. CI `bridge`가 초록이고 같은 head에서 독립 읽기 전용 검토 2회가 끝난 뒤 머지한다. 다음 z-노드는 이 작업에서 시작하지 않았다.

# 2026-10-13 — ZARI-z-location-search 내 물건 찾기와 정리 후 위치 검색

정본은 GitHub issue #102, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-z-location-search`이다. 관찰한 base SHA는 `2cb3ceccd8753f755a8ef34ff471eccae35e019d`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 12:42 KST. 원문: "012·013·014·015·016 전부 채택한다. 게이트는 독립 리뷰 2회로 대체하고, user_merge도 네가 머지해라. 이후 z-노드도 같은 방식으로 끝까지 진행해." 이 전달은 z-location-search만 구현한다. Fable NONE과 비작성자 A2는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-z-location-search.md`와 `design/DECISIONS.md` Dz-location-search. 제품 완성 후보 문서와 `design/SPATIAL_WORKSPACE.md` §8에는 이 노드 노트만 추가했다.
- `crates/core/src/location_search.rs`가 관측 계약과 검색을 구현한다. `LocationLog`는 프로젝트별 append-only 관측(확인·다른 곳 이동·재정리·분실·별칭) 모음이고, `queryLocationSearch`/`applyLocationLog`는 시스템 신원의 stateless 명령이다. 계획 위치는 채택 snapshot에서만 해석하고 실제 위치는 사용자 관측에서만 온다. `confirm`은 기록 시점의 snapshot에 묶이고 다른 snapshot에서는 `staleConfirmation`이다. 실행 완료는 실제 위치를 만들지 않는다.
- 검색 행은 `(itemId, unitOrdinals)` 결합으로 같은 이름의 다른 물건·부분 수량을 합치지 않고, unknown 수량은 0이 아니며, 행은 128개에서 합치지 않고 잘린다. 이름·별칭·분류·수량·계획/관측 위치 문자를 NFC 접어 검색한다.
- 살아있는 IndexedDB `DB_VERSION`은 5다. `locationLogs` 저장소를 더하고 `migration:4->5` 일지만 쓰며 스냅샷·입력·원장 바이트는 읽거나 다시 쓰지 않는다. `deleteProject`가 같은 트랜잭션에서 지우고,내보내기·가져오기는 싣지 않는다.
- 프로젝트 화면의 `LocationPanel`은 검색 폼·관측 폼·행 목록을 보인다. `plannedOnly`는 '계획 위치 · 미확인'으로 읽히고 실제 위치처럼 꾸미지 않는다. `pending`/`empty`/`read`/`saved`/`error`와 no-input·no-results 상태를 글자로 낸다. 새 색 토큰·대비 조합은 없다.
- `crates/core/tests/location_search.rs` 8개와 `crates/core/tests/fixtures/location_search/` fixture 9건(계획만·확인·불일치·재배치·분실·별칭·동명 물건·부분 수량·stale 확인·거절·unknown 수량)을 두었다. 상위 `fixtures/` 124건의 바이트와 manifest는 그대로다.
- `BUILD_ID`는 `zari-domain-7`이다. capabilities·명령 목록은 기존 순서를 유지하며 두 이름만 넣었다. 생성 계약(dto/schema/validators)은 스크립트로 재생성했고 `contract.json`은 `baseCapabilities` 두 줄만 바뀌었다. `.aiops/**`, `docs/aiops/**`, `.github/**`는 그대로다. 캡처가 다시 쓴 `ZARI-SPATIAL-001-*.png` 2장은 `git checkout`으로 되돌렸다. 새 의존성은 없다.

이 머신에서 실행한 검증 (Node v24.19.0, npm 11.x, Rust 1.98.1, `CARGO_BUILD_JOBS=4`):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked`: exit 0, 215개 통과. 새 `location_search.rs` 8개 포함
- fixture_runner `fixtures/bootstrap`, `fixtures` 124건: exit 0. `git status fixtures/`는 비어 있다
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0
- `npm run wasm:build`, `npm run contracts:check`: exit 0, fixture 구조 124
- `npm run typecheck`, `npm run lint`, `npm run build`, `node scripts/check-release-manifest.mjs`(`errors` 없음, `buildId` `7d00136785426fce`), `node scripts/check-design-tokens.mjs --self-test`(대비 39/39, self-test 12), `node scripts/check-product-contract.mjs`(DB_VERSION pin을 4→5로 이 노드 관례대로 갱신): exit 0
- `npm test`: 검토 1차 수정 뒤 최종 트리에서 exit 0, vitest 31 files / 201 tests 통과(176.9s, 시계 감시기 이벤트 없음). 원래 198개에 `session.test.ts` 단조 시계 회귀 테스트 1개와 `location.test.ts` 단위 번호 파서 테스트 2개가 더해졌다. 같은 트리의 앞선 실행 몇 건은 `session.test.ts`의 서로 다른 실제 WASM 탐색 대기 1건이 실패했다. 감시기는 실패한 실행마다 정확히 한 번, 실시간 시계가 13–50분 건너뛰는 동안 단조 시계는 19–27초만 가고 이벤트 루프가 그만큼 멈춘 샌드박스 정지를 기록했고, 통과한 실행에는 기록이 없었다. 위치 기능과 무관하고 타임아웃·임계값은 올리지 않았다
- 두 번째 감독자 재검증 실패(`npm test`, `session.test.ts`의 충돌-중-검색 테스트 1건): 대기 헬퍼가 `Date.now()` 벽시계로 기한을 재서 호스트의 시계 도약(실측 +1시간)이 기한을 즉시 소진시킨 것이 근본 원인이다. `until`과 수동 대기 루프 2곳을 단조 시계 `performance.now()`로 바꾸고 회귀 테스트 `a system clock step does not expire a session wait`를 추가했다(+199번째 테스트). 예산·술어·본문·타임아웃 값은 그대로다. 수정 후 전체 스위트 통과. `session.test.ts` 외 마감 대기를 쓰는 단위 테스트 파일은 없다(검색으로 확인)
- `npm run test:browser -- --project=chromium`: 검토 1차 수정 뒤 최종 트리에서 exit 0, 108 passed·0 failed(5.1m, 1분 load 2.4–6.4, 시계 감시기 이벤트 없음). 앞선 최종 트리 실행도 108/108(4.9m·5.5m)이었다. 그 사이 외부 작업 포화 아래 몇 번의 실행은 기존 스펙의 30s 타임아웃으로 실패했고 집합이 매번 달랐으며 `location-search.spec.ts`는 매 실행 통과했다. 실패한 스펙은 단독 재실행에서 모두 통과했다
- `location-search.spec.ts`: chromium 2 passed(전체 108에 포함), firefox 2 passed(22.1s), webkit 2 passed(20.6s). 잘못된 단위 번호 `1 x`는 요청 없이 `invalid_input`으로 거절되는 단계를 추가했다
- `npm run test:parity`: exit 0, 2 passed(30.0s), 124 fixture 네이티브·브라우저 WASM 일치
- 검토 1차 수정(PR #103, `00331199…`): (1) `LocationPanel`의 단위 번호 정규식 `/^\d+(\s*[, ]\s*\d+)*$/`가 지수 시간 역추적(CodeQL `js/redos`)이어서, 쉼표로 나눈 뒤 공백으로 나누고 토큰마다 `/^\d+$/`·안전 정수를 검사하는 `parseOrdinals`(`features/location/controller.ts`)로 바꿨다. 같은 입력을 받고 300KB 근접 실패 입력도 약 13ms에 판정한다. 단위 테스트 2개와 브라우저 단계를 더했다. CodeQL 알림 해소는 새 head의 CI에서 확인해야 하며 로컬에서는 미검증이다. (2) `docs/WASM_PROTOCOL.md`(명령 행 2개·정확한 capability 순서·§16), `docs/PERSISTENCE.md`(`DB_VERSION` 5·`locationLogs` 행·삭제 줄·§19), `docs/FRONTEND.md`(§21)를 고쳤다. (3) 패널은 로그가 실제로 저장됐을 때만 `저장됨`을 보인다. Rust·프로토콜·생성 계약·fixture는 바뀌지 않았다
- 감독자 재검증 실패(chromium 24건·12건 실패)의 원인 분석: 그 시각 호스트 load average가 11.4 / 82.6 / 100.2(8코어)였고 스위트가 4–5분 대신 27.6분 걸렸으며 첫 실행에서는 프리뷰 서버 연결이 끊겼다. 실패 집합은 실행마다 달랐고 새 `location-search.spec.ts`는 한 번도 포함되지 않았다. 같은 테스트의 단독·무부하 소요 시간은 앞선 노드의 통과 기록과 같다(예: `edit.spec.ts:157` 15.4s 대 14.6–18.4s). `PlanScreen`·`SearchPump`·워커 step 경로는 바꾸지 않았다. 건너뜀·삭제·`.only`/`.fixme`·타임아웃·임계값 상향·재시도 추가는 없다. 자세한 내용은 `docs/evidence/ZARI-z-location-search.md`
- 이 세션은 커밋·push하지 않았다. 고친 트리는 GitHub Actions가 아직 실행하지 않았다

하지 않은 것: 다음 z-노드, 프로젝트 간 전역 검색·랭킹·오타 허용, 클라우드 동기화, 사진 연결 위치, 외부 결제, `BUILD_ID`·스키마·버전 변경. 행 128개 cap의 페이지네이션은 없다. 390px·forced-colors·키보드는 데스크톱 에뮬레이션이고 전화·전용 GPU는 미검증이다. 상세는 `docs/evidence/ZARI-z-location-search.md`.

다음: 감독자가 이 작업 트리를 커밋하고 `Refs #102` ready PR을 연다. CI `bridge`가 초록이고 같은 head에서 독립 읽기 전용 검토 2회가 끝난 뒤 머지한다. 다음 z-노드는 이 작업에서 시작하지 않았다.

# 2026-10-13 — ZARI-z-execution-checklist 실행 체크리스트·막힘·되돌리기

정본은 GitHub issue #100, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-z-execution-checklist`이다. 관찰한 base SHA는 `2bf7d4d427a0eb4c62c2ac2ee912756d89e27b0a`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 12:42 KST. 원문: "012·013·014·015·016 전부 채택한다. 게이트는 독립 리뷰 2회로 대체하고, user_merge도 네가 머지해라. 이후 z-노드도 같은 방식으로 끝까지 진행해." 이 전달은 z-execution-checklist만 구현한다. Fable NONE과 비작성자 A2는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-z-execution-checklist.md`와 `design/DECISIONS.md` Dz-execution-checklist. 제품 완성 후보 문서와 `design/SPATIAL_WORKSPACE.md` §8에는 이 노드 노트만 추가했다.
- 채택된 계획의 가이드에 단계별 실행 카드를 붙였다. 준비물은 Rust `instanceRefs` 라벨이고, 조건은 `reasonIds`가 가리키는 `content.validation.checks` 상태를 글자로 보인다. 단계 순서·자격·선행은 Rust가 계산하고 브라우저는 재계산하지 않는다.
- 완료 기록은 사용자 진술이다. 기존 `toggleActionStep` → `setActionStep` CAS 경로만 쓰고 검사 결과를 건드리지 않는다. Rust가 `executable`이 아니라고 한 단계는 비활성 체크박스와 사유 글자로 보인다. 진행은 `(inputRevision, planSnapshotId)` 결합에만 저장되고 새 snapshot은 구계획 진행을 무조건 잇지 않는다.
- 되돌리기는 세션의 휘발 `requestDraftFocus`로 초안 화면의 한 컨트롤로 이동한다. 다른 물건 발견은 물건 치수, 부품 부족은 카탈로그·보유 수납함, 실측 차이는 공간 치수 컨트롤에 초점을 둔다. 탐색은 진행·검사·초안을 쓰지 않는다.
- `crates/core/tests/execution_checklist.rs`에 중단·재개·계획 변경 무효화 fixture 6건을 두었다. Rust 소스·프로토콜·스키마는 바꾸지 않았고 `instanceRefs`는 이미 생성 DTO에 있던 필드를 매핑만 했다.
- `BUILD_ID`는 `zari-domain-7`이다. fixture 124건의 기대 바이트, `Cargo.lock`, 생성 계약 파일, `.aiops/**`, `docs/aiops/**`, `.github/**`는 그대로다. 새 색 토큰·대비 조합·의존성은 없다. 캡처가 다시 쓴 `ZARI-SPATIAL-001-*.png` 2장은 `git checkout`으로 되돌렸다.

이 머신에서 실행한 검증 (Node v24.19.0, npm 11.x, Rust 1.98.1, `CARGO_BUILD_JOBS=4`):

- `cargo fmt --all -- --check`(첫 실행은 새 테스트 파일 서식으로 실패, `cargo fmt` 후 통과), `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked`: exit 0. 새 `execution_checklist.rs` 6 passed 포함
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 124건: exit 0. `git status fixtures/`는 비어 있다
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0. 새 의존 없음
- `npm run wasm:build`, `npm run contracts:check`: exit 0, fixture 구조 124. wasm-bindgen 0.2.128. Rust 소스 변경이 없어 재생성도 없었다
- `npm run typecheck`, `npm run lint`, `npm test` (vitest 30 files / 193), `npm run build`, `node scripts/check-release-manifest.mjs` (`errors` 없음, manifest `buildId` `faea890c53e5221c`, assets 11), `node scripts/check-design-tokens.mjs --self-test` (대비 39/39, self-test 12), `node scripts/check-product-contract.mjs`: exit 0
- `npm run test:browser -- --project=chromium`: 최종 트리 전체 106 passed, 0 failed (4.6m). `spatial3d` `context-lost-console: none`. create-project flake는 관측되지 않았다
- `execution-checklist.spec.ts`: chromium 첫 실행은 controlled checkbox에 `.check()`가 실패해 `.click()`+`toBeChecked()`로 고친 뒤 5 passed. firefox 5 passed (1.5m), webkit 5 passed (1.5m)
- `npm run test:parity`: 2 passed (28.7s), 124 fixture 네이티브·브라우저 WASM 일치
- 이 세션은 커밋·push하지 않았다. 고친 트리는 GitHub Actions가 아직 실행하지 않았다

하지 않은 것: 다음 z-노드, 외부 결제·구매 연결, 클라우드 동기화, 새 snapshot으로의 진행 승계, 전화·전용 GPU 실기기 검증, `BUILD_ID`·스키마·버전 변경. 390px·forced-colors·키보드는 데스크톱 에뮬레이션이다. 상세는 `docs/evidence/ZARI-z-execution-checklist.md`.

다음: 감독자가 이 작업 트리를 커밋하고 `Refs #100` ready PR을 연다. CI `bridge`가 초록이고 같은 head에서 독립 읽기 전용 검토 2회가 끝난 뒤 머지한다. 다음 z-노드는 이 작업에서 시작하지 않았다.

# 2026-10-12 — ZARI-z-purchase-handoff 구매 링크·대체품 검토·구매 이후 연결

정본은 GitHub issue #98, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-z-purchase-handoff`이다. 관찰한 base SHA는 `8857c4f4a2f0d70f15b8edafc73c324c243b80bf`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 12:42 KST. 원문: "012·013·014·015·016 전부 채택한다. 게이트는 독립 리뷰 2회로 대체하고, user_merge도 네가 머지해라. 이후 z-노드도 같은 방식으로 끝까지 진행해." 이 전달은 z-purchase-handoff만 구현한다. Fable NONE과 비작성자 A2는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-z-purchase-handoff.md`와 `design/DECISIONS.md` Dz-purchase-handoff. 제품 완성 후보 문서에는 이 노드 노트만 추가했다.
- 구매 준비는 스냅샷 밖의 stateless Rust 명령 `preparePurchaseHandoff`다. 응답은 PlanSnapshot 해시에 들어가지 않고 스냅샷을 발행·재작성하지 않는다. 판매처 링크는 `http`/`https` 앵커뿐이고 클릭 기록 핸들러가 없다. `paid`와 `recordsPayment`는 항상 false다.
- 확인 시각은 호출자가 넘긴다. 7일 이내면 `current`, 그보다 오래되면 `stale`, 없거나 해석할 수 없으면 `unconfirmed`다. 화면은 `지난 확인`·`확인 시각 없음`이라 쓰고 `최신`이라 쓰지 않는다. 미확인 금액·재고·배송·세금은 미확인 코드로 보이고 ₩0으로 그리지 않는다.
- 대체품은 동일성 가정 없이 `validate_layout`과 `validate_candidate`로 한 곳 배치에서 다시 검증하고 스냅샷을 채택하지 않는다. 외경·내경 어느 축이든 unknown이면 pass로 올리지 않는다. 광고·제휴 id는 판정에 들어가지 않는다.
- 구매 확인·수령·실측·반품은 별개 원장 사건이다. 반품은 구매 확인을 지우지 않고, 실측은 `impact`만 바꾸며 기존 통과를 재사용하거나 unknown을 pass로 올리지 않는다.
- 계획 상세는 판매처별 준비 목록, 확인 시점, 금액, 적합성, 네 사건 플래그, 영향 줄, 링크를 보여준다. 사건 기록·확인 시점 분류·대체품 재검증은 Enter로 제출하는 폼이다. `pending`/`ready`/`empty`/`error`를 `data-state`로 낸다.
- 살아있는 IndexedDB `DB_VERSION`은 4다. `purchaseHandoffs` 저장소를 더하고 `migration:3->4` 일지만 쓰며 스냅샷·입력·보유·생활 원장 바이트는 읽거나 다시 쓰지 않는다. `deleteProject`가 같은 트랜잭션에서 지우고, 내보내기·가져오기는 싣지 않는다. 사건을 기록하기 전까지 계획을 열어도 쓰지 않는다.
- `BUILD_ID`는 `zari-domain-7`이다. fixture 기대 바이트는 바꾸지 않았다. `docs/product-expansion/contract.json`의 `implementsNow`, `contractChange`, 문서 `dbVersion` 2는 그대로 두고 살아있는 `baseCapabilities`에만 `disposeProject` 앞에 명령을 넣었다. 새 색 토큰·대비 조합은 없다.

이 머신에서 실행한 검증 (Node v24.19.0, npm 11.x, Rust 1.98.1, `CARGO_BUILD_JOBS=4`):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked`: exit 0, 201 passed, 1 ignored(기존 completion-query 무시). 새 `purchase_handoff.rs` 10개 포함
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 124건, exit 0. `git status fixtures/`는 비어 있다
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0. 새 의존 없음
- `npm run wasm:build`, `npm run contracts:check`: exit 0, fixture 구조 124. wasm-bindgen 0.2.128. 생성 파일은 손으로 고치지 않았다
- `npm run typecheck`, `npm run lint`, `npm test` (vitest 29 files / 189), `npm run build`, `node scripts/check-release-manifest.mjs` (`errors` 없음, manifest `buildId` `3de50ed3830f86c4`, assets 11), `node scripts/check-design-tokens.mjs --self-test` (대비 39/39, self-test 12), `node scripts/check-product-contract.mjs`: exit 0
- `npm run test:browser -- --project=chromium`: 최종 트리에서 4회 실행. 처음 3회는 매회 다른 탐색 소요 시간 초과 flake가 1–3개씩 나왔다(`edit`/`quality`·`responsive`·`spatial3d`/`plan`·`product-completion`·`progress`). 동시 작업이 도는 이 16GB 머신에서 WASM 탐색이 30초 테스트 한도를 넘긴 시간 문제이며, 각 spec은 단독 실행으로 전부 통과했다. 2026-10-13 재검증 실행은 101 passed, 0 failed로 전부 초록이었다. 타임아웃은 올리지 않았다
- `purchase-handoff.spec.ts`: chromium 1 passed (16.5s, 재실행 16.2s), firefox 1 passed (19.7s, 재실행 18.5s), webkit 첫 실행 15.4s. 재검증의 한 webkit 실행은 부하 아래서 사건 기록 왕복이 30초를 넘겨 멈췄고(판정 실패가 아니라 지연) 재실행은 18.1s로 통과했다
- `npm run test:parity`: 2 passed (27.1s, 재실행 33.5s), 124 fixture
- 이 세션은 push하지 않았다. 고친 트리는 GitHub Actions가 아직 실행하지 않았다

하지 않은 것: 다음 z-노드, 외부 결제, 제휴 수익, 실시간 재고 API, 클라우드·계정, 화면 승인, 출시, 전화, 전용 GPU, `BUILD_ID` 변경. 390px·1440px·forced-colors는 데스크톱 에뮬레이션이다. 확인 윈도우는 Rust 고정 7일이다. 상세는 `docs/evidence/ZARI-z-purchase-handoff.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 독립 읽기 전용 검토 2회가 같은 head에서 끝난 뒤 머지한다. `BUILD_ID`는 유지했다. 다음 z-노드는 이 작업에서 시작하지 않았다.

# 2026-10-09 — ZARI-z-portable-project 프로젝트 이식·검증된 가져오기

정본은 GitHub issue #96, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-z-portable-project`이다. 관찰한 base SHA는 `f67ce9d2b0eabcce27645ef47ac338127e94283e`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 12:42 KST. 원문: "012·013·014·015·016 전부 채택한다. 게이트는 독립 리뷰 2회로 대체하고, user_merge도 네가 머지해라. 이후 z-노드도 같은 방식으로 끝까지 진행해." 이 전달은 z-portable-project만 구현한다. Fable NONE과 비작성자 A2는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-z-portable-project.md`와 `design/DECISIONS.md` Dz-portable-project. 제품 완성 후보 문서에는 이 노드 노트만 추가했다.
- 이식 파일은 exportVersion 1 JSON 옆의 STORE zip이다. Rust `buildPortableBundle`과 `inspectPortableBundle`이 버전, sha256, 선언 크기, 중복 ID, 경로, zip 구조를 검사한다. 선언된 압축 폭탄은 풀지 않고 거절한다. 한도 안의 deflate는 `unsupported_compression`이고 해제하지 않는다.
- 포함 범위는 프로젝트, 관측(측정 입력과 보유 이력), 카탈로그, 스냅샷 첨부다. 사진 바이트는 항상 제외다. 첨부 메타데이터의 위치정보와 개인정보 키가 있으면 거절한다. 이 기기의 원본은 지우지 않는다. 공유 보유 수납함은 묶음에 없다.
- 거절된 검사는 `stageProjectImport`를 호출하지 않고 아무것도 쓰지 않는다. 통과한 묶음은 기존 가져오기 트랜잭션으로 새 프로젝트 id에만 넣는다. 원장이 있으면 그 트랜잭션에서 새 id와 revision `1`로 복사한다. 원본 프로젝트와 원본 원장은 남는다. exportVersion 1 JSON에는 원장을 넣지 않는다.
- 프로젝트 화면은 체크박스와 정책 문장으로 zip을 받고, 목록은 `.zip`도 연다. 새 색 토큰은 없다.
- `BUILD_ID`는 `zari-domain-7`이다. fixture 기대 바이트는 바꾸지 않았다. `docs/product-expansion/contract.json`의 `implementsNow`, `contractChange`, 문서 `dbVersion` 2, export gap 문장은 그대로 두었다. 살아있는 `baseCapabilities`에만 두 명령을 `disposeProject` 앞에 넣었다.

이 머신에서 실행한 검증 (Node v24.19.0, npm 11.17.0, Rust 1.98.1, `CARGO_BUILD_JOBS=4`):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked`: exit 0, 191 passed, 1 ignored
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 124건, exit 0. `git diff -- fixtures`는 비어 있다
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0. 직접 의존 `serde_json`, `wasm-bindgen`, `zari-core`, `zari-solver`. zip crate는 없다
- `npm run wasm:build`, `npm run contracts:generate`, `npm run contracts:check`: exit 0, fixture 구조 124. wasm-bindgen 0.2.128. 생성 파일은 손으로 고치지 않았다
- `npm run typecheck`, `npm run lint`, `npm test` (vitest 28 files / 184), `npm run build`, `node scripts/check-release-manifest.mjs` (`errors` 없음, manifest `buildId` `c8f331b5450f477e`, assets 11), `node scripts/check-design-tokens.mjs --self-test` (대비 39/39, self-test 12): exit 0. 매니페스트 해시는 묶음이 바뀌어 달라졌다. 엔진 `BUILD_ID`는 `zari-domain-7`이다
- `npm run test:browser -- --project=chromium`: 100 passed (4.7m), worker 4. 미리보기 `http://127.0.0.1:4173`. `spatial3d` `context-lost-console: none`. `worker-state` flake는 없었다. 설정 타임아웃은 올리지 않았다
- `portable-bundle.spec.ts` Firefox 2 passed (10.0s). 같은 파일의 WebKit은 호스트에 `libgtk-4.so.1` 등이 없어 브라우저가 뜨지 않았다. UNVERIFIED
- `npm run test:parity`: 2 passed (28.8s), 124 fixture
- 이 세션은 push하지 않았다. 고친 트리는 GitHub Actions가 아직 실행하지 않았다

하지 않은 것: 다음 z-노드, 사진 바이트 포함, 원본 삭제, 결제·클라우드·계정, 화면 승인, 출시, 전화, 전용 GPU, `BUILD_ID` 변경. 390px·1440px·forced-colors는 데스크톱 에뮬레이션이다. zip 한도는 1,572,864바이트다. 상세는 `docs/evidence/ZARI-z-portable-project.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 독립 읽기 전용 검토 2회가 같은 head에서 끝난 뒤 머지한다. `BUILD_ID`는 유지했다. 다음 z-노드는 이 작업에서 시작하지 않았다.

# 2026-10-09 — ZARI-z-accessibility-workspace 측정부터 실행까지 키보드·모바일 접근성

정본은 GitHub issue #94, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-z-accessibility-workspace`이다. 관찰한 base SHA는 `346558c1b04d846b122dd4581cb88898b416aedd`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 12:42 KST. 원문: "012·013·014·015·016 전부 채택한다. 게이트는 독립 리뷰 2회로 대체하고, user_merge도 네가 머지해라. 이후 z-노드도 같은 방식으로 끝까지 진행해." 이 전달은 z-accessibility-workspace만 구현한다. Fable NONE과 비작성자 A2는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-z-accessibility-workspace.md`와 `design/DECISIONS.md` Dz-accessibility-workspace. 제품 완성 후보 문서와 `design/SPATIAL_WORKSPACE.md` §8에는 이 노드 노트만 추가했다.
- 좌표 입력, 도면 화살표, 터치 증감은 같은 `movePlacement`다. 빈 좌표는 0mm가 아니고, 증감 0은 명령이 아니다. 키보드로 배치를 고르면 그 상세의 X 좌표로 포커스가 간다. 1mm가 기본이고, Shift와 터치의 10mm는 명시적이다.
- 선택과 목록 강조는 보이는 표시와 polite live region에 함께 있다. 선택 버튼은 `aria-pressed`다. 미확인 문장은 치수 입력의 `aria-describedby`에 연결된다. 저장 실패·충돌·워커 실패·채택 오류는 복구 컨트롤로 포커스를 옮기고 글자는 남긴다. 계산 취소는 포커스가 떠 있을 때 계산 버튼으로 돌아간다. 채택이 바뀌면 실행 가이드의 사용할 수 있는 컨트롤로 간다.
- 비교 표는 후보와 채택보다 앞이다. 47.999rem 아래에서 프로젝트 이름과 “이 기기에만 저장”은 다음 줄로 남고, 비교 표는 구역 안에서 가로로 스크롤된다. 새 색 토큰은 없다.
- 탐색 단계의 작업 수와 노드 수는 계획 화면 전체를 다시 그리지 않는다. 상태 줄만 고치고, 그 고침은 250ms에 한 번이다. 시작은 바로 `running`이다. 완료·취소·중단·실패는 마지막 상태를 바로 기록하고 대기 중인 고침은 지운다. Playwright 타임아웃은 올리지 않았다.
- Rust 명령, `BUILD_ID`, fixture 기대 바이트는 바꾸지 않았다.

CI `bridge` job `113788333157`은 커밋 `2ee8a5bba33dd21bfb083428ed959928ea05c4ee`에서 `plan.spec.ts:112`가 30초 안에 끝나지 않아 실패했다. 두 번째 계산이 `data-search=running`(작업 5,220 / 노드 36)인 채로 테스트 타임아웃이 났다. 기대의 60초는 테스트 한도 30초보다 뒤에서 적용되지 않았다. 원인: 단계마다 `patchPlan`이 계획 화면 전체를 그린 뒤에야 다음 단계가 예약되었다. 타임아웃은 그대로 두었다.

이 머신에서 고친 뒤에 실행한 검증 (Node v24.19.0, npm 11.17.0, Rust 1.98.1, `CARGO_BUILD_JOBS=4`):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked`: exit 0, 186 passed, 1 ignored. 이번 실행은 기본 debuginfo였다
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 124건, exit 0. `git diff -- fixtures`는 비어 있다
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0. 직접 의존 `serde_json`, `wasm-bindgen`, `zari-core`, `zari-solver`
- `npm run wasm:build`, `npm run contracts:check`: exit 0, fixture 구조 124. wasm-bindgen 0.2.128
- `npm run typecheck`, `npm run lint`, `npm test` (vitest 27 files / 182), `npm run build`, `node scripts/check-release-manifest.mjs` (`errors` 없음, manifest `buildId` `6262abd53c479288`, assets 11), `node scripts/check-design-tokens.mjs --self-test` (대비 39/39, self-test 12): exit 0. 매니페스트 해시는 묶음이 바뀌어 달라졌다. 엔진 `BUILD_ID`는 `zari-domain-7`이다
- `npm run test:browser -- --project=chromium --workers=2`: 98 passed (7.1m). 미리보기 `http://127.0.0.1:4173`. 그 안의 `plan.spec.ts:112`는 21.0s. `spatial3d` `context-lost-console: none`. `worker-state` flake는 없었다. 설정 타임아웃은 올리지 않았다
- `plan.spec.ts`와 `accessibility-workspace.spec.ts` Firefox 7 passed (1.3m). 같은 두 파일의 WebKit은 호스트에 `libgtk-4.so.1` 등이 없어 브라우저가 뜨지 않았다. UNVERIFIED
- `npm run test:parity`: 2 passed (26.7s), 124 fixture
- 이 세션은 push하지 않았다. 고친 트리는 GitHub Actions가 아직 실행하지 않았다

하지 않은 것: 다음 z-노드, 결제·클라우드·계정, 화면 승인, 출시, 전화, 전용 GPU, `BUILD_ID` 변경. 320px·200% CSS 확대·forced-colors·reduced motion은 데스크톱 에뮬레이션이다. 상세는 `docs/evidence/ZARI-z-accessibility-workspace.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 독립 읽기 전용 검토 2회가 같은 head에서 끝난 뒤 머지한다. `BUILD_ID`는 유지했다. 다음 z-노드는 이 작업에서 시작하지 않았다.

# 2026-10-09 — ZARI-z-search-diagnostics 해 없음·측정 부족·탐색 미완료의 구분

정본은 GitHub issue #92, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-z-search-diagnostics`이다. 관찰한 base SHA는 `ccd05227d4f8f7f4d8f6cfbecbe0ac902a734df8`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 12:42 KST. 원문: "012·013·014·015·016 전부 채택한다. 게이트는 독립 리뷰 2회로 대체하고, user_merge도 네가 머지해라. 이후 z-노드도 같은 방식으로 끝까지 진행해." 이 전달은 z-search-diagnostics만 구현한다. Fable NONE과 비작성자 A2는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-z-search-diagnostics.md`와 `design/DECISIONS.md` Dz-search-diagnostics. 제품 완성 후보 문서에는 z-search-diagnostics 노트만 추가했다.
- Rust `search_diagnostics::diagnose_search`가 제품 없음, 범위 밖 기하, 확정 불가능, 예산 소진, 탐색 미완료를 나눈다. 읽기 모형 버전은 `zari-search-diagnostics-1`이다. 알 수 없는 측정은 제품 없음이 아니다. `provesImpossible`과 `budgetSuggestionIsProof`는 false다. 더 큰 예산은 예산이 소진되고 관찰된 대안이 없을 때만 제안한다. 재현 자료는 입력·규칙·카탈로그·예산이고 로그는 없다.
- 명령 `diagnoseSearch`는 검색 엔진이 있을 때 `replanIncremental` 다음 capability다. `replanIncremental`은 `comparePareto` 바로 뒤에 그대로다. `BUILD_ID`는 `zari-domain-7`이다. 생성 계약은 Rust에서 다시 만들었다. 응답은 PlanSnapshot 해시 밖이다. 명령은 채택하지 않고 탐색을 시작하지 않는다.
- 계획 화면의 탐색 상태 다음에 실패 구분이 있다. 해당 행과 모델 밖 범위는 기존 `warning-on-soft`, 그 외 지원 범위는 기존 `primary-on-subtle`이다. 취소와 늦은 응답은 고른 계획을 바꾸지 않는다. 내보내기는 명령을 다시 보내지 않는다.
- 기존 124 fixture 기대 바이트는 바꾸지 않았다. 새 검사는 `crates/core/tests/search_diagnostics.rs`에 있다.

이 머신에서 실행한 검증 (Node v24.19.0, npm 11.17.0, Rust 1.98.1, `CARGO_BUILD_JOBS=4`):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked`: exit 0, 186 passed, 1 ignored (search_diagnostics 7)
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 124건, exit 0. `git diff -- fixtures`는 비어 있다
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0. 직접 의존 `serde_json`, `wasm-bindgen`, `zari-core`, `zari-solver`
- `npm run wasm:build`, `npm run contracts:check`: exit 0, fixture 구조 124. wasm-bindgen 0.2.128
- `npm run typecheck`, `npm run lint`, `npm test` (vitest 27 files / 179), `npm run build`, `node scripts/check-release-manifest.mjs` (`errors` 없음, manifest `buildId` `0ac5181e8dff1380`, assets 11), `node scripts/check-design-tokens.mjs --self-test` (대비 39/39, self-test 12): exit 0
- `node scripts/check-product-contract.mjs`: fixture impact 124 unchanged, runtime hits 0
- `npm run test:browser -- --project=chromium --workers=2`: 76 passed, 19 failed (Playwright 5.9m). 미리보기가 `[WebServer] Terminated` 된 뒤 19건은 `net::ERR_CONNECTION_REFUSED`였다. 단정 실패가 아니다. `worker-state` flake는 없었다
- 같은 트리에서 `search-diagnostics.spec.ts` Chromium 1 passed (23.1s, `--workers=1`). `quality`·`responsive`·`spatial-view`·`spatial3d`·`strategy-library`·`workspace` 25 passed (4.4m, `--workers=1`). 그 25건이 나머지 연결 거부 18건을 포함한다. `spatial3d` `context-lost-console: none`. 설정 타임아웃은 올리지 않았다
- `search-diagnostics.spec.ts` Firefox 1 (24.0s), WebKit 1 (21.7s): exit 0
- `npm run test:parity`: 2 passed (28.5s), 124 fixture
- 이 세션은 push하지 않았다. GitHub Actions는 이 작업 트리를 실행하지 않았다

하지 않은 것: 다음 z-노드, 접근성 workspace, 결제·실시간 재고·클라우드·계정, 화면 승인, 출시, 전화, 전용 GPU, `BUILD_ID` 변경, 예산 편집기. 브라우저 경로는 예산 소진을 직접 만들지 않고, 그 구분은 Rust 검사가 맡는다. 상세는 `docs/evidence/ZARI-z-search-diagnostics.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 독립 읽기 전용 검토 2회가 같은 head에서 끝난 뒤 머지한다. `BUILD_ID`는 유지했다. 다음 z-노드는 이 작업에서 시작하지 않았다.

# 2026-10-09 — ZARI-z-incremental-replan 고정 배치를 지키는 부분 재정리

정본은 GitHub issue #90, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-z-incremental-replan`이다. 관찰한 base SHA는 `b718a4813bc0dddfdbde3d51e0ae89fb4a056611`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 12:42 KST. 원문: "012·013·014·015·016 전부 채택한다. 게이트는 독립 리뷰 2회로 대체하고, user_merge도 네가 머지해라. 이후 z-노드도 같은 방식으로 끝까지 진행해." 이 전달은 z-incremental-replan만 구현한다. Fable NONE과 비작성자 A2는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-z-incremental-replan.md`와 `design/DECISIONS.md` Dz-incremental-replan. 제품 완성 후보 문서에는 z-incremental-replan 노트만 추가했다.
- Rust `incremental::replan`이 고정한 배치·물건·전략을 입력 제약으로 받는다. 읽기 모형 버전은 `zari-incremental-1`이다. 고정 좌표는 유지한다. 맞지 않는 비고정 배치는 빼고 옮기지 않는다. 새 물건은 미배정이다. `reusedPass`는 false다. 막히면 충돌과 풀 수 있는 고정을 낸다. 발행은 기존 `evaluate_candidate`와 `ManualEdit`다.
- 명령 `replanIncremental`는 검색 엔진이 있을 때 `comparePareto` 다음 capability다. `comparePareto`는 `cancelSearch` 바로 뒤에 그대로다. `BUILD_ID`는 `zari-domain-7`이다. 생성 계약은 Rust에서 다시 만들었다. 응답은 PlanSnapshot 해시 밖이다. 명령은 채택하지 않고 탐색 순위도 바꾸지 않는다.
- 계획 화면의 대안 비교 다음에 부분 재정리가 있다. 유지 행은 기존 `primary-on-subtle`, 충돌은 기존 `warning-on-soft`다. 취소와 늦은 응답은 고른 계획을 바꾸지 않는다. `이 계획으로 바꾸기`만 발행된 스냅샷을 고른다. 고정 풀기는 체크만 지운다.
- 기존 124 fixture 기대 바이트는 바꾸지 않았다. 새 검사는 `crates/core/tests/incremental.rs`에 있다.

이 머신에서 실행한 검증 (Node v24.19.0, npm 11.17.0, Rust 1.98.1, `CARGO_BUILD_JOBS=4`, Chromium 스위트 2 workers, 미리보기 `http://127.0.0.1:4175`):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked`: exit 0, 179 passed, 1 ignored (incremental 7)
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 124건, exit 0. `git diff -- fixtures`는 비어 있다
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0. 직접 의존 `serde_json`, `wasm-bindgen`, `zari-core`, `zari-solver`
- `npm run wasm:build`, `npm run contracts:check`: exit 0, fixture 구조 124. wasm-bindgen 0.2.128
- `npm run typecheck`, `npm run lint`, `npm test` (vitest 26 files / 175), `npm run build`, `node scripts/check-release-manifest.mjs` (`errors` 없음, manifest `buildId` `c31d92de4a925b0e`, assets 11), `node scripts/check-design-tokens.mjs --self-test` (대비 39/39, self-test 12): exit 0
- `node scripts/check-product-contract.mjs`: fixture impact 124 unchanged, runtime hits 0
- `npm run test:browser -- --project=chromium --workers=2`: 94 passed (Playwright 7.3m). 미리보기는 4175였다. 부분 재정리 스펙은 18.9s였다. `worker-state` flake는 없었다. `spatial3d` `context-lost-console: none`. 설정 타임아웃은 올리지 않았다
- `incremental-replan.spec.ts` Firefox 1 (20.0s), WebKit 1 (18.8s): exit 0
- `npm run test:parity`: 2 passed (27.6s), 124 fixture
- 이 세션은 push하지 않았다. GitHub Actions는 이 작업 트리를 실행하지 않았다

하지 않은 것: 다음 z-노드, 피드백 루프, 결제·실시간 재고·클라우드·계정, 화면 승인, 출시, 전화, 전용 GPU, `BUILD_ID` 변경, 탐색으로 빈자리 채우기. 새 물건은 미배정으로 남는다. 브라우저의 고정 풀기는 체크를 지우고 그 다음 명령을 다시 보내지 않았다. `reorganize`의 `implementsNow`는 false다. 상세는 `docs/evidence/ZARI-z-incremental-replan.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 독립 읽기 전용 검토 2회가 같은 head에서 끝난 뒤 머지한다. `BUILD_ID`는 유지했다. 다음 z-노드는 이 작업에서 시작하지 않았다.

# 2026-10-09 — ZARI-z-pareto-comparison 비용·재사용·접근·불확실성 대안 비교

정본은 GitHub issue #88, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-z-pareto-comparison`이다. 관찰한 base SHA는 `094367b3d18b799c0a5c7a01a5f3e9f34a0bd907`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 12:42 KST. 원문: "012·013·014·015·016 전부 채택한다. 게이트는 독립 리뷰 2회로 대체하고, user_merge도 네가 머지해라. 이후 z-노드도 같은 방식으로 끝까지 진행해." 이 전달은 z-pareto-comparison만 구현한다. Fable NONE과 비작성자 A2는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-z-pareto-comparison.md`와 `design/DECISIONS.md` Dz-pareto-comparison. 제품 완성 후보 문서에는 z-pareto-comparison 노트만 추가했다.
- Rust `pareto::compare`가 같은 입력·예산·시드의 스냅샷을 읽는다. 읽기 모형 버전은 `zari-pareto-1`이다. 강제 제약 위반은 더 싸도 제외된다. 미확인 금액·이동·수량은 0이 아니다. `global_optimum`은 false다. 소진된 예산은 `budgetLimited`다. 목표·시드·예산·입력 다이제스트가 다르면 앞은 비고 재계산이 필요하다고 한다.
- 명령 `comparePareto`는 검색 엔진이 있을 때 `cancelSearch` 다음 capability다. `evaluateStrategyLibrary`는 `startSearch` 바로 앞에 그대로다. `BUILD_ID`는 `zari-domain-7`이다. 생성 계약은 Rust에서 다시 만들었다. 응답은 PlanSnapshot 해시 밖이다. 탐색 순위는 바꾸지 않았다.
- 계획 화면의 후보 다음에 비교가 있다. 차이 칸은 `다름`과 기존 `primary-on-subtle`이다. 제외는 기존 `warning-on-soft`다. 저장하지 않은 라디오는 명령을 다시 보내지 않는다. `이 목표로 다시 계산`만 기존 입력 확정 뒤 기존 계산을 시작한다.
- 기존 124 fixture 기대 바이트는 바꾸지 않았다. 새 검사는 `crates/core/tests/pareto.rs`에 있다.

수정 1회 (감독자, CI `bridge` job `113589980316`, commit `5bf44ce43afb5f140321ea33c058c9fddd4a978d`):

- 첫 실패는 `measurement-regression.spec.ts` mc-07이다. 하네스가 WASM `init` 전에 `window.bench`를 공개해 `requestsFor`가 `__wbindgen_free`를 읽었다. `apps/web/tests/harness.ts`는 `wasmReady` 뒤에 `bench`를 공개한다.
- 그 다음 워커는 `http://127.0.0.1:4174/`에서 `ERR_CONNECTION_REFUSED`였다. 미리보기 스탬프가 60초 뒤 무시되어 살아 있는 4173 대신 다음 포트를 골랐다. `playwright.config.ts`는 그 포트가 아직 듣고 있으면 스탬프를 다시 쓴다. 테스트 타임아웃은 그대로다.
- Node.js 20 actions 경고는 실패 원인이 아니다. 워크플로는 바꾸지 않았다.

이 머신에서 다시 실행한 검증 (Node v24.19.0, npm 11.17.0, Rust 1.98.1, `CARGO_BUILD_JOBS=4`, Chromium 스위트 2 workers, 미리보기 `http://127.0.0.1:4175`):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked`: exit 0, 172 passed, 1 ignored (pareto 6)
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 124건, exit 0. `git diff -- fixtures`는 비어 있다
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0. 직접 의존 `serde_json`, `wasm-bindgen`, `zari-core`, `zari-solver`
- `npm run wasm:build`, `npm run contracts:check`: exit 0, fixture 구조 124. wasm-bindgen 0.2.128
- `npm run typecheck`, `npm run lint`, `npm test` (vitest 25 files / 171), `npm run build`, `node scripts/check-release-manifest.mjs` (`errors` 없음, `buildId` `fdf567c7113bb8e8`, assets 11), `node scripts/check-design-tokens.mjs --self-test` (대비 39/39, self-test 12): exit 0
- `node scripts/check-product-contract.mjs`: fixture impact 124 unchanged, runtime hits 0
- `npm run test:browser -- --project=chromium --workers=2`: 93 passed (Playwright 6.8m). 4173·4174는 다른 앱이라 미리보기는 4175였다. mc-07은 733ms에 통과했다. Pareto 스펙은 16.4s였다. `worker-state` flake는 없었다. `spatial3d` `context-lost-console: none`. 타임아웃은 올리지 않았다
- `pareto-comparison.spec.ts` Firefox 1 (18.8s), WebKit 1 (17.0s): exit 0
- `npm run test:parity`: 2 passed (26.0s), 124 fixture
- 이 세션은 push하지 않았다. GitHub Actions는 이 작업 트리를 다시 실행하지 않았다

하지 않은 것: 다음 z-노드, 증분 재계획, 결제·실시간 재고·클라우드·계정, 화면 승인, 출시, 전화, 전용 GPU, `BUILD_ID` 변경, 탐색 순위 변경. 샘플의 한 동작 접근 재계산은 예산 200000이라 브라우저에서 두 번째 탐색이 끝날 때까지 기다리지 않았다. 버튼은 저장과 계산 시작까지 확인했다. 상세는 `docs/evidence/ZARI-z-pareto-comparison.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 독립 읽기 전용 검토 2회가 같은 head에서 끝난 뒤 머지한다. `BUILD_ID`는 유지했다. 다음 z-노드는 이 작업에서 시작하지 않았다.

# 2026-10-09 — ZARI-z-strategy-library 생활습관 기반 전략과 Recipe 라이브러리

정본은 GitHub issue #86, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-z-strategy-library`이다. 관찰한 base SHA는 `de8e4f6f89282f62ad7202d3d72dae8e73771023`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 12:42 KST. 원문: "012·013·014·015·016 전부 채택한다. 게이트는 독립 리뷰 2회로 대체하고, user_merge도 네가 머지해라. 이후 z-노드도 같은 방식으로 끝까지 진행해." 이 전달은 z-strategy-library만 구현한다. Fable NONE과 비작성자 A2는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-z-strategy-library.md`와 `design/DECISIONS.md` Dz-strategy-library. 제품 완성 후보 문서에는 z-strategy-library 노트만 추가했다.
- Rust `strategy_library::evaluate`가 다섯 Recipe를 평가한다. 라이브러리 버전은 `zari-strategy-library-1`이다. 규칙 id는 기존 `propose`를 복사한다. 문장만 같은 최소 구매 별칭은 빠진다. 접근 가정이 다르면 남는다. `strategy_changed`는 false다. 미배정은 물건의 수량을 유지하고, unknown 수량에는 count가 없다. 강제 제약과 시각적 취향은 다른 목록이다.
- 명령 `evaluateStrategyLibrary`는 검색 엔진이 있을 때 `proposeStrategies` 다음, `startSearch` 바로 앞 capability다. `BUILD_ID`는 `zari-domain-7`이다. 생성 계약은 Rust에서 다시 만들었다. 응답은 PlanSnapshot 해시 밖이다.
- 계획 화면의 기존 라디오 아래에 비교가 있다. 라디오는 초안이다. `이 선택 저장`이 기존 입력 확정을 호출하기 전에는 핀이 움직이지 않는다. 같은 저장 입력과 전략은 명령을 한 번만 보내고, 실패를 자동으로 다시 보내지 않는다.
- 기존 124 fixture 기대 바이트는 바꾸지 않았다. `decision.rs`와 탐색 순위도 바꾸지 않았다. 새 검사는 `crates/core/tests/strategy_library.rs`에 있다.

이 머신에서 실행한 검증 (Node v24.19.0, npm 11.17.0, Rust 1.98.1, `CARGO_BUILD_JOBS=4`, Chromium 스위트 4 workers, 미리보기 포트 4175):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked`: exit 0, 166 passed, 1 ignored (strategy_library 6)
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 124건, exit 0. `git diff -- fixtures`는 비어 있다
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0. 직접 의존 `serde_json`, `wasm-bindgen`, `zari-core`, `zari-solver`
- `npm run wasm:build`, `npm run contracts:check`: exit 0, fixture 구조 124. wasm-bindgen 0.2.128
- `npm run typecheck`, `npm run lint`, `npm test` (vitest 24 files / 167), `npm run build`, `node scripts/check-release-manifest.mjs` (`errors` 없음, `buildId` `f47e581374fdae0e`, assets 11), `node scripts/check-design-tokens.mjs --self-test` (대비 39/39, self-test 12): exit 0
- `node scripts/check-product-contract.mjs`: fixture impact 124 unchanged, runtime hits 0
- `npm run test:browser -- --project=chromium`: 92 passed, 4 workers (Playwright 3.7m). 4173·4174가 다른 앱에 잡혀 있어 미리보기는 4175였다. `worker-state` flake는 없었다. 타임아웃을 올리지 않았다. `spatial3d` `context-lost-console: none`
- `strategy-library.spec.ts` Firefox 1 (2.8s), WebKit 1 (2.3s): exit 0
- `npm run test:parity`: 2 passed (26.2s), 124 fixture

하지 않은 것: 다음 z-노드, 파레토 점수, 결제·실시간 재고·클라우드·계정, 화면 승인, 출시, 전화, 전용 GPU, `BUILD_ID` 변경, 탐색 순위 변경. 상세는 `docs/evidence/ZARI-z-strategy-library.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 독립 읽기 전용 검토 2회가 같은 head에서 끝난 뒤 머지한다. `BUILD_ID`는 유지했다. 다음 z-노드는 이 작업에서 시작하지 않았다.

# 2026-10-09 — ZARI-z-offer-bundles 판매 묶음·필수 부품·배송비의 정직한 BOM

정본은 GitHub issue #84, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-z-offer-bundles`이다. 관찰한 base SHA는 `53816da2a4aa3028a6c6c48131966d32ee018e2f`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 12:42 KST. 원문: "012·013·014·015·016 전부 채택한다. 게이트는 독립 리뷰 2회로 대체하고, user_merge도 네가 머지해라. 이후 z-노드도 같은 방식으로 끝까지 진행해." 이 전달은 z-offer-bundles만 구현한다. Fable NONE과 비작성자 A2는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-z-offer-bundles.md`와 `design/DECISIONS.md` Dz-offer-bundles. 제품 완성 후보 문서에는 z-offer-bundles 노트만 추가했다.
- Rust `quote_offer_bundle`이 필요 개수와 주문 묶음을 나눈다. 필요 3·묶음 2는 주문 2와 잔여 1이다. 배송 미확인은 0이 아니다. 확인된 무료만 금액 0과 상태 `free`다. 판매처 배송비는 한 번만 더한다. 세트 포함 부품은 다시 청구하지 않는다. 세금 메모가 없으면 총액은 미확인이다.
- 명령 `quoteOfferBundle`는 `reviewCatalogImport` 다음, `disposeProject` 바로 앞 capability다. `BUILD_ID`는 `zari-domain-7`이다. 생성 계약은 Rust에서 다시 만들었다. 응답은 PlanSnapshot 해시 밖이다. 미리보기는 revision을 발행하지 않는다.
- 품절 교체 적용은 기존 `selectOffer`다. 도면 스탬프, BOM, 가이드가 그 새 스냅샷 하나를 쓴다.
- 계획 화면에 판매처 비교가 있다. 프로젝트 Worker 하나다. 같은 스냅샷 id는 한 번만 견적하고, 실패를 자동으로 다시 보내지 않는다. 미확인 금액은 `미확인`이고 `₩0`이나 `무료`로 그리지 않는다.
- 기존 124 fixture 기대 바이트는 바꾸지 않았다. 발행 BOM의 `CostSummary`도 바꾸지 않았다. 새 검사는 `crates/core/tests/offer_bundles.rs`에 있다.

이 머신에서 실행한 검증 (Node v24.19.0, npm 11.17.0, Rust 1.98.1, `CARGO_BUILD_JOBS=4`, Chromium 스위트 4 workers):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked`: exit 0, 160 passed, 1 ignored (offer_bundles 8)
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 124건, exit 0. `git diff -- fixtures`는 비어 있다
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0. 직접 의존 `serde_json`, `wasm-bindgen`, `zari-core`, `zari-solver`
- `npm run wasm:build`, `npm run contracts:check`: exit 0, fixture 구조 124. wasm-bindgen 0.2.128
- `npm run typecheck`, `npm run lint`, `npm test` (vitest 23 files / 164), `npm run build`, `node scripts/check-release-manifest.mjs` (`errors` 없음, `buildId` `c860105624f2120f`, assets 11), `node scripts/check-design-tokens.mjs --self-test` (대비 39/39, self-test 12): exit 0
- `node scripts/check-product-contract.mjs`: fixture impact 124 unchanged, runtime hits 0
- `npm run test:browser -- --project=chromium`: 91 passed, 4 workers (Playwright 4.2m). `worker-state` flake는 없었다. 타임아웃을 올리지 않았다. `spatial3d` `context-lost-console: none`
- `offer-bundles.spec.ts` Firefox 1, WebKit 1: exit 0. `npx vite build --mode test` 산출물에서 실행했다
- `npm run test:parity`: native↔Chromium 124 fixture, parity 2 passed (31.4s)

하지 않은 것: 다음 z-노드, 결제·실시간 재고·클라우드·계정, 화면 승인, 출시, 전화, 전용 GPU, `Offer`에 세금 칸 추가, `CostSummary`의 줄별 배송 합계 변경, exportVersion 1 변경. 상세는 `docs/evidence/ZARI-z-offer-bundles.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 독립 읽기 전용 검토 2회가 같은 head에서 끝난 뒤 머지한다. `BUILD_ID`는 유지했다. 다음 z-노드는 이 작업에서 시작하지 않았다.

# 2026-10-08 — ZARI-SPATIAL-audit-01-fix 전체 작업 감사 01의 7건

정본은 GitHub issue #82, 브랜치 `astra/zari-spatial-audit-01-fix`이다. 관찰한 base SHA는 `2252e929bd18677de2a93c11c350bf415ebb77db`이다. 계획 커밋 `0847d1b065627938acfad3a941de79e357570e43`은 그 조상이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

감사 파일의 F1, F4, F5, F6, F7, F9, F10을 현재 main에서 다시 확인했고, 일곱 모두 아직 있었다. F2, F3, F8, F11, F12, F13은 범위 밖이다.

구현:

- F1. 프로젝트 목록의 빈 행이 클릭 도중에 그려지면 React Aria가 프레스를 취소하고 `worker-state`가 생기지 않는다. `create-project`는 그 목록 갱신과 같은 렌더까지 비활성이다. 타임아웃, 재시도, `--workers=1`은 넣지 않았다.
- F4. 분모 016은 `MERGED`다. delivery `71ecffc1ba35e636c237ac94ce5bb265e41fe729`, pull request 74, merge `1bd3fde5bd9a625d02735d4de8609e97736db49d`. `reviewPointer`는 null이거나 pull request 댓글 URL만 허용한다. `DONE`은 금지다. #74와 #76의 사후 기록은 아래 해당 절에 붙였다.
- F5. README, DESIGN, SCREENS, COMPONENTS, REVIEW_CHECKLIST를 SP-001–016과 그 뒤 상품 계약의 현재 구현에 맞췄다. S04–S08과 다섯 컴포넌트는 초안이다. 승인 baseline은 0이다.
- F6. `project.css`의 정의되지 않은 속성과 세션 상태 hex를 기존 `--zari-*` 토큰으로 바꿨다. 새 색은 없다. 컴포넌트 CSS가 토큰에 없는 custom property를 쓰면 검사가 실패한다. 기록은 `design/DECISIONS.md` D-audit-01.
- F7. 미배치 표시는 `{known, unknownRows}`다. 수량 미확인만 있으면 `미확인`이고, 0으로 세지 않는다. 구매 없음은 Rust `costSummary`의 `no_purchases`와 구매 BOM 행으로만 판정한다.
- F9. 프로토콜 표의 행은 `evaluateLayoutEdit`다. `validateCandidate`와 `candidateValidated`를 적었다. PERSISTENCE는 dbVersion 2와 현재 3을 적는다. DOMAIN_MODEL의 자격 문장은 SP-013이 대체했다.
- F10. 상세, 다음 사실, 채택 가이드, 복구, 중단, 빈 실카탈로그를 1440, 390, forced-colors에서 axe로 본다. 막힌 확인란은 이유를 `aria-describedby`로 잇는다. 읽기 전용 완료는 글자다. 다음 사실은 `ul`/`li`다. 계산 상태는 `role="status"`다.

이 머신에서 실행한 검증 (Node v24.19.0, npm 11.17.0, Rust 1.98.1, `CARGO_BUILD_JOBS=4`, Playwright 기본 4 workers, `nproc` 8):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked`: exit 0, 152 passed, 1 ignored
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 124건, exit 0. `git diff -- fixtures`는 비어 있다
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0. 직접 의존 `serde_json`, `wasm-bindgen`, `zari-core`, `zari-solver`
- `npm run wasm:build`, `npm run contracts:check`: exit 0, 계약 diff 없음, fixture 구조 124. wasm-bindgen 0.2.128
- `npm run typecheck`, `npm run lint`, `npm test` (vitest 22 files / 160), `npm run build`, `node scripts/check-release-manifest.mjs` (`errors` 없음, `buildId` `f5945a3fb3dde536`, assets 11), `node scripts/check-design-tokens.mjs --self-test` (12 self-tests, 대비 39/39): exit 0
- `node scripts/check-qualification.mjs`: merged 16, in-progress 0, runtime hits 0. `node scripts/check-product-contract.mjs`: fixture impact 124 unchanged, runtime hits 0
- `npm run test:browser -- --project=chromium`: 최종 90 passed (4.0m). 그 전 한 실행은 새 a11y 검사가 저장 직후 `next-facts`를 ready로 기다려 1 failed / 89 passed였다. 다시 확인을 누른 뒤 전체를 다시 실행했다. 타임아웃을 올리지 않았고 `--workers=1`을 쓰지 않았다. `worker-state` flake는 두 실행 모두 없었다. `spatial3d` `context-lost-console: none`
- `npm run test:parity`: native↔Chromium 124 fixture, parity 2 passed (26.8s)

하지 않은 것: F2·F3·F8·F11·F12·F13, 프로그램 노드, `.aiops/**`, `docs/aiops/**`, 워크플로 변경, 전화, 전용 GPU, Firefox·WebKit 재실행, 화면 승인. 상세는 `docs/evidence/ZARI-SPATIAL-audit-01-fix.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. `contract_change=NO`.

# 2026-10-08 — ZARI-z-catalog-provenance 실상품 출처·옵션·치수 검증 작업대

정본은 GitHub issue #80, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-z-catalog-provenance`이다. 관찰한 base SHA는 `8e065203a0c078451667d6f120b99ded4db61ea7`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 12:42 KST. 원문: "012·013·014·015·016 전부 채택한다. 게이트는 독립 리뷰 2회로 대체하고, user_merge도 네가 머지해라. 이후 z-노드도 같은 방식으로 끝까지 진행해." 이 전달은 z-catalog-provenance만 구현한다. Fable NONE과 비작성자 A2는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-z-catalog-provenance.md`와 `design/DECISIONS.md` Dz-catalog-provenance. 제품 완성 후보 문서에는 z-catalog-provenance 노트만 추가했다.
- Rust `review_catalog_import`가 브랜드·모델·옵션·판매처와 외경·내경·돌출·하중 출처를 나누고, 행별 진단·중복·격리를 판정한다. 다른 옵션 ID의 다른 크기는 두 변형으로 남고, 같은 옵션 ID의 다른 크기는 합치지 않고 격리한다. 빈 내경은 unknown이다. 한 행이라도 격리되면 snapshot은 null이라 기존 카탈로그를 고치지 않는다. `verified` 범위는 기록이되 `Confirmed`가 되지 않는다. 사진 바이트는 거절한다.
- 명령 `reviewCatalogImport`는 `applyInventoryLedger` 다음, `disposeProject` 바로 앞 capability다. `BUILD_ID`는 `zari-domain-7`이다. 생성 계약은 Rust에서 다시 만들었다. 저장 `sourceKind`는 `synthetic`과 `imported`다. 샘플 묶음 `synthetic` / `verified` / `unverified`는 검토 응답에만 있다.
- `#/catalog`에 검토 패널이 있다. 직접 입력·CSV·JSON과 샘플 세 묶음을 같은 라이브러리 Worker로 검토한다. 저장은 Rust가 snapshot을 돌려준 뒤의 기존 `putCatalog`다. 새 Dexie store는 없다. exportVersion 1은 그대로다.
- 기존 124 fixture 기대 바이트는 바꾸지 않았다. 새 검사는 `crates/core/tests/catalog_provenance.rs`에 있다.

이 머신에서 실행한 검증 (Node v24.19.0, npm 11.17.0, Rust 1.98.1, `CARGO_BUILD_JOBS=4`, 브라우저 `--workers=1`):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked -- --test-threads=8`: exit 0, 152 passed, 1 ignored (catalog_provenance 7)
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 124건, exit 0. `git diff -- fixtures`는 비어 있다
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0. 직접 의존 `serde_json`, `wasm-bindgen`, `zari-core`, `zari-solver`
- `npm run wasm:build`, `npm run contracts:check`: exit 0, 계약 diff 없음, fixture 구조 124. wasm-bindgen 0.2.128
- `npm run typecheck`, `npm run lint`, `npm test` (vitest 22 files / 154), `npm run build`, `node scripts/check-release-manifest.mjs` (`errors` 없음, `buildId` `713eb834c1c369f9`, assets 11), `node scripts/check-design-tokens.mjs --self-test` (대비 39/39, self-test 10): exit 0
- `node scripts/check-product-contract.mjs`: fixture impact 124 unchanged, runtime hits 0
- `npm run test:browser -- --project=chromium --workers=1`: 88 passed (Playwright 12.3m). `worker-state` flake는 없었다. 타임아웃을 올리지 않았다. `spatial3d` `context-lost-console: none`
- `catalog-provenance.spec.ts` Firefox 2, WebKit 2: exit 0 (11.7s). 직전 Chromium 스위트의 `vite build --mode test` 산출물을 사용했다
- `npm run test:parity`: native↔Chromium 124 fixture, parity 2 passed (26.1s)

하지 않은 것: 다음 z-노드, 결제·클라우드·계정·사진 동의, 화면 승인, 출시, 전화, 전용 GPU, `CatalogSourceKind`에 verified를 추가, exportVersion 1 변경. 상세는 `docs/evidence/ZARI-z-catalog-provenance.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 독립 읽기 전용 검토 2회가 같은 head에서 끝난 뒤 머지한다. `BUILD_ID`는 유지했다. 다음 z-노드는 이 작업에서 시작하지 않았다.

# 2026-10-08 — ZARI-z-inventory-lifecycle 보유 물건·용기·수량의 생활 이력

정본은 GitHub issue #77, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-z-inventory-lifecycle`이다. 관찰한 base SHA는 `c4dce99c2d61d0b5d33ded4ca61c1120ea7a89a3`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 12:42 KST. 원문: "012·013·014·015·016 전부 채택한다. 게이트는 독립 리뷰 2회로 대체하고, user_merge도 네가 머지해라. 이후 z-노드도 같은 방식으로 끝까지 진행해." 이 전달은 z-inventory-lifecycle만 구현한다. Fable NONE과 비작성자 A2는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-z-inventory-lifecycle.md`와 `design/DECISIONS.md` Dz-inventory-lifecycle. 제품 완성 후보 문서에는 z-inventory-lifecycle 노트만 추가했다.
- Rust `apply_inventory`가 물건(개별/묶음), 용기(빈 용기/사용 중), 수량 미상과 0, 구매·반품·이동·수량 수정을 판정한다. 같은 단위 번호의 중복 소비는 실패다. 과거 계획 다이제스트는 원장을 바꾸지 않는다.
- 명령 `applyInventoryLedger`는 `disposeProject` 바로 앞 capability다. `BUILD_ID`는 `zari-domain-7`이다. 생성 계약은 Rust에서 다시 만들었다.
- 프로젝트 화면에 보유 이력 패널이 있다. 수량은 텍스트다. 저장은 Rust가 `changed: true`라고 한 뒤의 CAS다. Dexie dbVersion은 3이고, v2에서 올라올 때 스냅샷 바이트는 그대로다. exportVersion 1에는 원장이 없다.
- 기존 124 fixture 기대 바이트는 바꾸지 않았다. 새 fixture는 `crates/core/tests/fixtures/inventory/`에 있다.

이 머신에서 실행한 검증 (Node v24.19.0, npm 11.17.0, Rust 1.98.1, `CARGO_BUILD_JOBS=4`, 브라우저 `--workers=1`):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked -- --test-threads=8`: exit 0, 145 passed, 1 ignored (inventory_lifecycle 7)
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 124건, exit 0. `git diff -- fixtures`는 비어 있다
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0. 직접 의존 `serde_json`, `wasm-bindgen`, `zari-core`, `zari-solver`
- `npm run wasm:build`, `npm run contracts:check`: exit 0, 계약 diff 없음, fixture 구조 124. wasm-bindgen 0.2.128
- `npm run typecheck`, `npm run lint`, `npm test` (vitest 21 files / 151), `npm run build`, `node scripts/check-release-manifest.mjs` (`errors` 없음, `buildId` `f4b5a1930de4372d`), `node scripts/check-design-tokens.mjs --self-test` (대비 39/39): exit 0
- `node scripts/check-product-contract.mjs`: fixture impact 124 unchanged, runtime hits 0
- `npm run test:browser -- --project=chromium --workers=1`: 최종 86 passed (12.0m). 그 전 한 실행은 3 failed / 83 passed였다. 원장 패널이 두 번째 Worker를 만들어 기존 충돌 테스트가 마지막 Worker를 끊었다. 패널을 프로젝트 Worker의 system identity로 옮긴 뒤 전체를 다시 실행했다. 타임아웃을 올리지 않았다. `worker-state` flake는 없었다. `spatial3d` `context-lost-console: none`
- `inventory.spec.ts` Firefox 2, WebKit 2: exit 0 (12.5s)
- `npm run test:parity`: native↔Chromium 124 fixture, parity 2 passed (25.7s)

하지 않은 것: 이후 z-노드, 결제·클라우드·계정, 화면 승인, 출시, 전화, 전용 GPU, exportVersion 1에 원장 포함. 상세는 `docs/evidence/ZARI-z-inventory-lifecycle.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 독립 읽기 전용 검토 2회가 같은 head에서 끝난 뒤 머지한다. `BUILD_ID`는 유지했다. z-catalog-provenance는 이 작업에서 시작하지 않았다.

# 2026-10-08 — ZARI-z-product-contract 정리→구매→실행→재정리의 확장 계약

정본은 GitHub issue #75, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-z-product-contract`이다. 관찰한 base SHA는 `1bd3fde5bd9a625d02735d4de8609e97736db49d`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 12:42 KST. 원문: "012·013·014·015·016 전부 채택한다. 게이트는 독립 리뷰 2회로 대체하고, user_merge도 네가 머지해라. 이후 z-노드도 같은 방식으로 끝까지 진행해." 이 전달은 z-product-contract만 구현한다. Fable ARCHITECTURE와 비작성자 A3는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-z-product-contract.md`와 `design/DECISIONS.md` Dz-product-contract. 제품 완성 후보 문서에는 z-product-contract 노트만 추가했다.
- 001–016의 ID, 제목, 증거 경로, 분모 16은 유지한다. 확장 단계가 그 16개의 새 라벨이 아니다.
- 보유품은 `OwnedContainer`, 실상품은 `CatalogSnapshot`(`synthetic`/`imported`), 전략 비교는 `Strategy`와 순위 있는 `PlanSnapshot`, 내보내기는 exportVersion 1, 재정리는 `evaluate_candidate`의 새 스냅샷이다. 사건 이력, verified 출처, Pareto, zip 묶음, 고정 배치 재계획은 이후 노드다.
- 사용자 결정(계정, 결제, 클라우드, 사진 동의, 화면 수용, 출시, 실시간 재고, 안전 인증, 전화, 전용 GPU)은 열려 있다. 내부 선택(정본 재사용, 버전 유지, 빈칸의 소유)은 이 기록에서 채택한다.
- 추적 fixture `fixtures/domain/search-scope-complete.json`은 한 스냅샷에 입력 digest, BOM, 가이드, 도면 스탬프를 둔다. 수량 unknown과 묶음 null, 역사 가이드 간선, PC 오라클 `zari-domain-6`은 그대로다.
- `BUILD_ID` `zari-domain-7`, `ruleVersion` `zari-domain-v2`, schema 1, canonical 1, protocol 1, DB version 2, exportVersion 1, Command, capability는 그대로다. 생성 계약과 fixture 바이트는 바꾸지 않았다. 새 화면과 새 색 토큰은 없다. `apps/web/src`와 Rust 생산 코드는 바꾸지 않았다.

이 머신에서 실행한 검증 (Node v24.19.0, npm 11.17.0, Rust 1.98.1, `CARGO_BUILD_JOBS=4`, 브라우저 `--workers=1`):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked -- --test-threads=8`: exit 0, 138 passed, 1 ignored (core lib 37, product expansion contract 4)
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 124건, exit 0. `git diff -- fixtures`는 비어 있다
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0. 직접 의존 `serde_json`, `wasm-bindgen`, `zari-core`, `zari-solver`
- `npm run wasm:build`, `npm run contracts:check`: exit 0, 계약 diff 없음, fixture 구조 124. wasm-bindgen 0.2.128
- `npm run typecheck`, `npm run lint`, `npm test` (vitest 20 files / 147), `npm run build`, `node scripts/check-release-manifest.mjs` (`errors` 없음, `buildId` `4f78ff9f83b36d6b`), `node scripts/check-design-tokens.mjs --self-test` (대비 39/39): exit 0
- `node scripts/check-qualification.mjs`: 분모 16=7+4+5, merged 15, in-progress 1, runtime hits 0. `node scripts/check-product-contract.mjs`: 16 ids unchanged, fixture impact 124 unchanged, runtime hits 0
- `npm run test:browser -- --project=chromium --workers=1`: 84 passed (11.4m). `worker-state` flake는 없었다. `spatial3d` `context-lost-console: none`
- `npm run test:parity`: native↔Chromium 124 fixture, parity 2 passed (23.8s)
- 새 브라우저 spec이 없어 Firefox와 WebKit은 다시 실행하지 않았다. 전화와 전용 GPU는 확인하지 않았다

하지 않은 것: 이후 z-노드의 생산 구현, 스키마 마이그레이션, 새 명령, 화면, 결제·클라우드·계정, 화면 승인, 출시, 전화, 전용 GPU. 상세는 `docs/evidence/ZARI-z-product-contract.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 독립 읽기 전용 검토 2회가 같은 head에서 끝난 뒤 머지한다. `contract_change=NO`. z-inventory-lifecycle은 이 작업에서 시작하지 않았다.

사후 기록 (audit-01-fix): pull request #76은 `c4dce99c2d61d0b5d33ded4ca61c1120ea7a89a3`에 병합되었다.

# 2026-10-08 — ZARI-SPATIAL-016 전체 16단계 제품 qualification·새 화면·완료 인계

정본은 GitHub issue #73, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-spatial-016`이다. 관찰한 base SHA는 `37d2831bbcf696e01d72fb66398b68a4bad14c46`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 12:42 KST. 원문: "012·013·014·015·016 전부 채택한다. 게이트는 독립 리뷰 2회로 대체하고, user_merge도 네가 머지해라. 이후 z-노드도 같은 방식으로 끝까지 진행해." 이 전달은 SP-016만 구현한다. Fable MILESTONE과 비작성자 A2는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-016-qualification.md`와 `design/DECISIONS.md` D016. 제품 완성 후보 문서에는 SP-016 노트만 추가했다.
- 분모 16=7+4+5는 `docs/qualification/denominator.json` 인계 문서다. 런타임 API가 아니다. 001–015는 `MERGED`이고 `DONE`이 아니다. 016은 `IN_PROGRESS`다. 자격은 `PARTIAL`, 수용은 `PENDING`, 출시는 `NOT_AUTHORIZED`다. 검토·감사 포인터는 null이다.
- 새 경로는 없다. 샘플을 세 번 커밋해 직접 배치, 보유 수납함 재사용, 보유 수납함과 구매를 함께 쓰는 계획을 Rust가 내게 한다. 이어서 수정, 오래된 채택 거절, 저장, 다시 열기, 한도 초과, 계산 중단을 본다.
- Chromium draft 21장은 `design/baselines/draft/zari016/`다. 승인 수는 0이다. SP-007·011 승인을 잇지 않는다. 미확인으로 막힌 안내, 이전 규칙, 저장 충돌, 오래된 입력, 중단, 키보드, IME, 200%, forced colors를 포함한다.
- `BUILD_ID` `zari-domain-7`, `ruleVersion` `zari-domain-v2`, schema 1, canonical 1, DB version 2, Command, capability는 그대로다. 생성 계약과 fixture 바이트는 바꾸지 않았다. 새 색 토큰은 없다. `apps/web/src`와 Rust는 바꾸지 않았다.

이 머신에서 실행한 검증 (Node v24.19.0, npm 11.17.0, Rust 1.98.1, `CARGO_BUILD_JOBS=4`, 브라우저 `--workers=1`):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked`: exit 0, 134 passed, 1 ignored
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 124건, exit 0. `git diff -- fixtures`는 비어 있다
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0. 직접 의존 `serde_json`, `wasm-bindgen`, `zari-core`, `zari-solver`
- `npm run wasm:build`, `npm run contracts:check`: exit 0, 계약 diff 없음, fixture 구조 124. wasm-bindgen 0.2.128
- `npm run typecheck`, `npm run lint`, `npm test` (vitest 19 files / 145), `npm run build`, `node scripts/check-release-manifest.mjs` (`errors` 없음, `buildId` `4f78ff9f83b36d6b`), `node scripts/check-design-tokens.mjs --self-test` (대비 39/39): exit 0
- `node scripts/check-baseline-manifest.mjs`: approved 0, drafts 99, zari016 21. `node scripts/check-qualification.mjs`: 분모 16=7+4+5, merged 15, in-progress 1, runtime hits 0
- `npm run test:browser -- --project=chromium --workers=1`: 84 passed (11.1m). Firefox와 WebKit에서 `product-completion.spec.ts` 각 1 passed. `worker-state` flake는 없었다
- `npm run test:parity`: native↔Chromium 124 fixture, parity 2 passed (22.8s)
- `npm run bench:browser -- --project=chromium --workers=1`: 15 passed (5.9m). cold 20 / warm 50. `messagingResidual` p95 33.40ms는 기록된 10ms 목표보다 컸고, 임계값은 바꾸지 않았다. 전화와 전용 GPU는 확인하지 않았다

하지 않은 것: 스키마 마이그레이션, 런타임 qualification API, 화면 승인, 출시 허가, 전화, 전용 GPU, 독립 검토 2회. 상세는 `docs/evidence/ZARI-SPATIAL-016.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 독립 읽기 전용 검토 2회가 같은 head에서 끝난 뒤 머지한다. `contract_change=NO`. 캡처 수용과 출시는 그 뒤의 별도 결정이다.

사후 기록 (audit-01-fix): pull request #74는 `1bd3fde5bd9a625d02735d4de8609e97736db49d`에 병합되었다. delivery 커밋은 `71ecffc1ba35e636c237ac94ce5bb265e41fe729`다. 분모의 016은 `MERGED`다. `DONE`은 아니다.

# 2026-10-07 — ZARI-SPATIAL-015 실측·offer·보유품·역사 계획·저장 복구 lifecycle

정본은 GitHub issue #71, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-spatial-015`이다. 관찰한 base SHA는 `d2de86d5c0ebf1df6e3db382049142c30df76a59`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 12:42 KST. 원문: "012·013·014·015·016 전부 채택한다. 게이트는 독립 리뷰 2회로 대체하고, user_merge도 네가 머지해라. 이후 z-노드도 같은 방식으로 끝까지 진행해." 이 전달은 SP-015만 구현한다. Fable MILESTONE과 비작성자 A2는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-015-lifecycle.md`와 `design/DECISIONS.md` D015. 제품 완성 후보 문서에는 SP-015 노트만 추가했다.
- 진단이 있는 초안은 원본만 저장하고 기존 정규 다이제스트를 바꾸지 않는다. 진행 쓰기는 더 새로운 초안 세대와 거짓인 동기 fence를 거절한다. Worker 대기는 트랜잭션 밖이다. 새 채택 바인딩의 진행 이월은 0이다.
- 같은 카탈로그 다이제스트의 다른 본문은 거절한다. 상품 없는 카탈로그는 기존 `imported`와 origin `empty-real`이다. 계획의 판매 항목 목록은 그 스냅샷의 `referencedCatalog`다. 보유 라이브러리는 명시 버튼으로만 프로젝트 사본에 적용된다.
- 복제는 Rust `verifyRecord` 뒤에 한 트랜잭션으로 넣고, 진행과 사진을 복사하지 않으며 빠진 사진 수를 말한다. 한도 초과는 이전 done 행을 남기고 보내기를 보여 준다. `zari-domain-v1` 규칙은 읽을 수 있고 완료할 수 없으며 바이트를 고치지 않는다. 취소 시간 초과·정지·Worker 실패 뒤의 계산은 새 활성화가 있어야 한다.
- `BUILD_ID` `zari-domain-7`, `ruleVersion` `zari-domain-v2`, schema 1, canonical 1, DB version 2, Command, capability는 그대로다. 생성 계약과 fixture 바이트는 바꾸지 않았다. 손 계산 오라클은 다시 쓰지 않았다. 새 색 토큰은 없다.

이 머신에서 실행한 검증 (Node v24.19.0, npm 11.17.0, `CARGO_BUILD_JOBS=4`, 브라우저 `--workers=1`):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked -- --test-threads=8`: exit 0, 134 passed, 1 ignored (core lib 37, search 17)
- fixture_runner `fixtures/bootstrap` 28건. `fixtures`는 그 체인과 `npm run test:parity`에서 exit 0이고 parity가 124건을 보고했다. `git diff -- fixtures`는 비어 있다
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0. 직접 의존 `serde_json`, `wasm-bindgen`, `zari-core`, `zari-solver`
- `npm run wasm:build`, `npm run contracts:check`: exit 0, 계약 diff 없음, fixture 구조 124. wasm-bindgen 0.2.128
- `npm run typecheck`, `npm run lint`, `npm test` (vitest 18 files / 144), `npm run build`, `node scripts/check-release-manifest.mjs` (`errors` 없음, `buildId` `4f78ff9f83b36d6b`), `node scripts/check-design-tokens.mjs --self-test` (대비 39/39): exit 0
- `npm run test:browser -- --project=chromium --workers=1`: 최종 83 passed (10.4m). 그 전 lifecycle spec 한 실행은 로케이터 3건이 실패했다. 기대를 고친 뒤 Firefox 4, WebKit 4, 이어서 Chromium 전체 83이 통과했다. 타임아웃을 올리지 않았다. `worker-state` flake는 없었다
- `npm run test:parity`: native↔Chromium 124 fixture, parity 2 passed (25.5s)
- 전화와 전용 GPU는 확인하지 않았다

하지 않은 것: SP-016, 스키마 마이그레이션, 전역 재고 예약, 결제·제공자, 실시간 카탈로그, 화면 승인, 전화, 전용 GPU. 상세는 `docs/evidence/ZARI-SPATIAL-015.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 독립 읽기 전용 검토 2회가 같은 head에서 끝난 뒤 머지한다. `contract_change=NO`. SP-016은 이 작업에서 시작하지 않았다.

# 2026-10-07 — ZARI-SPATIAL-014 취소 가능한 독립 평가·원자적 snapshot publication

정본은 GitHub issue #69, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-spatial-014`이다. 관찰한 base SHA는 `c8f4c24914910afebf639e28dae896d3a2a19573`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 12:42 KST. 원문: "012·013·014·015·016 전부 채택한다. 게이트는 독립 리뷰 2회로 대체하고, user_merge도 네가 머지해라. 이후 z-노드도 같은 방식으로 끝까지 진행해." 이 전달은 SP-014만 구현한다. Fable ARCHITECTURE와 비작성자 A3는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-014-evaluation-continuation.md`와 `design/DECISIONS.md` D014. 제품 완성 후보 문서에는 SP-014 노트만 추가했다.
- profile `default` version 1은 lump `RunEval`과 `zari-solver-v1`을 유지한다. version 2만 구조·검사·수량·BOM·행동·해시·재검증 양자로 나누고 `zari-solver-v2`를 찍는다. 발행은 재검증 뒤다. 취소·예산·중단은 서로 다르고 `scopeComplete`가 아니다.
- 새 프로젝트 양식은 version 2다. `maxWorkUnits`는 `200000` 그대로다. `BUILD_ID` `zari-domain-7`, `ruleVersion` `zari-domain-v2`, schema 1, canonical 1, capability, `ActionStep` 필드는 그대로다. DB 마이그레이션은 없다. 생성 계약은 바꾸지 않았고 `contracts:check`가 Rust와 일치했다. 기존 fixture 바이트는 그대로다.
- 화면의 중단 문구는 기존 `session-note`다. 새 색 토큰은 없다.
- 손 계산 오라클 `docs/oracles/product-completion/`은 다시 쓰지 않았다. `evaluation-accounting.json`의 `futureProfileRegistered: false`는 그 파일의 역사 문장이다.

이 머신에서 실행한 검증 (Node v24.19.0, npm 11.17.0, `CARGO_BUILD_JOBS=4`, 브라우저 `--workers=1`):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked -- --test-threads=8`: exit 0, 134 passed, 1 ignored (core lib 37, search 17)
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 124건. `git diff -- fixtures`는 비어 있다
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0. 직접 의존 `serde_json`, `wasm-bindgen`, `zari-core`, `zari-solver`
- `npm run wasm:build`, `npm run contracts:check`: exit 0, 계약 diff 없음, fixture 구조 124. wasm-bindgen 0.2.128
- `npm run typecheck`, `npm run lint`, `npm test` (vitest 18 files / 140), `npm run build`, `node scripts/check-release-manifest.mjs` (`errors` 없음, `buildId` `fadcd8de430b6f1c`), `node scripts/check-design-tokens.mjs --self-test` (대비 39/39): exit 0
- `npm run test:browser -- --project=chromium --workers=1`: 최종 79 passed (9.1m). 그 전 두 실행은 각각 1 failed / 78 passed였다. 256 allowance 단계가 기존 250 ms 취소 한도를 넘으면 `interrupted`가 되고, 복구 중 재계산은 컨텍스트가 다시 설치된 뒤에야 시작한다. 기대를 그 관찰에 맞춘 뒤 전체를 다시 실행했다. 타임아웃을 올리지 않았다. `worker-state` flake는 없었다
- `npm run test:parity`: native↔Chromium 124 fixture, parity 2 passed (24.4s). 이 fixture는 profile version 1이다
- 바뀐 `eval-continuation.spec.ts`·`a11y.spec.ts`·`plan.spec.ts`: Firefox 6 passed, WebKit 6 passed
- `npm run bench:browser -- --project=chromium --workers=1`: 15 passed (6.2m). cold 20 / warm 50. bench fixture는 profile version 1이다. searchStep p95 0.60 ms는 목표 8 ms met, cancelAck p95 0.30 ms는 목표 100 ms met. 모바일 16/200 ms와 validation-finalize 30/100 ms는 unmeasured. 전화와 전용 GPU는 UNVERIFIED

하지 않은 것: SP-015 저장 수명, SP-016, 스키마 마이그레이션, 새 최적화기, 결제·제공자, 화면 승인, 전화, 전용 GPU. version 2 검색을 bench fixture에 넣지 않았다. 상세는 `docs/evidence/ZARI-SPATIAL-014.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 독립 읽기 전용 검토 2회가 같은 head에서 끝난 뒤 머지한다. `contract_change=YES`라 자동 머지하지 않는다. SP-015는 이 작업에서 시작하지 않았다.

# 2026-10-07 — ZARI-SPATIAL-013 실행 가이드 DAG와 unknown 조건·진행 guard

정본은 GitHub issue #67, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-spatial-013`이다. 관찰한 base SHA는 `b18a61238dae2aa7563d3f47b43791b262250326`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 12:42 KST. 원문: "012·013·014·015·016 전부 채택한다. 게이트는 독립 리뷰 2회로 대체하고, user_merge도 네가 머지해라. 이후 z-노드도 같은 방식으로 끝까지 진행해." 이 전달은 SP-013만 구현한다. Fable ARCHITECTURE와 비작성자 A3는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-013-execution-guide.md`와 `design/DECISIONS.md` D013. 제품 완성 후보 문서에는 SP-013 노트만 추가했다.
- `assemble_action_guide`가 채택한 순서를 만든다. 칸 비우기·구매 의사·도착·조건 확인·미배치는 사용자 표시다. 새 단위만 acquire와 arrival을 가진다. 내용물 옮기기는 설치의 선행이 아니고, 적재된 용기의 설치가 transfer를 기다린다. `reasonIds`는 그 단계를 막는 구조화 검사만 담는다. `done`은 Fact·검사·provenance를 바꾸지 않는다.
- `queryActionEligibility`를 읽기 명령으로 열었다. `BUILD_ID`는 `zari-domain-7`, `ruleVersion`은 `zari-domain-v2`다. `solverVersion` `zari-solver-v1`, schema 1, canonical 1, `ActionStep` 필드 모양은 그대로다. DB 마이그레이션은 없다.
- 진행 CAS는 트랜잭션 안에서 rule·catalog·build·search profile·revision·progress identity를 다시 본다. Worker 대기는 트랜잭션 밖이다. `zari-domain-v1` 스냅샷의 완료는 `historical_rule`로 거절하고 기존 done 행은 남긴다. 진행을 자동으로 옮기지 않는다.
- 화면은 Rust `executable`과 스냅샷 검사 문구를 보여 준다. 새 색 토큰은 없다.
- 손 계산 오라클 `docs/oracles/product-completion/`은 생산자가 다시 쓰지 않았다. 인덱스 `currentBuildId`는 `zari-domain-6`으로 남아 있다.

이 머신에서 실행한 검증 (Node v24.19.0, npm 11.17.0, `CARGO_BUILD_JOBS=4`, 브라우저 `--workers=1`):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked`: exit 0, 123 passed, 1 ignored
- fixture_runner `fixtures/bootstrap` 28건. `fixtures` 124건은 `npm run test:parity`가 네이티브로 먼저 실행했고 exit 0
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0
- `npm run contracts:check`: exit 0, Rust와 일치, fixture 구조 124. `npm run wasm:build`는 `npm run build`와 브라우저 빌드에 포함, wasm-bindgen 0.2.128
- `npm run typecheck`, `npm run lint`, `npm test` (vitest 18 files / 138), `npm run build`, `node scripts/check-release-manifest.mjs` (`errors` 없음, `buildId` `bcc4ea73bcb58e8f`), `node scripts/check-design-tokens.mjs --self-test` (대비 39/39): exit 0
- `npm run test:browser -- --project=chromium --workers=1`: 최종 78 passed (2.4m). 그 전 한 실행은 5 failed / 73 passed였다. 순위 동점의 마지막 키가 스냅샷 id라 앞쪽 수납함이 1번 후보가 되었고, 깊이 −15 mm가 공간 밖으로 거부되었다. 테스트가 뒤쪽 수납함(y ≥ 15, 배치 1개)을 고른 뒤 전체를 다시 실행했다. `worker-state` flake는 Chromium에서 없었다. 타임아웃을 올리지 않았다
- `npm run test:parity`: native↔Chromium 124 fixture, parity 2 passed (24.2s)
- 바뀐 `drag.spec.ts`·`progress.spec.ts`·`quality.spec.ts`: Firefox 12 passed. WebKit 11 passed, 1 failed. 실패는 프로젝트 목록에 머문 `worker-state` 부재이고, 계획 화면 이전이다. 재실행하지 않았다
- 전화와 전용 GPU는 확인하지 않았다

하지 않은 것: SP-014 `RunEval` 분할, SP-015의 PC-08을 넘는 저장 수명, 스키마 마이그레이션, 결제·제공자, 화면 승인, 전화, 전용 GPU. 상세는 `docs/evidence/ZARI-SPATIAL-013.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 독립 읽기 전용 검토 2회가 같은 head에서 끝난 뒤 머지한다. `contract_change=YES`라 자동 머지하지 않는다. SP-014는 이 작업에서 시작하지 않았다.

# 2026-10-07 — ZARI-SPATIAL-012 행동·조건·버전·평가 계약

정본은 GitHub issue #65, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-spatial-012`이다. 관찰한 base SHA는 `1ef692c618c88e5dc8f966f2afd7699ccf28593a`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 12:42 KST. 원문: "012·013·014·015·016 전부 채택한다. 게이트는 독립 리뷰 2회로 대체하고, user_merge도 네가 머지해라. 이후 z-노드도 같은 방식으로 끝까지 진행해." 이 전달은 SP-012만 구현한다. Fable ARCHITECTURE와 비작성자 A3는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-012-action-evaluation.md`와 `design/DECISIONS.md` D012. 제품 완성 후보 문서에는 SP-012 노트만 추가했다.
- DOMAIN_MODEL, SOLVER, WASM_PROTOCOL, PERSISTENCE, FRONTEND, TEST_STRATEGY에 계약 절을 더했다. 생산 Rust, `BUILD_ID` `zari-domain-6`, capability, 생성 계약, persisted `schemaVersion` 1, 기존 fixture 124건은 바꾸지 않았다.
- 손 계산 오라클 PC-01–11은 `docs/oracles/product-completion/`이다. fixture runner 입력이 아니다. PC-02는 need 1 / pack 2 → packs 1 / supplied 2 / surplus 1이다. PC-03은 외부 staging에서 담은 뒤, 뒤 수납함을 먼저 넣는다. PC-04는 done이 unknown을 pass나 Confirmed로 올리지 않는다.
- `queryActionEligibility`는 명령이 아니다. 요청은 `operation_not_supported`다. 다음 `BUILD_ID`는 단정하지 않는다.

이 머신에서 실행한 검증 (Node v24.19.0, npm 11.17.0, `CARGO_BUILD_JOBS=4`, 브라우저 `--workers=1`):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked`: exit 0, 116 passed, 1 ignored
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 124건
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0
- `npm run wasm:build`, `npm run contracts:check`: exit 0, 계약 diff 없음, fixture 124
- `npm run typecheck`, `npm run lint`, `npm test` (vitest 18 files / 135), `npm run build`, `node scripts/check-release-manifest.mjs` (`errors` 없음, `buildId` `fd65aad9808ae654`), `node scripts/check-design-tokens.mjs --self-test` (자체 10, 대비 39/39): exit 0
- `npm run test:browser -- --project=chromium --workers=1`: 78 passed (2.3m). `worker-state` flake는 없었다. 타임아웃을 올리지 않았다
- `npm run test:parity`: native↔Chromium 124 fixture, parity 2 passed (21.8s)
- 새 브라우저 spec이 없어 Firefox·WebKit은 다시 실행하지 않았다. 전화와 전용 GPU는 확인하지 않았다

하지 않은 것: SP-013 가이드 생산 변경, SP-014 평가 분할, SP-015 저장 수명, 스키마 마이그레이션, `BUILD_ID` 변경, 화면, 전화, 전용 GPU. 상세는 `docs/evidence/ZARI-SPATIAL-012.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 독립 읽기 전용 검토 2회가 같은 head에서 역사 호환, 물리 가이드 순서, 인스턴스 보존, 예산·취소를 본 뒤 머지한다. SP-013은 그 노드에서 가이드를 바꾼다.

# 2026-10-07 — ZARI-SPATIAL-011 후속 측정 통합 검증과 새 draft capture

정본은 GitHub issue #63, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-spatial-011`이다. 관찰한 base SHA는 `6f1c5c696d964487f8b52cdec428ae6cd0aba596`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 약 07:28 KST. 원문: "009·010·011 전부 채택한다. Fable 게이트는 각각 독립 리뷰 2회로 대체하고, 머지도 네가 해라." 이 전달은 SP-011만 구현한다. Fable MILESTONE과 비작성자 A2는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-011-integration-capture.md`와 `design/DECISIONS.md` D011. 측정 완성 후보 문서에는 SP-011 노트만 추가했다.
- 009·010 제품 코드, `BUILD_ID` `zari-domain-6`, capability, 생성 계약, 기존 fixture 기대값은 바꾸지 않았다.
- 새 draft 26장은 `design/baselines/draft/zari011/`다. 승인 수는 0이다. SP-007 47장과 그 해시는 그대로다. 이 화면은 SP-007 승인을 빌리지 않는다.
- 충돌처럼 보이는 메모는 사람 글이다. 의미 다이제스트만 바뀌고 `conflictingEvidence`, 통과, Confirmed를 만들지 않는다. 구조화된 충돌 행은 기존 Rust 검사와 mc-07 Worker 재생으로 남긴다.
- 상태 축: `node_state` IN_PROGRESS, `qualification_state` PARTIAL, `acceptance_state` PENDING, `release_state` NOT_AUTHORIZED. 이 프로그램은 릴리스를 허가하지 않는다. DONE은 보호된 exact-head 머지 뒤에만 가능하다.

이 머신에서 실행한 검증 (Node v24.19.0, `CARGO_BUILD_JOBS=4`, 브라우저 `--workers=1`):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked`: exit 0, 109 passed, 1 ignored
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 124건
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0
- `npm run wasm:build`, `npm run contracts:check`: exit 0, 계약 diff 없음, fixture 124
- `npm run typecheck`, `npm run lint`, `npm test` (vitest 17 files / 132), `npm run build`, `node scripts/check-release-manifest.mjs` (`errors` 없음, `buildId` `fd65aad9808ae654`), `node scripts/check-design-tokens.mjs --self-test` (자체 10, 대비 39/39): exit 0
- `node scripts/check-baseline-manifest.mjs`: exit 0, `approved 0; drafts 78; zari007 47; zari011 26`
- `npm run test:browser -- --project=chromium --workers=1`: 78 passed (2.5m). 그 전 한 실행은 새 hold 테스트가 두 번째 쿼리 게이트를 풀지 않아 1 failed / 77 passed였다. 게이트를 푼 뒤 전체를 다시 실행했다. `worker-state` flake는 없었다. 타임아웃을 올리지 않았다
- `measurement-regression.spec.ts` Firefox 5, WebKit 5: exit 0
- `npm run bench:browser -- --project=chromium --workers=1`: 15 passed (5.7m). 측정 query source p95 40 ms exceeded (`mc-07` warm compute). cold compute p95 52.9 ms exceeded. transport p95 31.3 ms exceeded (`mc-12-limit` warm, compute p95 11.1 ms)
- 측정 bench Firefox·WebKit: 6 passed (2.6m). Firefox met. WebKit warm query source p95 28 ms는 목표 20 ms를 exceeded로 기록했다. 테스트를 실패로 바꾸지 않았다. 기존 spatial bench는 Firefox·WebKit에서 다시 실행하지 않았다
- `npm run test:parity`: native↔Chromium 124 fixture, parity 2 passed (22.8s)
- `measurement-capture.spec.ts`는 디렉터리가 없거나 Chromium이 아니면 실패한다. `capture:baselines`는 `--project=chromium`이다
- `ZARI_CAPTURE_DIR=/tmp/zari-spatial-011-cap5 npm run capture:baselines`: 3 passed (32.4s). 등록 PNG와 바이트가 같다. 시나리오 파일 해시는 `37b231d4d16284c0dc3e3ffad482f21503f7ef0a8e7753538da962d9e8040604`다
- `docs/evidence/ZARI-SPATIAL-001-*.png` sha256은 스위트 뒤에도 HEAD와 같다. checkout은 필요 없었다

하지 않은 것: 전화, 전용 GPU, 화면 승인, 릴리스, 스키마 마이그레이션, SP-007 3D 라벨 겹침 수정. 상세는 `docs/evidence/ZARI-SPATIAL-011.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 독립 읽기 전용 검토 2회가 같은 head에서 끝난 뒤 머지한다. 화면 승인과 릴리스는 그 뒤의 사용자 결정이다.

# 2026-10-07 — ZARI-SPATIAL-010 Rust 다음 확인 사실 query와 입력 안내

정본은 GitHub issue #61, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-spatial-010`이다. 관찰한 base SHA는 `f1043bebb38f68e3e38f1df082aad4e99dd6990a`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 약 07:28 KST. 원문: "009·010·011 전부 채택한다. Fable 게이트는 각각 독립 리뷰 2회로 대체하고, 머지도 네가 해라." 이 전달은 SP-010만 구현한다. SP-011은 구현하지 않았다. Fable ARCHITECTURE와 비작성자 A3는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-010-completion-query.md`와 `design/DECISIONS.md` D010. 측정 완성 후보 문서에는 SP-010 채택·구현 노트만 추가했다.
- `queryNextFacts`는 순수 읽기다. 사실마다 한 행이고 관련 검사는 모두 남긴다. 순서는 우선순위, 관련 검사 수, 사실 키다. 스냅샷이 없으면 입력 완성만, stale이면 빈 행이다. 충돌은 구조화된 현재 검사 또는 `ConflictingSources`뿐이다. 행 512, check ref 2048, 응답 5 MiB를 넘으면 전체를 `completion_limit_exceeded`로 거절한다.
- 핸들러, 생성 DTO·schema·TS, Worker, 클라이언트를 같은 트리에서 열었다. `BUILD_ID`는 `zari-domain-6`이다. capability는 `disposeProject` 바로 앞에 `queryNextFacts`다. 없는 연산은 `operation_not_supported`다.
- 화면은 그 목록으로 기존 상세 칸 또는 `#/catalog`에 간다. 소스마다 요청은 하나다. 초점과 키 입력은 쿼리하지 않는다. 늦은 응답은 현재 목록을 그리지 않는다.
- 기존 fixture 117개는 `engineContext.buildId` 한 줄만 바뀌었다. MC-07·09·10·12 fixture 7개를 추가했다. `Cargo.lock`과 의존성은 그대로다.

이 머신에서 실행한 검증 (Node v24.19.0, `CARGO_BUILD_JOBS=4`, 브라우저 `--workers=1`):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked`: exit 0, 109 passed, 1 ignored (core lib 29, bootstrap 9, completion query 12 + ignored emitter 1, domain 11, edit 6, protocol 17, validator 11, search 14)
- Rust warm query p95 `SP010_QUERY_P95_MS=5.152` (목표 20 ms 이하)
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 124건
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0
- `npm run wasm:build`, `npm run contracts:generate`, `npm run contracts:check`: exit 0, fixture 124. 생성 파일은 생성기가 썼다
- `npm run typecheck`, `npm run lint`, `npm test` (vitest 17 files / 130), `npm run build`, `node scripts/check-release-manifest.mjs` (`errors` 없음, `buildId` `fd65aad9808ae654`), `node scripts/check-design-tokens.mjs --self-test` (자체 10, 대비 39/39): exit 0
- 리뷰 `c59426bc`의 WebKit 터치 포커스 실패를 고쳤다. 컴팩트 시트는 명목 칸을 autofocus 대상으로 `showModal()`하고, 닫기 버튼으로 늦게 가는 포커스는 명목 칸으로 되돌린다
- `npm run test:browser -- --project=chromium --workers=1`: 최종 UI에서 73 passed (2.3m). `worker-state` flake는 이 실행에 없었다. 타임아웃을 올리지 않았다
- `next-facts.spec.ts` Firefox 5, WebKit 5 (16.2s), WebKit `hasTouch` 명목 포커스 포함: exit 0. 그 전에 같은 세션의 Firefox+WebKit 한 실행은 WebKit 터치 케이스가 `createProject`에서 `worker-state` 요소를 찾지 못해 실패했다. 그 실패는 포커스 단정에 닿지 않았고, 통과로 바꾸지 않았다
- `npm run test:parity`: native↔Chromium 124 fixture, parity 2 passed
- Worker 왕복은 Chromium 12 ms, Firefox 9 ms, WebKit 8 ms다. 이것은 Rust p95가 아니다. 목록 렌더만 따로 재지 않았다
- `docs/evidence/ZARI-SPATIAL-001-*.png` sha256은 스위트 뒤에도 HEAD와 같다. checkout은 필요 없었다

하지 않은 것: SP-011, 전화, 전용 GPU, 스키마 마이그레이션. 완전한 사실 위의 soft 검사는 우선순위 soft와 `requestSupportedScope`로 남긴다. SP-008 `classify_check`는 바꾸지 않았다. SP-007의 3D 라벨 겹침은 그대로다. 상세는 `docs/evidence/ZARI-SPATIAL-010.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 독립 읽기 전용 검토 2회가 같은 head에서 끝난 뒤 머지한다. SP-011은 그 노드에서 연다.

# 2026-10-07 — ZARI-SPATIAL-009 오차·근거·v1 상세 사실 입력과 저장

정본은 GitHub issue #59, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-spatial-009`이다. 관찰한 base SHA는 `29d4d7cd5e53a71948b5e9be7068134632a4a24b`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (준태, 저장소 소유자), 2026-10-07 약 07:28 KST. 원문: "009·010·011 전부 채택한다. Fable 게이트는 각각 독립 리뷰 2회로 대체하고, 머지도 네가 해라." 이 전달은 SP-009만 구현한다. SP-010과 SP-011은 구현하지 않았다. Fable MILESTONE과 비작성자 A2는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-009-detail-facts.md`와 `design/DECISIONS.md` D009. 측정 완성 후보 문서에는 SP-009 채택 노트만 추가했다.
- `상세 측정`은 접힌 버튼이다. 명목값·오차·단위·출처·근거를 한 필드에서 다룬다. 빈 경계는 0이 아니다. 잘못된 그룹은 Rust `groupFormatRequests`가 거절하고 원문과 단위를 유지한다.
- 새 `emptyProjectForm()`은 staging `baseSupport`와 각 item handling 다섯 축을 정규화 전에 unknown으로 둔다. 샘플 채우기와 저장된 프로젝트는 그대로다.
- `Evidence.note`의 충돌 문장은 엔진 충돌·통과·실패·구간·확인을 만들지 않는다. 카탈로그 물리는 `#/catalog`로만 간다.
- `BUILD_ID` `zari-domain-5`, capability, 생성 계약, fixture, `Cargo.lock`은 바꾸지 않았다.

이 머신에서 실행한 검증 (Node v24.19.0, `CARGO_BUILD_JOBS=4`, 브라우저 `--workers=1`):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked`: exit 0, 97개 (core lib 29, bootstrap 9, domain 11, edit 6, protocol 17, validator 11, search 14)
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 117건
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0
- `npm run wasm:build`, `npm run contracts:check`: exit 0, 생성 계약 diff 없음, fixture 117
- `npm run typecheck`, `npm run lint`, `npm test` (vitest 16 files / 124), `npm run build`, `node scripts/check-design-tokens.mjs --self-test` (자체 10, 대비 39/39): exit 0
- 상세 스펙 Chromium 9, Firefox 9, WebKit 9: exit 0
- `npm run test:browser -- --project=chromium --workers=1`: 첫 실행 68 passed (2.3m). `worker-state` flake는 없었다. 재시도하지 않았고 타임아웃을 올리지 않았다
- `npm run test:parity`: native↔Chromium 117 fixture, parity 2 passed (23.2s)
- `docs/evidence/ZARI-SPATIAL-001-*.png`는 스위트 중 `spatial-view.spec.ts`가 다시 썼고, 그 두 파일만 `git checkout`으로 되돌렸다. sha256은 HEAD와 같다

하지 않은 것: SP-010 query, SP-011 capture, 전화, 전용 GPU, 스키마 마이그레이션. 여유·질량·수량은 raw에 단위 칸이 없어 화면은 mm/g/개만 둔다. 장애물 편집기는 v1 목록에 없어 추가하지 않았다. SP-007의 3D 라벨 겹침은 그대로다. 상세는 `docs/evidence/ZARI-SPATIAL-009.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 독립 읽기 전용 검토 2회가 같은 head에서 끝난 뒤 머지한다. SP-010은 그 노드에서 query를 연다.

# 2026-10-07 — ZARI-SPATIAL-008 측정 완성 ADR와 typed 입력·Worker 계약

정본은 GitHub issue #57, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-spatial-008`이다. 관찰한 base SHA는 `d71b09f221c6adf4b81c1e263cac5a061028a715`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

채택: JunTae Park (저장소 소유자), 2026-10-07 00:31 KST. 원문: "008 ADR 채택한다. Fable 게이트는 앞 노드처럼 독립 리뷰 2회로 대체하고, 머지도 네가 해라." SP-008만 채택이다. SP-009부터 SP-016은 후보다. Fable ARCHITECTURE와 비작성자 A3는 독립 읽기 전용 검토 2회로 대체되고, 머지는 감독자에게 위임된다.

구현:

- ADR `docs/adr/SP-008-measurement-completion.md`와 `design/DECISIONS.md` D008. 측정 완성 후보 문서에는 SP-008 채택 노트만 추가했다.
- 부호 있는 오프셋 구간은 checked i64 `[nominal−minus, nominal+plus]`이다. 명목값과 양 끝점은 PositionMm −20000..=20000, 경계는 ClearanceMm 0..=10000이다. 양의 길이 규칙은 그대로이고 `abs(nominal)`에 적용하지 않는다. 빈 경계는 0이 아니다. `UserMeasured`는 Unverified다.
- `normalizeInput`에 선택 필드 `groupFormatRequests`와 항상 있는 `formattedGroups`를 추가했다. 카탈로그와 보유 용기 물리는 `catalog_field_read_only`다. `queryNextFacts`는 ADR과 JsonSchema가 아닌 Rust 타입에만 있다. 명령, capability, 생성 스키마에는 없다.
- `BUILD_ID`는 `zari-domain-5`다. capability 목록과 순서는 이전과 같다. 페이지는 순서까지 같아야 수락한다. persisted schemaVersion은 1이다.
- 기존 fixture 107개는 `engineContext.buildId` 한 줄만 바뀌었다. `project-minimal-pass` 다이제스트 `bdc80a6cc50fa632760be5c7f5c997abf5fd7ba59659e2d0c9537fe4570edacd`는 그대로다. 손 계산 오프셋 fixture 10개를 추가했다.

이 머신에서 실행한 검증 (Node v24.19.0, `CARGO_BUILD_JOBS=4`):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: exit 0
- `cargo test --workspace --locked`: exit 0, 97개 (core lib 29, bootstrap 9, domain 11, edit 6, protocol 17, validator 11, search 14)
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 117건
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: exit 0
- `npm run wasm:build`, `npm run contracts:generate`, `npm run contracts:check`: exit 0, fixture 117. 생성 파일은 생성기가 썼다
- `npm run typecheck`, `npm run lint`, `npm test` (vitest 15 files / 111), `npm run build`, `node scripts/check-design-tokens.mjs --self-test` (자체 10, 대비 39/39): exit 0
- `npm run test:browser -- --project=chromium`: 첫 실행 59 passed (57.3s). create-project `worker-state` flake는 이 실행에 없었다. 재시도하지 않았고 타임아웃을 올리지 않았다
- `npm run test:parity`: native↔Chromium 117 fixture, parity 2 passed (23.8s)
- `docs/evidence/ZARI-SPATIAL-001-*.png` 두 파일의 sha256은 실행 전과 같다

하지 않은 것: SP-009 화면, SP-010 query 실행, Confirmed 단정, 스키마 마이그레이션, Firefox/WebKit 브라우저 스위트, 전화, 전용 GPU. SP-007의 3D 라벨 겹침은 그대로다. 상세는 `docs/evidence/ZARI-SPATIAL-008.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 독립 읽기 전용 검토 2회가 같은 head에서 끝난 뒤 머지한다. SP-009는 그 노드의 채택 전이다.

# 2026-10-06 — ZARI-SPATIAL-007 실제 화면 draft evidence와 승인 인계

정본은 GitHub issue #55, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-spatial-007`이다. 관찰한 base SHA는 `29370e23a082c49aa4d8d7943b0e6e71c7884b4c`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다. 캡처는 draft이며 화면 승인이 아니다.

구현:

- 실제 샘플 프로젝트로 1440과 390에서 측정 성공·unknown·historical, 계획 성공, 검사 전 드래그, 검증된 드래그, 저장 실패, 좌표 거부, 3D ready·절개, WebGL 없음, 청크 실패, 단계 focus, 진행 읽기 실패, 다른 탭 충돌, stale 입력을 캡처했다. 포커스, forced-colors, 200% zoom도 있다. 줄어든 모션은 모든 샷의 Playwright 설정이다.
- 이미지는 `design/baselines/draft/zari007/` 47개 PNG, 2,688,448바이트다. manifest draft 항목과 `spatialDraft007`만 추가했다. 승인 수는 0이다. `zari001` PNG와 해시는 그대로다. `apps/web/src`는 base와 같다.
- 없는 상태는 만들지 않았다. 다중 배치 BOM 줄과 cavity pane은 샘플에 없다. 전화, 전용 GPU, WebKit 오프라인은 UNVERIFIED다.
- 검사 목록과 도면 목록에 `fact_unknown`, `elevation_unknown`, `cavity_unknown`, `compartmentBoundary`, `itemEnvelope`가 그대로 보인다. 라벨을 고치지 않았다.
- Open finding, not fixed here: `spatial-ready-1440`, `spatial-ready-390`, `spatial-cutaway-1440`, `spatial-cutaway-390`, `spatial-child-1440`에서 3D 라벨 `Winter coats #2`가 Wide bin 치수 위에 겹쳐 `0×255×220`만 남는다. 005의 화면 동작이다. 라벨 충돌 회피는 이 캡처 작업 밖이며 PNG는 다시 찍지 않았다.
- 새 색 토큰은 없다. Rust·fixture·생성 계약·`Cargo.lock`·워크플로는 바꾸지 않았다.

이 머신에서 실행한 검증:

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`, `cargo test --workspace --locked`: 83개 (core lib 19, bootstrap 9, domain 11, edit 6, protocol 13, validator 11, search 14)
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 107건
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`
- `npm run wasm:build`, `npm run contracts:check` (107), `npm run typecheck`, `npm run lint`, `npm test` (vitest 14 files / 109), `npm run build`, `node scripts/check-release-manifest.mjs` (errors 없음, `buildId` `316427bb1c205c86`), `node scripts/check-design-tokens.mjs --self-test` (39/39)
- `ZARI_CAPTURE_DIR=/tmp/zari-spatial-007-cap5 npm run capture:baselines`: 2 passed (25.9s). `node scripts/check-baseline-manifest.mjs`: approved 0, drafts 52, zari007 47
- `npm run test:browser -- --project=chromium`: 첫 실행 58 passed / 1 failed (`progress.spec.ts`, create-project 뒤 `worker-state` 없음). 바로 이은 재실행 59 passed (51.6s)
- Firefox 비벤치: 첫 실행 58 passed / 1 failed (`responsive.spec.ts` 768px, 같은 `worker-state`). 재실행 59 passed (1.0m)
- WebKit 비벤치: 첫 실행 58 passed / 1 failed (`portable.spec.ts`, 같은 `worker-state`). 재실행 59 passed (1.3m). 오프라인 reload는 하지 않았다
- `npm run test:parity`: native↔Chromium 107 fixture, parity 2 passed (19.1s)
- 라벨 겹침 기록 뒤 `node scripts/check-baseline-manifest.mjs` (approved 0; drafts 52; zari007 47), `npm test` (14 files / 109), `npm run lint`: 모두 exit 0. PNG는 바꾸지 않았다.

하지 않은 것: 화면 승인, 픽셀 임계값 갱신, 배포, 실기기, 전용 GPU, WebKit 캡처. create-project flake는 세 엔진 첫 실행에서 재현됐다. 타임아웃을 올리거나 재시도 코드를 넣지 않았고 PR #38은 건드리지 않았다. 상세는 `docs/evidence/ZARI-SPATIAL-007.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 캡처 승인은 이후 사용자 기록이다.

# 2026-10-06 — ZARI-SPATIAL-006 통합 품질·오프라인·성능 측정

정본은 GitHub issue #53, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-spatial-006`이다. 관찰한 base SHA는 `2865869f33a05f7c19256547eabcf1e1642617b8`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

구현:

- 같은 fixture·호스트에서 001–005를 다시 재고, 투영 소스/인코드/디코드/전송, 2D 커밋, 포인터 프리뷰, 3D 첫 준비·프레임·5초 유휴·20회 dispose를 `zari-bench-3`로 나눴다. 기존 `zari-bench-2` 단계와 임계값은 그대로다. p95가 임계값을 넘으면 `exceeded`로 기록하고 벤치는 통과시킨다. 유휴 draw가 0이 아니거나, dispose가 20이 아니거나, 배치가 빠지거나, 미분류가 있거나, Worker와 페이지 투영 JSON이 다르면 실패다.
- 기준 기하는 `fixtures/spatial/spatial-yaw-offset.json`이다. `bench-search-reference`는 대안이 0개라 스트레스 스냅샷은 `bench-search-small`의 첫 라이브 대안이다. 새 fixture 파일은 없다.
- 스탬프가 어긋난 투영은 캐시하지 않고 `projection_source_mismatch`다. 계획 화면의 Worker 실패는 기존 재연결 패널을 쓰고 도면과 revision을 남긴다. 진행 저장/읽기 실패는 완료로 바꾸지 않는다. 가져온 문자열은 텍스트이고 HTML 파일은 JSON이 아니라고 거절한다.
- 프로덕션 `SpatialView` 청크는 `index.html`에 없고, 테스트 전용 주입 식별자는 프로덕션 JS에 없다. 오프라인 첫 3D는 Chromium·Firefox에서 로컬 캐시로 `ready`다. WebKit은 캐시 적중만 확인한다.
- 새 색 토큰은 없다. Rust·fixture·생성 계약·`Cargo.lock`·워크플로는 바꾸지 않았다.

이 머신에서 실행한 검증:

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`, `cargo test --workspace --locked`: 83개 (core lib 19, bootstrap 9, domain 11, edit 6, protocol 13, validator 11, search 14)
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 107건
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`
- `npm run wasm:build`, `npm run contracts:check` (107), `npm run typecheck`, `npm run lint`, `npm test` (vitest 13 files / 108), `npm run build`, `node scripts/check-release-manifest.mjs` (errors 없음), `node scripts/check-design-tokens.mjs --self-test` (39/39)
- `drag.spec.ts`는 `page.mouse` move/down/up이다. `steps`는 중간 `pointermove`가 필요한 이동에만 쓴다. Chromium·Firefox·WebKit 각 3 passed. CDP 세션은 없다.
- `npm run test:browser -- --project=chromium`: 4-worker 1회는 57 passed / 2 failed. 둘 다 create-project 뒤 목록에 머물렀고 `worker-state`가 없었다. 바로 이은 재실행은 59 passed (49.3s).
- Firefox·WebKit 동일 59건: 각 59 passed, 0 failed.
- `npm run bench:browser -- --project=chromium`: 크기 행을 고친 뒤 12 passed (4.3m). cold 20, warm 50. Firefox·WebKit 벤치 12/12는 그 수정 전의 실행이다.
- `npm run test:parity`: native↔Chromium 107 fixture, parity 2 passed (19.2s)

측정(데스크톱 p95, 전화 열은 전부 unmeasured). Chromium 열은 크기 행을 고친 뒤의 벤치다. Firefox·WebKit 시간은 그 앞 실행이다. 투영 소스 Chromium 3.80 / Firefox 5.00 / WebKit 4.00 ms (목표 20, met). 인코드·디코드·전송은 세 엔진 모두 목표 이내. 2D 렌더 Chromium 1.70 ms. 첫 3D(클릭 포함) Chromium 457 ms (목표 1000, met). 유휴 draw 0. dispose 20. Chromium 잔여 전송 27.10 ms, Firefox 직렬화 39 ms, WebKit 정규화 36 ms는 `exceeded`로 남겼다. 임계값은 내리지 않았다.

`spatialGzipKiB`는 3D를 열 때 비로소 받는 JS 청크의 gzip 합이다. 테스트 빌드는 `SpatialView-L8DuDDF5.js`와 `scene-TKedKJ_Z.js`(three.js)이고 raw 577,830바이트, gzip 합 140.80 KiB다. 250 KiB 이내. 프로덕션은 three.js가 `SpatialView-BI-biihS.js` 한 파일에 들어 있다. raw 576,505바이트, gzip 143,561바이트(140.20 KiB), Brotli 118,033바이트. `index.html`이 참조하지 않는다. `buildId` `316427bb1c205c86`. WASM gzip은 Vite 표시 821.30 kB로 2 MiB 이내. 초기 JS+CSS Vite gzip은 248.96 kB + 5.93 kB다.

하지 않은 것: 실기기, 전용 GPU, GPU 타임스탬프. 전화·전용 GPU는 UNVERIFIED이고 하드웨어 게이트는 열려 있다. WebKit 오프라인 reload는 WPE 한계로 실행하지 않았다. create-project 뒤 목록에 남는 경우는 이번 Chromium 4-worker 1회에서 재현됐고, 같은 59건 재실행에서는 사라졌다. 원인은 모른다. 타임아웃을 올리거나 재시도를 넣지 않았고 PR #38은 건드리지 않았다. 노드 007, 승인 캡처, 베타 릴리스는 범위 밖이다. 상세는 `docs/evidence/ZARI-SPATIAL-006.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다.

# 2026-10-06 — ZARI-SPATIAL-005 읽기 전용 구획 3D

정본은 GitHub issue #51, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-spatial-005`이다. 관찰한 base SHA는 `dd726ef30e20f95f1d2f03c082462dc019a0b118`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

구현:

- 같은 verified/conditional 투영을 구획 절개 3D로 본다. 좌표는 `(X, Y, Z) = (x, z, -y) / 1000` 미터이고, yaw가 적용된 world box를 다시 돌리지 않는다. 높이·오프셋 미확인과 두께 없는 면은 입체로 만들지 않는다. 벽은 경계 평면이다.
- 선택·BOM·검사·현재 단계는 002–004의 `WorkspaceState` 그대로다. 카메라·절개·줌은 스냅샷을 고치거나 이동 명령을 보내지 않는다. 뷰를 바꿔도 focus와 source가 남는다.
- Three.js `0.186.1`과 `@types/three` `0.186.0`만 exact pin했다. `@types/three@0.186.1`은 레지스트리에 없다. R3F·Drei·WebGPU·원격 asset은 없다. 청크는 첫 “입체” 클릭 때 로컬에서만 로드되고, 프로덕션 HTML은 그 청크를 preload하지 않는다. `zari-build.json`에는 기존 out-dir 순회로 들어 있다.
- WebGL·청크·context 실패는 2D로 남긴다. 계획 작업대 안에서는 2D/3D를 오가도 렌더러를 다시 만들지 않고, 실패하거나 작업대가 빠질 때 정리한다. 유휴 상태에서는 프레임을 그리지 않는다.
- `docs/ARCHITECTURE.md`, `docs/FRONTEND.md` 물리 작업대 표, `design/DECISIONS.md` D007에 pin과 SVG/2D fallback을 적었다. 새 색 토큰은 없다. Rust·fixture·생성 계약·`Cargo.lock`은 바꾸지 않았다.

이 머신에서 실행한 검증(통과):

- `cargo fmt --all -- --check`
- `cargo clippy --workspace --all-targets --locked -- -D warnings`
- `cargo test --workspace --locked`: 83개 (core lib 19, bootstrap 9, domain 11, edit 6, protocol 13, validator 11, search 14)
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 107건
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`
- `npm run wasm:build`, `npm run contracts:check` (107), `npm run typecheck`, `npm run lint`, `npm test` (vitest 12 files / 105), `npm run build`, `node scripts/check-design-tokens.mjs --self-test` (39/39)
- `npm run test:browser -- --project=chromium`: 53 passed (37.7s). `spatial3d.spec.ts` 4건 포함. 이 실행에서 PR #38 프로젝트 시작 flake는 재현되지 않았다.
- Firefox와 WebKit에서 `spatial3d.spec.ts` 각 4 passed. 세 엔진 모두 headless WebGL로 3D 경로가 열렸다. WebKit은 오프라인 reload를 하지 않고 캐시만 확인했다.
- `npm run test:parity`: native↔Chromium, parity 2 passed (14.8s)

측정: 프로덕션 `SpatialView` 청크 raw 576,274바이트, gzip 143,511바이트(140.15 KiB), Brotli 118,053바이트(115.29 KiB). 250 KiB 목표 이내. 클릭→ready는 Chromium 827 ms, Firefox 550 ms, WebKit 602 ms(목표 1000 ms 이내, 로컬 preview 1회). `renderer.render`는 0.3–1 ms. 클릭부터 다음 `data-renders`까지는 React·Playwright가 포함되어 46–167 ms이며 16 ms 프레임 목표로 치지 않는다. 5초 유휴 동안 렌더 횟수는 그대로였다. 20회 전환에서 geometry 수는 3으로 유지됐다.

하지 않은 것: 노드 006–007, 3D 편집, 실기기, 전용 GPU 타이밍. 샘플 계획에는 `배치 N곳` BOM 줄이 없다. 다중 배치 강조는 단위 테스트가 담당한다. 상세는 `docs/evidence/ZARI-SPATIAL-005.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 006은 이 읽기 전용 3D 위에서 이어진다.

# 2026-10-06 — ZARI-SPATIAL-004 실행 단계 focus와 accepted-progress 정합

정본은 GitHub issue #49, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-spatial-004`이다. 관찰한 base SHA는 `58d1edb11fdb8902c47ca29ce25a7a13f25252ba`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

구현:

- 실행 단계 focus는 기존 `WorkspaceState`의 `{ kind: 'action', stepId }`를 그대로 쓴다. 이전/다음과 “다음 실행 단계”는 focus만 바꾸고 Worker를 부르지 않는다. 단계 대상은 투영 링크의 step id와 같고, 반복 수납은 `unitOrdinal`로 남는다. 미배치·기하 없음은 문구만 보이고 상자를 만들지 않는다.
- 완료 체크는 현재 수락본이면서 현재 입력(revision + digest)이고, 진행 기록을 읽은 뒤에만 쓸 수 있다. 작업 head와 미채택 대안은 읽기 전용이며 수락본의 done을 표시하지 않는다. null 진행은 unknown이고 전부 미완료로 바꾸지 않는다. `requiredConfirmations`가 있으면 완료를 막는다. 물리 확인 절차는 만들지 않았다.
- 저장은 기존 `actionProgress` 행이다. 스키마·스토어·export는 그대로다. 거절된 쓰기(선행/후행, `stale_input`, `confirmation_required`, CAS 충돌)는 기존 done 행을 남긴다. 수락 전환 뒤 늦게 도착한 완료 응답은 새 맵에 합치지 않는다. 진행 저장은 PlanSnapshot·해시·BOM·기하를 바꾸지 않는다.
- 단계 강조는 기존 `--zari-info` 점선이다. 선택 실선과 구분된다. 새 색 토큰은 없다. Rust·fixture·생성 계약·`Cargo.lock`은 바꾸지 않았다.

이 머신에서 실행한 검증(통과):

- `cargo fmt --all -- --check`
- `cargo clippy --workspace --all-targets --locked -- -D warnings`
- `cargo test --workspace --locked`: 83개 (core lib 19, bootstrap 9, domain 11, edit 6, protocol 13, validator 11, search 14)
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 107건
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`
- `npm run wasm:build`, `npm run contracts:check` (107), `npm run typecheck`, `npm run lint`, `npm test` (vitest 11 files / 95), `npm run build`, `node scripts/check-design-tokens.mjs --self-test` (39/39)
- `npm run test:browser -- --project=chromium`: 49 passed (30.6s). `progress.spec.ts` 3건은 수락→단계→막힘→저장/새로고침, 작업 head→수락 전환→늦은 응답, 두 탭 충돌/새로고침→stale 입력을 포함한다. 콘솔 error와 pageerror는 비어 있었다. 이 실행에서 PR #38 프로젝트 시작 flake는 재현되지 않았다.
- `npm run test:parity`: native↔Chromium 107 fixture, parity 2 passed

하지 않은 것: 노드 005–007, 3D, 업무 단계 재생성, 진행 스키마 이전, 클라우드. 샘플 생산자는 `requiredConfirmations`가 비어 있어 브라우저에 확인 단계가 나오지 않는다. 그 거절은 저장소 테스트가 담당한다. 디스크 쓰기 실패의 retry는 세션 단위 테스트로 확인했고 브라우저에서 IndexedDB 실패를 주입하지는 않았다. 390px는 에뮬레이션이지 실기기가 아니다. 증거 그림은 추가하지 않았다. 상세는 `docs/evidence/ZARI-SPATIAL-004.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 005는 이 단계 focus 위에서 읽기 전용 3D를 다룬다.

# 2026-10-06 — ZARI-SPATIAL-003 평면 드래그와 동등한 숫자·키보드 편집

정본은 GitHub issue #47, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-spatial-003`이다. 관찰한 base SHA는 `e6858355811ce1a9234fd86c280daf5c10ac3a68`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

구현:

- 평면 드래그·숫자 입력·키보드가 같은 `movePlacement` 한 번으로 끝난다. `pointermove`에는 Worker/IndexedDB 호출이 없고, 명령은 pointerup(또는 키를 모두 놓은 때)에 하나다. z는 그대로다. 1 mm 양자화, 4 CSS px 임계값.
- 키보드 기본 단계는 1 mm, Shift는 명시적 10 mm이며 화면에 단위를 보인다. 축은 ArrowLeft −x, ArrowRight +x, ArrowUp −y, ArrowDown +y 그대로다.
- 진행 중인 편집이 있으면 숫자·키보드·드래그·대안 선택·수락·다시 계산이 그 명령을 덮지 않는다. 저장 실패는 검증된 head를 유지하고 거부로 바꾸지 않는다. CAS 충돌은 별도 상태다. 수락본은 작업 head와 분리된다.
- 검토 수정: 검증 중이거나 저장 중(`saving`)에 누른 Ctrl/Meta+Z·Shift+Z·Y는 버리지 않고, 버튼이 다시 켜지는 순간에 `restoreLayout` 한 번으로 실행한다. 그 창에서 이동 명령은 여전히 무시된다. SVG가 로딩 뒤에 붙으면 resize observer도 그때 붙는다. 저장 충돌 문구 중 도달하지 않던 분기는 제거했다.
- 좁은 화면·coarse pointer는 “평면에서 이동”을 눌러야 이동한다. “화면 이동”과 Space/중간 버튼은 화면만 움직인다. `touch-action: none`은 그 모드의 캔버스에만 둔다. 정면 뷰와 내용물 드래그는 이동이 아니다.
- 002의 `WorkspaceState`는 바꾸지 않았다. 제스처 단계는 컴포넌트 안에만 있다. Rust·fixture·생성 계약·`Cargo.lock`은 바꾸지 않았다.

이 머신에서 실행한 검증(통과):

- `cargo fmt --all -- --check`
- `cargo clippy --workspace --all-targets --locked -- -D warnings`
- `cargo test --workspace --locked`: 83개 (core lib 19, bootstrap 9, domain 11, edit 6, protocol 13, validator 11, search 14)
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 107건
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`
- `npm run wasm:build`, `npm run contracts:check` (107), `npm run typecheck`, `npm run lint`, `npm test` (vitest 10 files / 86), `npm run build`, `node scripts/check-design-tokens.mjs --self-test` (39/39)
- `npm run test:browser -- --project=chromium`: 검토 수정 뒤 연속 3회 46 passed (24.8s, 22.6s, 24.6s). 그 앞 1회는 `project.spec.ts` 프로젝트 전환이 목록에 머물러 45 passed / 1 failed였고, 이어진 3회에서는 재현되지 않았다. 드래그 3건은 마우스·키보드·390px 터치를 포함한다.
- `npm run test:parity`: native↔Chromium 107 fixture, parity 2 passed

하지 않은 것: 노드 004–007, 스냅, 리사이즈, yaw/z 드래그, 3D, 자동 수락. 저장 실패와 CAS 충돌은 세션 단위 테스트로 확인했고 브라우저에서 디스크 실패를 주입하지는 않았다. 390px는 에뮬레이션이지 실기기가 아니다. 증거 그림은 추가하지 않았다. 상세는 `docs/evidence/ZARI-SPATIAL-003.md`.

다음: 감독자가 이 검토 수정을 커밋한다. 004는 이 편집 경로 위에서 진행 표시를 다룬다.

# 2026-10-06 — ZARI-SPATIAL-002 측정·선택·검사 작업대

정본은 GitHub issue #45, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 브랜치 `astra/zari-spatial-002`이다. 관찰한 base SHA는 `52ffba6157cd583315fd38da400f045b31568f51`이다. 산출물은 감독자가 여는 PR로 전달된다. 이 문서는 검토 PASS가 아니다.

구현:

- `apps/web/src/features/workspace/`: `WorkspaceState`와 선택 어댑터, 측정 도식, 평면/정면 도면, 검사 오버레이, cavity-local, 뷰포트 +/-/맞춤, 텍스트 목록, 인스펙터. `spatial` 뷰는 타입에만 있고 버튼은 없다.
- 프로젝트 화면은 `input:<digest>` 투영을 읽고, 편집 가능한 11개 치수에 안내 문구를 붙인다. 단위 `<select>`로 포커스가 넘어가도 측정 포커스는 유지된다. unknown/invalid/stale은 축척 영역을 그리지 않는다.
- 계획 화면은 같은 스냅샷의 도면·내용물·외경/내경·검사·BOM·수량/비용을 한 작업대에 둔다. 배치 선택만 이동 폼을 연다. 내용물 선택은 부모와 구분된다. BOM 포커스는 링크의 전체 배치를 강조한다. 검사 레이어는 기본 꺼짐이다.
- 세션은 입력 투영을 계획 투영과 같은 캐시·lease로 요청한다. `activate()`가 진행 중인 시스템 요청을 끊으면, 활성화 뒤에 입력 투영을 다시 요청한다. `StaleRequest`는 실패 도면으로 저장하지 않는다.
- 토큰 `--zari-unknown` / `--zari-stale` / `--zari-preview`와 대비 사례 6건. Rust·fixture·생성 계약·`Cargo.lock`은 바꾸지 않았다.

이 머신에서 실행한 검증(통과):

- `cargo fmt --all -- --check`
- `cargo clippy --workspace --all-targets --locked -- -D warnings`
- `cargo test --workspace --locked`: 83개 (core lib 19, bootstrap 9, domain 11, edit 6, protocol 13, validator 11, search 14)
- fixture_runner `fixtures/bootstrap` 28건, `fixtures` 107건
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`
- `npm run wasm:build`, `npm run contracts:check` (107), `npm run typecheck`, `npm run lint`, `npm test` (vitest 9 files / 76), `npm run build`, `node scripts/check-design-tokens.mjs --self-test` (39/39)
- `npm run test:browser -- --project=chromium`: 43 passed
- `npm run test:parity`: native↔Chromium 107 fixture, parity 2 passed

하지 않은 것: 노드 003–007, 드래그, 3D, 새 측정 스위트. 물건 치수는 Rust `measurementBox`가 있을 때만 축척 실루엣이고, 한 축만 알면 문구와 축척 없음 도식이다. 화살표는 10mm / Shift 1mm 그대로다. 증거 그림은 추가하지 않았다. 상세는 `docs/evidence/ZARI-SPATIAL-002.md`.

다음: 감독자가 이 작업 트리를 커밋하고 ready PR을 연다. 003은 이 `WorkspaceState`/선택 계약 위에 드래그를 올린다.

# 2026-10-06 — ZARI-SPATIAL-001 공통 Rust 공간 투영 (미커밋 작업 트리)

정본은 GitHub issue #43, plan commit `0847d1b065627938acfad3a941de79e357570e43`, 작업 브랜치 `astra/zari-spatial-001`이다. 이 기록의 기준 HEAD는 `84036631c945a59fee4de325409f835246536b96`이며 구현은 그 위의 **커밋되지 않은** 작업 트리이다. 커밋·푸시·PR은 하지 않았다. 이 문서는 검토 PASS가 아니다.

구현:

- `crates/core/src/spatial_view.rs`: projectionVersion 1. 정규화 입력과 PlanSnapshot을 같은 경계 검증으로 읽고, nominal/conservative, 두 축 직사각형, cavity-local, parent yaw0/yaw90 자식 상자를 만든다. 상태 재계산 없이 overlay·BOM/check/action 링크를 붙인다. 링크가 비면 `Unavailable`과 reason이다. `SupportFootprint`와 `LiftContents`는 DTO에만 있고 방출하지 않는다(두께·궤적을 만들지 않음).
- `geometry.rs`의 `child_global_box_at` / `moving_envelope`, `finalize.rs`의 `bounded_step_id`는 기존 validator·action id와 같은 함수이다. 기존 fixture의 expected·digest·id·BOM·action 바이트는 `engineContext.buildId`만 `zari-domain-4`로 바꿨다.
- `BUILD_ID`는 `zari-domain-4`. capability에 `projectSpatialView`를 `disposeProject` 앞에 넣었다. 명령은 시스템 신원에서 stateless이며 context/search를 바꾸지 않는다.
- 웹: `features/plan/projection.ts`가 도메인 평면 사각형만 읽고, `PlanScreen` SVG `scale(1,-1)`에서만 축을 뒤집는다. 세션은 `plan:<planSnapshotId>` 캐시(최대 4개, 8MiB), in-flight 합류, mount/worker lease를 가진다. 실패해도 목록과 BOM은 남는다. unknown offset 수납물은 도면에서 빠지고 “외형 안의 실제 위치 미확인 · 별도 좌표계”를 보인다.
- `fixtures/spatial/` 5건과 manifest·contracts·parity 디렉터리를 등록했다. 손계산 기준은 parent `(100,200,0)`, outer depth 400, offset `(10,20,5)`, child local `(30,40,0)`, extent 50×60×70, yaw90 → world min `(380,240,5)` max `(440,290,75)`.

이 머신에서 실행한 검증(통과):

- `cargo fmt --all -- --check`
- `cargo clippy --workspace --all-targets --locked -- -D warnings`
- `cargo test --workspace --locked`: 83개 (core lib 19, bootstrap 9, domain 11, edit 6, protocol 13, validator 11, search 14). doc-test 0.
- `cargo run -p zari-core --locked --example fixture_runner -- fixtures/bootstrap`, `fixtures/spatial`, 그리고 `fixtures` 전체 107건.
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`. `Cargo.lock` 변경 없음.
- `npm run wasm:build`, `npm run contracts:check` (107), `npm run typecheck`, `npm run lint`, `npm test` (vitest 68), `npm run build`, `node scripts/check-design-tokens.mjs --self-test` (33/33).
- `npm run test:browser -- --project=chromium`: 40 passed. 그 뒤 unknown-offset 캡션이 스크린샷에 들어가도록 `spatial-view.spec.ts`만 고치고 그 파일 1건을 다시 통과시켰다. 나머지 39건은 그 테스트 전용 수정 이후 재실행하지 않았다.
- `npm run test:parity`: native↔Chromium 107 fixture 일치, parity Playwright 2 passed.
- 화면: plan 검색·SVG·checks·BOM·guide·accept, edit ghost/undo, probe, catalog, project. 증거 그림은 `docs/evidence/ZARI-SPATIAL-001-yaw-offset.png`, `docs/evidence/ZARI-SPATIAL-001-unknown-offset.png`. 승인된 visual baseline이 아니다.

하지 않은 것: 노드 002–007, 드래그·3D·새 툴바, persisted schema migration, 물리 검사 규칙 변경, 키보드 기본 1mm(현재 화살표 10mm / Shift 1mm는 SP-003). 벤치 IndexedDB 스탬프 `engineBuildId`는 `zari-domain-3`으로 두었다. 이것은 WASM handshake가 아니다.

다음: 감독자가 이 작업 트리를 검토·커밋·PR. 좌표 수학은 녹색 테스트와 별도로 독립 검토가 필요하다.

# 2026-10-02 — 상세 프로그램 확장 후보

계획·문서만 작성했다. 로컬 후보 36 + pending 9 = 45개 정의를 담는다. 실제 앱 기능·기기 자격·시작/병합·release는 이 변경의 산출물이 아니다. 검증은 JSON/DAG/전체 정의 해시·기존 정의 보존·중앙 reader의 PENDING 거절이며 제품 테스트를 실행한 것으로 보고하지 않는다. 상세 범위는 `docs/aiops/PROGRAM_EXPANSION_20261002_KO.md`를 참조한다. 기존 구현 상태 기록은 아래에 보존한다.

# ZARI 구현 상태

## 현재 구현: ZARI-010 측정된 베타 준비도 (작성자 DEVIN local CLI)

정본 작업은 GitHub issue #27이며 base는 ZARI-009 병합 후 main
`bb0ca20f472f1bf0329d6d826339b5949b263d6e`입니다. 브랜치
`devin/zari-010-beta-readiness`에서 작업했고 Cloud Devin·production
runner·`runtime_enabled=true`·baseline 자동 교체·merge는 사용하지
않았습니다. 이것은 측정된 준비도 증거이며 베타 릴리스가 아닙니다.

구현한 범위:

- `fixtures/bench/` 7종 + `scripts/bench-fixtures.mjs`: 정상
  (small/reference)·스트레스(adversarial)·경계(boundary)·취소(cancel)
  워크로드. expected oracle은 `domain_tool oracle` 서브커맨드가 실제
  Rust 실행에서 계산한 값(termination·plan digest·consumed·
  diagnostics)으로 고정하며 손으로 추정한 값이 아닙니다.
  `fixtures/manifest.json`·`scripts/contracts.mjs`·parity에 등록해
  native↔browser 대조 대상에 포함했습니다.
- `apps/web/tests/harness.ts` `window.bench`: 네이티브 fixture runner가
  보내는 것과 동일한 wire 요청(`domainFixtureRequests`)을 실제 Worker에
  보내고, 요청당 encode·worker 왕복·decode·인페이지 `handle_json`
  (direct) 네 구간을 분리 측정합니다. `residualMs = workerMs -
  directMs`로 transport 잔여비용을 Rust 계산과 분리합니다. 실제
  `ProjectRepository`/IndexedDB 경로로 open·draft·commit·catalog·
  snapshot accept·reload를 측정하고 corrupt row는 0을 단언합니다.
- `apps/web/tests/browser/bench.spec.ts` + `npm run bench:browser`:
  cold 단계는 매 표본 새 브라우저 프로필·빈 HTTP 캐시에서 page load·
  무캐시 WASM fetch+compile·Worker spawn+init+initialize 왕복을 잽니다.
  warm 단계는 fixture당 기본 50회 반복 후 최종 터미널 이벤트를 Rust
  oracle과 대조합니다. `ZARI_BENCH_COLD`/`ZARI_BENCH_WARM`으로 표본 수
  조정. `test-results/bench/bench-<engine>.json` 아티팩트에 환경·
  표본·p50/p95/max·payload bytes·heap delta·stage 목표표를 기록합니다.
  TEST_STRATEGY.md §10에 명령·측정 경계·아티팩트 해석을 문서화했습니다.
- `playwright.config.ts`: Chromium·Firefox·WebKit 3개 프로젝트.
  root 권한이 없는 host를 위해 `scripts/setup-webkit-deps.sh`가 Mesa/
  EGL/GTK 계열 사용자 공간 라이브러리를 `~/.cache/zari-webkit-deps`에
  설치하고 `env.json` 마커를 씁니다. 마커가 있으면 config가
  software-rendering env를 WebKit launch에 주입하고 host 검증을
  건너뜁니다. 마커가 없으면 스톡 설정입니다.
- `apps/web/tests/browser/responsive.spec.ts`: 320/390/768/1280/1440
  레이아웃·가로 오버플로 없음, 390/1440 계산 결과 화면, 200% CSS zoom,
  reduced-motion reduce/no-preference 양방향, forced-colors.
- `apps/web/tests/browser/a11y.spec.ts`: axe-core 스캔(프로젝트 목록·
  채운 편집기·오류 상태·plan idle/results·카탈로그)과 keyboard-only
  생성→편집→커밋→plan→취소 흐름.
- 접근성 수정: `CatalogScreen.tsx`의 가져오기 방식 선택을 잘못된
  `role="tablist"`에서 `role="radiogroup"`+`role="radio"`/`aria-checked`
  로 교정(axe `aria-required-children` critical). `ProjectScreen.tsx`
  숨겨진 파일 입력에 `tabIndex={-1}`·`aria-hidden`을 추가해 키보드
  탐색에서 제외했습니다.

실제로 실행한 검증(이 checkout에서 실행한 결과이며 CI·독립 감사를 대체하지
않습니다):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets
  --locked -- -D warnings`, `cargo test --workspace --locked`: 통과
  (75개).
- `cargo run -p zari-core --locked --example fixture_runner -- fixtures`:
  102 fixture 전부 통과(bench 7종 포함).
- `npm run contracts:check`: 102 fixture 구조 유효. `npm run typecheck`,
  `npm run lint`, `npm test`(vitest 55개), `npm run build` 통과.
- `npm run test:parity`: 102 fixture native↔실제 Chromium Worker/WASM
  대조 일치.
- 브라우저 스위트: 프로젝트별 실행으로 Chromium 38/38, Firefox 49/49
  (@bench 포함), WebKit 37+1(격리 재실행 통과)이며, 3엔진 동시 실행은
  이 host에서 과부하 flake를 보였습니다(아래 한계 참조).
- `npm run bench:browser` 전 표본(cold 20·warm 50)을 3엔진에서 실행 —
  `test-results/bench/bench-*.json`. 측정 p95(데스크톱 목표 대비):
  - wasmTransferCompile: Chromium 194ms·Firefox 251ms·WebKit 222ms /
    1,000ms — met.
  - normalization: Chromium 33.7ms·WebKit 27ms / 20ms — **exceeded**;
    Firefox 20ms — 경계에서 met.
  - searchStep: 0.7–1.0ms / 8ms — met.
  - messagingResidual(workerMs−directMs): Chromium 37.9ms·Firefox 52ms·
    WebKit 40ms / 10ms — **exceeded**. WASM 문자열 왕복을 포함한
    transport 잔여비용입니다.
  - serialization(encode+decode p95 합): Chromium 5.8ms·WebKit 6ms met;
    Firefox 28ms / 20ms — **exceeded**.
  - cancelAck: ≤1ms / 100ms — met. draftTransaction ≤13ms / 50ms — met.
    snapshotSaveReload ≤41ms / 200ms — met.
- `node scripts/check-design-tokens.mjs --self-test`: 통과 (33/33).

미구현·한계·공개된 shortfall:

- 실제 물리 기기(Android Chrome/Samsung Internet·iOS Safari)는 테스트하지
  않았습니다. 모든 수치는 데스크톱 headless 바이너리이며 모바일 목표
  열은 미측정으로 남습니다. Playwright WebKit은 실제 iPhone 증거가
  아닙니다.
- 이 host에서 WebKit은 시스템 GTK/WPE가 없어 사용자 공간 추출
  라이브러리 + software EGL로 동작합니다. 정상 프로비전된 host에서는
  `setup-webkit-deps.sh` 불필요합니다.
- WebKit(WPE)에서 `context.setOffline(true)` 후 `page.reload()`가
  엔진 내부 오류로 실패(빈 페이지에서도 재현 — 앱 결함 아님).
  portable.spec.ts의 오프라인 재방문 테스트는 WebKit에서 stage된
  manifest의 모든 자산이 Cache Storage에서 검색 가능한지를 대신
  단언하고, 실제 reload 검증은 Chromium/Firefox에서 수행합니다.
- Firefox는 문서 끝에서 Tab이 페이지 첫 요소로 돌아오지 않고 브라우저
  chrome으로 빠져나가며, WebKit은 React Aria Button에 대한 포인터 클릭
  직후 Shift+Tab 순차 포커스 상태가 어긋납니다. 키보드 테스트는 실제
  키보드 경로(포커스 앵커 + Enter/Shift+Tab)만 사용하며 엔진 차이를
  그대로 따릅니다.
- normalization·messagingResidual·(Firefox)serialization p95가 초안
  목표를 초과합니다 — 수치는 숨기지 않고 bench 아티팩트와 이 문서에
  기록했으며 예산을 변경하지 않았습니다.
- 3엔진 동시 실행 시 WASM worker 부팅이 30s를 넘는 과부하 flake가
  관측되었습니다(expect 대기는 30s로 상향, 단언 내용 불변). 단일
  프로젝트 순차 실행에서는 재현되지 않습니다. CI에서는 엔진별 분리
  실행을 권장합니다.
- `performance.memory`는 Chromium만 노출하며 나머지 엔진의 heap 수치는
  null로 기록됩니다. 화면 시각 baseline 승인·베타 릴리스·배포를
  주장하지 않습니다.

작성자는 자신의 변경에 PASS를 부여하지 않습니다. 다음 단계는 독립 read-only
review(GROK 이후 GLM, 동시 1명)이며 merge는 User만 결정합니다.

### ZARI-010 측정 정의 보완 (2026-09-28 UTC, 작성자 Claude Code)

사용자가 ZARI-010 처리 방향을 위임해, 이 PR의 HEAD `a824f2d` 위에 커밋을 추가했습니다. 기존 커밋은 다시 쓰지 않았습니다. 위 원 기록은 역사 기록으로 그대로 둡니다. 원 기록의 messagingResidual 수치(Chromium 37.9ms·Firefox 52ms·WebKit 40ms, "exceeded")는 `zari-bench-1` 정의에서 나온 값이며 **전송 비용이 아닙니다**. 이 보완으로 대체합니다.

- 이유: INV-01 조사(PR #30의 `docs/INV01_MESSAGING_RESIDUAL.md`)에서 `workerMs − directMs`가 오래 걸리는 Rust 명령(activateProject·startSearch)을 Worker와 페이지에서 따로 실행한 **계산 시간 편차**를 재고 있음을 확인했습니다. 같은 실행 안에서 분리한 실제 전송은 908KB 요청에서도 p95 1.9ms 이하였습니다.
- `apps/web/tests/bench-entry.ts`(test build 전용, 앱 빌드 미포함): `src/worker/entry.ts`와 같은 메시지 처리에 Worker 내부 `handle_json` 시간 측정을 더했습니다. 응답 문자열은 그대로 보내고, 시간은 그 뒤에 별도 메시지로 보냅니다. 운영 `entry.ts`는 바꾸지 않았습니다.
- `apps/web/tests/harness.ts`: `spawnTimedWorker()`와 `workerComputeMs`를 추가했습니다. 왕복 시간은 응답 문자열 수신 시점까지만 잽니다.
- `apps/web/tests/browser/bench.spec.ts`:
  - warm 단계는 계측 Worker를 씁니다.
  - `transportMs = workerMs − workerComputeMs`를 messagingResidual로 씁니다.
  - `crossRealmDeltaMs = workerComputeMs − directMs`는 참고값으로만 남깁니다.
  - 최댓값으로 집계하는 stage 행에는 최댓값을 낸 (fixture, command)를 `at`으로 기록합니다.
  - 아티팩트 contract를 `zari-bench-2`로 올렸습니다.
  - 예산·fixture·oracle 대조는 바꾸지 않았습니다.
- `docs/TEST_STRATEGY.md` §10에 위 정의를 반영했습니다.
- `package.json`: `@axe-core/playwright`를 `^4.13.0`에서 lockfile과 같은 `4.13.0`으로 정확히 고정했습니다(다른 devDependencies와 같은 정책). lockfile은 `npm install --package-lock-only`로 갱신했고, 루트 선언 한 줄만 바뀌었습니다.

재측정(`npm run bench:browser -- --project=chromium`, cold 20·warm 50, 10개 테스트 통과·모든 oracle 일치). 환경은 Chromium 141.0.7390.37 headless, Intel Xeon 2.10GHz 4코어, 16 GiB, Node 24.19.0입니다.

| stage | p95 | 목표 | 판정 | 최댓값 위치 |
|---|---|---|---|---|
| wasmTransferCompile | 448.5ms | 1000ms | met | — |
| normalization | 18.5ms | 20ms | met | bench-normalize-reference/normalizeInput |
| searchStep | 0.5ms | 8ms | met | bench-search-cancel/stepSearch |
| messagingResidual | **1.6ms** | 10ms | met | bench-search-adversarial/activateProject |
| serialization | 9.2ms | 20ms | met | bench-search-adversarial/activateProject |
| cancelAck | 0.5ms | 100ms | met | bench-search-cancel/cancelSearch |
| draftTransaction | 12.0ms | 50ms | met | — |
| snapshotSaveReload | 46.9ms | 200ms | met | — |

참고값 `crossRealmDeltaMs` p95는 명령별로 최대 34.0ms(adversarial startSearch)였습니다. 원 정의가 "잔여비용"으로 보고하던 크기가 바로 이것입니다.

남은 한계:

- Firefox·WebKit은 이 환경에 없어 `zari-bench-2`로 재측정하지 않았습니다. 두 엔진의 messagingResidual은 **미측정**입니다(원 기록 값은 대체됨). serialization(Firefox 28ms)과 normalization(WebKit 27ms)의 원 기록 초과도 이 환경에서는 확인하지 않았습니다.
- normalization p95는 같은 host에서도 14.0ms(INV-01 재현)와 18.5ms(이번)로 흔들렸고, 원 작성자 host에서는 33.7ms였습니다. 목표 20ms에 가까워 host에 따라 판정이 바뀝니다. 기준 host와 브라우저는 아직 정하지 않았습니다.
- wasmTransferCompile(cold) p95는 INV-01 재현 때 181.9ms, 이번에 448.5ms로 같은 host에서도 차이가 큽니다. 목표 안이지만 cold 수치의 편차가 큽니다.
- 문서 목표 중 첫 유효 후보 시간, 검증·BOM·확정 시간, React 반영 시간은 여전히 측정하지 않았습니다.
- GitHub Actions는 사용량 한도로 이 HEAD에서도 실행되지 않습니다.

이 보완의 작성자도 자신의 변경에 PASS를 부여하지 않습니다. 독립 read-only review(GROK 이후 GLM)는 새 HEAD를 대상으로 하며, merge는 User만 결정합니다.

## 이전 구현: ZARI-009 복구·프라이버시·이식 가능한 로컬 프로젝트 (작성자 DEVIN local CLI)

정본 작업은 GitHub issue #25이며 base는 ZARI-008 병합 후 main
`178f6289542ba67f3da52237f3cab1a8072b3150`입니다. 브랜치
`devin/zari-009-recovery-privacy`에서 작업했고 Cloud Devin·production
runner·`runtime_enabled=true`는 사용하지 않았습니다. 인증·클라우드 동기화·
외부 사진 분석·백그라운드 텔레메트리는 범위 밖이며 추가하지 않았습니다.

구현한 범위:

- `persistence/export.ts` + `features/project/transfer.ts` +
  `repository.commitImport`: 트랜잭션 내보내기/가져오기. 보내기 봉투는
  프로젝트·draft·입력·스냅샷·진행·카탈로그·라이브러리·첨부 메타데이터와
  명시적 `excluded` 목록(사진 바이트·임시 로그 — 파일 스스로 불완전
  복사임을 선언)을 담습니다. 가져오기는 바운드 파싱(10 MiB·깊이 32)·봉투
  검사·행 봉투 가드·교차 참조(댕글링·중복 ID·다이제스트 불일치) → Rust
  `verifyRecord` → 사용자 검토 → 새 projectId로 원자 커밋 순서입니다.
  미지원 exportVersion·schemaVersion은 명시적 `unsupported_schema`로
  거절하고, recovery 파일은 가져오기 대상이 아니며, 실패한 stage/commit은
  기존 프로젝트와 절반 프로젝트를 남기지 않습니다. 소스 projectId는
  `importedFrom` provenance로 보존되고 라이브러리·격리는 건드리지 않습니다.
- `repository.duplicateProject`: 새 id·리비전 1·draft 세대 리셋으로
  복제합니다. 현재 입력·채택 스냅샷은 현재 입력 리비전과 일치할 때만
  다시 묶이며 실행 진행·편집 체인은 옮기지 않습니다.
- `persistence/db.ts` v2: `attachments` 스토어를 추가하고 v1 선언을
  유지해 in-place 업그레이드를 지원합니다. 마이그레이션 저널은 Dexie
  upgrade 트랜잭션 안에서만 기록되어 실제로 적용된 전환만 남습니다.
  오래된 빌드가 v2 DB를 여는 것은 IndexedDB 자체가 거절합니다.
- `features/attachments/`(model+image): 로컬 전용 사진 첨부 — JPEG·PNG·
  WebP만, magic-byte 일치 요구, 원본 10 MiB·디코드 2천만 픽셀·프로젝트당
  10장 한도, canvas 재인코드로 EXIF·위치가 제거된 표시용 사본을 저장하며
  원본임을 주장하지 않습니다. 추가·목록·삭제 어디에도 네트워크가 없고
  사진은 solver/입력 컨텍스트와 분리됩니다. 프로젝트 삭제는 첨부 바이트를
  같은 트랜잭션에서 지웁니다.
- `features/plan/csv.ts` + PlanScreen `구매 목록 CSV`: 항상 따옴표로 묶고
  선행 공백·제어문자를 벗겨낸 뒤 수식 트리거(`= + - @`)가 보이면 `'` 접두를
  붙이는 formula-safe CSV를 내보냅니다. 표시 텍스트와 같은 셀을 쓰므로
  미확인 offer fact가 스프레드시트에서 0·재고 있음이 되지 않습니다.
- `apps/web/public/sw.js` + `features/shell/offline.ts` + 빌드 플러그인
  `zari-build.json`: 버전별 동일 출처 앱셸 캐시. closeBundle에서 전체
  출력의 콘텐츠 다이제스트로 buildId를 계산하고, 서비스 워커는 manifest의
  모든 자산을 per-build 캐시에 stage한 뒤 탐색 경계에서만 원자 승격하며
  이전 완전 빌드를 유지합니다. 불완전 stage는 이전 빌드를 대체하지 않고,
  `builtAt` 역행은 거절하며, 프로젝트 데이터·사진·교차 출처 요청은 캐시하지
  않습니다. dev 빌드는 등록을 건너뜁니다.
- `app/ProjectsScreen.tsx`: 파일에서 가져오기(검토 패널 — 출처·건수·첨부
  바이트 제외 안내), 복제, 삭제(확인 패널), `· 가져옴` 라벨을 추가했습니다.
  `app/ProjectScreen.tsx`: 사진 패널(파생 사본임을 명시)을 추가하고 기존
  복구용 보내기·충돌·저장 실패 UX를 유지합니다. `index.html`+`favicon.svg`
  추가로 정적 404 요청을 제거했습니다.

실제로 실행한 검증(이 checkout에서 실행한 결과이며 CI·독립 감사를 대체하지 않습니다):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets
  --locked`, `cargo test --workspace --locked`: 통과 (75개).
- `npm run contracts:check`: 생성 DTO/schema/validators가 Rust 원본과 일치
  (95 fixture 구조 유효).
- `npm run typecheck`, `npm run lint`: 통과.
- `npm test`(vitest): 55개 통과 — 새 `transfer.test.ts`가 실 WASM harness로
  export→stage→commit 왕복, 미지원·손상·댕글링·중복·조작 스냅샷 거절,
  실패 commit의 절반 프로젝트 부재, 복제 규칙, 첨부 한도·가드, v1→v2 업그레이드
  저널, 원자 삭제, 격리 원본 복구 보내기를 검증합니다.
- `npx playwright test`: 26개 통과 — 새 `portable.spec.ts`가 실 Chromium에서
  보내기→가져오기 왕복, 복제, 잘못된·미래 버전 가져오기 거절, 손상 격리와
  복구 다운로드, 사진 추가·삭제의 네트워크 0 확인, 프로젝트 삭제의 연쇄
  제거, 오프라인 재방문(완전 빌드 실행), 불완전 stage 승격 거부를 검증합니다.
- `npm run test:parity`: 95 fixture native↔browser WASM 대조 일치.
- `node scripts/check-design-tokens.mjs --self-test`: 통과 (33/33).
- `npm run build`: 프로덕션 빌드 + `zari-build.json` manifest 생성 성공.

미구현·한계: 보내기 파일에 사진 바이트가 없으므로 가져오기 후 첨부는
재추가가 필요합니다(파일이 제외를 스스로 선언). 오래된 탭/새 빌드의 DB
다운그레이드 보호는 IndexedDB 자체 메커니즘이며 별도 브라우저 경로
테스트는 없습니다. 브라우저 저장소는 백업이 아니며 UI도 그렇게 표기합니다.
가져온 `accepted` 표시는 파일의 사용자 선택을 옮긴 것으로 현재 적합성의
보증이 아닙니다.

작성자는 자신의 변경에 PASS를 부여하지 않습니다. 다음 단계는 독립 read-only
review(GROK 이후 GLM, 동시 1명)이며 merge는 User만 결정합니다.

## 이전 구현: ZARI-008 실제 카탈로그·보유 수납함·실행 진행 (작성자 DEVIN local CLI)

정본 작업은 GitHub issue #23이며 base는 ZARI-007 병합 후 main
`ab95a53e657144fc7281623d564c887512468b64`입니다. 브랜치
`devin/zari-008-real-catalog`에서 작업했고 Cloud Devin·production
runner·`runtime_enabled=true`는 사용하지 않았습니다. 도메인/스키마 재설계·
baseline 승인·merge는 범위 밖이며 수행하지 않았습니다.

구현한 범위:

- `core/protocol.rs`: capability·command `validateCatalog`, 이벤트
  `catalogValidated`(snapshot·diagnostics — `validateCandidate`와 같은 삼중)를
  추가했습니다. system identity로 실행되는 무상태 연산으로, Rust가 전체
  카탈로그를 검증하고 digest를 계산해 유효한 경우에만 불변
  `CatalogSnapshot`을 반환합니다. 거절된 import는 `snapshot: null`이며
  스냅샷이 없습니다. 저장·pin·활성화·context 변경을 하지 않습니다.
- 공유 fixture 4종(`fixtures/domain/catalog-import-*.json`, manifest 등록):
  유효 import·구조 위반·디코드 오류·unknown 상업 필드 보존 —
  `snapshotDigest` 핀으로 byte-stable identity를 고정했습니다.
- `worker/client.ts`: `validateCatalog` → `catalogValidated` 매핑과
  capability 요구를 추가했습니다.
- `features/catalog/import.ts` + `manager.ts`: 수동 입력·CSV·JSON을
  `CatalogImportDto`로 조립하고, Rust `normalizeCatalogFields` →
  `validateCatalog` 순서로 staged 검증합니다. 검증 전에는 어떤 입력도
  카탈로그로 쓰이지 않고, `commit` 시에만 digest 키로 영속화합니다.
  digest는 호스트가 만들지 않고 Rust가 계산한 값입니다.
- `features/owned/model.ts` + `manager.ts`: 보유 수납함을 프로젝트 입력
  캐리어로 Rust `normalizeInput`에 통과시켜 물리적 fact를 by-value로
  정규화한 뒤 라이브러리에 영속화합니다. CAS revision 검사가 편집·삭제를
  보호하고 unknown 물리 fact는 0·기본값으로 채워지지 않습니다.
- `persistence/db.ts` + `repository.ts`: `listCatalogs`·`putCatalog`,
  보유 수납함 목록·저장·삭제(revision CAS), `setActionStep`·
  `actionProgressFor`(프로젝트·input revision·planSnapshotId·stepId 키 —
  수용된 스냅샷 바인딩과 선행·후속 단계 순서를 강제)를 추가했습니다.
  `export.ts`가 카탈로그 행과 보유 라이브러리를 보내기에 포함합니다.
- `features/project/session.ts`: `setCatalogPin`(다음 입력 커밋에 묶일
  정확한 catalog digest), `upsertOwnedContainer`/`removeOwnedContainer`
  (draft에 by-value 삽입), `toggleActionStep`·`loadActionProgress`
  (수용 바인딩에만 진행을 연결하고 오래된 바인딩의 진행은 옮기지 않음)을
  추가했습니다.
- `app/CatalogScreen.tsx`(`#/catalog`): staged import UI(수동·CSV·JSON —
  진단 표시, 검증 전 미커밋)와 보유 수납함 라이브러리, 카탈로그 목록의
  `데모 · 합성 데이터`/`가져온 카탈로그` 출처 라벨을 추가했습니다.
- `app/ProjectScreen.tsx`: 카탈로그 pin 선택(목록에 없는 pin은 그대로
  표시)과 프로젝트 draft의 보유 수납함 연결·제거를 추가했습니다.
- `app/PlanScreen.tsx`: BOM에 재고·배송·링크 열과 상품 소계·배송비 합계·
  합계 행을 추가하고, offer fact의 unknown은 `미확인`으로 표시해 0·재고
  있음·확인됨으로 올리지 않습니다. 실행 순서에 수용된 스냅샷 바인딩의
  단계별 진행 체크박스를 추가했습니다 — 선행 단계가 끝나지 않은 단계는
  잠기고, 미수용 계획에는 진행이 비활성으로 표시됩니다.
- 회귀 수정 2건: `focus-context` 안내 줄이 blur 시 unmount되어 버튼이
  pointerdown~pointerup 사이에 이동해 react-aria press가 취소되던 결함을,
  빈 줄을 예약해 해결했습니다. BOM 표는 `.table-scroll` +
  `contain: inline-size`로 390px 뷰포트에서 문서 오버플로를 막았습니다.

실제로 실행한 검증(이 checkout에서 실행한 결과이며 CI·독립 감사를 대체하지 않습니다):

- `cargo fmt --check`, `cargo test --workspace`, `cargo clippy
  --workspace --all-targets --all-features -- -D warnings`: 통과 —
  capability 목록 테스트에 `validateCatalog` 광고를 반영했습니다.
- `npm run contracts:check`: 통과 — 생성 DTO/schema/validators가 Rust
  원본과 일치(95 fixture 구조 유효).
- `npm run wasm:build`: wasm-bindgen 0.2.128 실 WASM 빌드 성공.
- `npm run typecheck`, `npm run lint`: 통과. 단위 harness의 fake port
  capability 목록에 `validateCatalog`를 추가했습니다.
- `npm test`(vitest unit): 43개 통과 — `catalogOwned.test.ts`가 실 WASM
  harness로 staged import 검증·거절·커밋 영속화, 보유 수납함 by-value
  등록·CAS 충돌, 실행 진행의 스냅샷 바인딩·선행/후속 강제를 검증합니다.
- `npx playwright test --grep-invert "@parity|@capture"`: 17개 통과 —
  새 `catalog.spec.ts`가 실 Chromium+WASM Worker로 수동 import의
  stage→Rust 검증→commit 영속화·거부된 JSON 미목록·합성 라벨 유지,
  보유 수납함 등록·reload 유지, 수용 계획의 진행 기록·reload 유지를
  검증합니다.
- `npm run test:parity`: 95 fixture native↔browser WASM 대조 일치
  (4개 catalog-import fixture 포함).
- `node scripts/check-design-tokens.mjs --self-test`: 통과 (33/33).
- `npm run build`: 프로덕션 빌드 성공.

미구현(이 task의 범위 밖): 구매 링크 열 외의 실제 주문 실행, 판매처 API
연동·실시간 재고(상업 접근은 미승인), catalog 행의 UI 단위 편집(재import로
대체), 서버 동기화, production runtime. 합성 카탈로그는 시연용 데이터이며
실제 상품·재고·가격이 아니고, 가져온 카탈로그는 입력된 출처 기준 라벨만
표시합니다.

작성자는 자신의 변경에 PASS를 부여하지 않습니다. 다음 단계는 독립 read-only
review(GROK 이후 GLM, 동시 1명)이며 merge는 User만 결정합니다.

## 이전 구현: ZARI-007 신뢰 가능한 편집과 비교 가능한 대안 (작성자 DEVIN local CLI)

정본 작업은 GitHub issue #21이며 base는 ZARI-006 이후 main
`9807bf30cf1df37bab345ae6cbcc0cc542335948`입니다. 브랜치
`devin/zari-007-trustworthy-editing`에서 작업했고 Cloud Devin·production
runner·`runtime_enabled=true`는 사용하지 않았습니다. 도메인/스키마 재설계·
baseline 승인·merge는 범위 밖이며 수행하지 않았습니다.

구현한 범위:

- `core/edit.rs`: `evaluate_layout_edit` — 불변 `PlanSnapshot`의 무결성
  (구조 검증·digest 일치)과 현재 input/catalog digest 범위를 확인한 뒤
  `LayoutEditCommand` 하나를 적용하고 `finalize::evaluate_candidate`로
  전체 배치를 재검증합니다. 명령 수준·차단 검증 실패는 snapshot 없이
  구조화된 진단(unknown_placement, edit_base_not_in_scope,
  edit_source_required/mismatch/not_in_scope, dangling_variant_ref,
  offer_not_for_variant, digest_mismatch)으로 설명되고, provisional
  결과가 verified BOM으로 새지 않습니다. 부모 이동은 자식(contained)
  placement의 변환을 함께 옮기고 수량 분배는 유지됩니다.
- `core/protocol.rs`: capability·command `evaluateLayoutEdit`, 이벤트
  `editEvaluated`(report·snapshot·diagnostics — `validateCandidate`와 같은
  삼중), fixture 연산 `EvaluateLayoutEdit`과 `snapshotDigest: null`(거절에
  스냅샷 없음) oracle을 추가했습니다.
- 공유 fixture 6종(`fixtures/domain/edit-*.json`, manifest 등록): 허용
  이동·공간 밖 이동·허용/금지 회전·restore·알 수 없는 placement —
  `snapshotDigest` 핀으로 byte-stable identity를 고정했습니다.
- `worker/client.ts`: `evaluateLayoutEdit` → `editEvaluated` 매핑과
  capability 요구를 추가했습니다.
- `persistence/db.ts` + `repository.ts`: `EditChain`(inputDigest·
  baseSnapshotId·headSnapshotId·bounded undo/redo 전이 목록)을
  `DraftRow.edit`에 보존하고, `commitEditSnapshot`이 base+result 스냅샷의
  현재 input digest 일치·바이트 동일성을 확인한 뒤 직렬화된 CAS로 체인과
  함께 원자 기록합니다. `accepted`는 편집으로 바뀌지 않습니다.
- `features/project/session.ts`: `EditState`(선택·pending ghost·기각
  설명·chain base·검증된 head·undo/redo)를 추가하고,
  `requestLayoutEdit`/`selectPlacement`/`undoEdit`/`redoEdit`을 구현합니다.
  응답은 단조 `editSeq`·세션·context·input 경계로 fence되어 늦은 응답이
  새 명령을 덮지 못하고, `StaleRequest`는 pending만 정리합니다. undo/redo는
  매번 새 request id로 `restoreLayout`/원 명령을 재검증하며 오래된 토큰을
  되살리지 않습니다. 입력 커밋으로 digest가 바뀌면 체인 전체를 폐기하고,
  같은 입력 재열 때만 스냅샷 행이 모두 존재하면 체인을 복원합니다.
- `features/plan/view.ts` + `app/PlanScreen.tsx`: 배치 선택(도면 rect·목록
  버튼), inspector(X/Y/Z 수치 입력·허용 방향 라디오·variant/판매처 선택 —
  허용 방향 fact가 unknown이면 회전을 잠그지 않고 생략), pending ghost
  (점선·`검증 중` 라벨, BOM/비용 미반영), 기각 설명(Rust 진단+실패 check
  매핑), 되돌리기/다시 실행 버튼, 편집안 섹션과 `이 편집안을 채택`을
  추가했습니다. 키보드: 화살표 10mm(Shift 1mm)·R 회전·Ctrl+Z/Shift+Z/Y.
  후보 카드는 같은 공간 치수의 `viewBox`로 그리는 `PlanThumb`를 붙여 축척이
  같음을 보장합니다(물리 중복 제거는 기존 solver 키를 재사용).

실제로 실행한 검증(이 checkout에서 실행한 결과이며 CI·독립 감사를 대체하지 않습니다):

- `cargo fmt --check`, `cargo test --workspace`: 통과 —
  `crates/core/tests/edit.rs` 6개(허용 이동/공간 밖/허용·금지 회전/
  restore/unknown placement 직접 호출) 포함, 기존 capability 테스트에
  `evaluateLayoutEdit` 광고를 반영.
- `npm run contracts:check`: 통과 — 생성 DTO/schema/validators가 Rust
  원본과 일치(91 fixture 구조 유효).
- `npm run wasm:build`: wasm-bindgen 0.2.128 실 WASM 빌드 성공.
- `npm run typecheck`, `npm run lint`: 통과. 단위 harness의 fake port
  capability 목록에 `evaluateLayoutEdit`를 추가했습니다.
- `npm test`(vitest unit): 35개 통과 — session에 실 WASM으로 편집→검증
  head·undo/redo restore·체인 영속·재열 복원, 기각 설명+스냅샷 없음,
  superseded 응답 fence, 입력 커밋 시 체인 폐기를 추가했습니다.
- `npx playwright test --grep-invert "@parity|@capture"`: 14개 통과 —
  새 `edit.spec.ts`가 실 Chromium+WASM Worker로 선택→검사→수치 이동
  거절 설명→허용 이동 검증·편집안 생성→undo/redo→Ctrl+Z/Shift+Z→동일
  viewBox thumbnail→실 reload 체인 복원→입력 변경 시 체인 폐기→390px
  inspector를 검증합니다.
- `npm run test:parity`: 91 fixture native↔browser WASM 대조 일치
  (6개 edit fixture 포함).
- `node scripts/check-design-tokens.mjs --self-test`: 통과 (33/33).

미구현(이 task의 범위 밖): 드래그 편집, 임의 자유 회전(도메인 Orientation은
`upright0`/`upright90`만 존재), undo/redo의 경로 단위 부분 복원(현재 범위는
DOMAIN_MODEL의 layout-only chain), catalog import(008), 서버 동기화,
production runtime. 합성 카탈로그는 시연용 데이터이며 실제 상품·재고·
가격이 아닙니다.

작성자는 자신의 변경에 PASS를 부여하지 않습니다. 다음 단계는 독립 read-only
review(GROK 이후 GLM, 동시 1명)이며 merge는 User만 결정합니다.

## 이전 구현: ZARI-006 검증된 계획 수직 슬라이스 (작성자 DEVIN local CLI)

정본 작업은 GitHub issue #18이며 base는 ZARI-005 이후 main
`35dc9ce864aa7487c200de93675dc4d3014a8d87`입니다. 브랜치
`devin/zari-006-verified-plan-slice`에서 작업했고 Cloud Devin·production
runner·`runtime_enabled=true`는 사용하지 않았습니다. 도메인/스키마 재설계·
baseline 승인·merge는 범위 밖이며 수행하지 않았습니다.

구현한 범위:

- `persistence/repository.ts`: `acceptSnapshot` — PlanSnapshot 행과
  프로젝트 accepted 바인딩을 하나의 트랜잭션으로 기록하되 `projectRevision`
  CAS, `currentInputDigest`/`catalogPin` 일치, 카탈로그 행 존재, 동일 키
  스냅샷의 바이트 동일성을 요구합니다. 거절은 `conflict`·`stale_input`·
  `binding_mismatch`로 구분하고 내용이 다른 기존 행은 `record_corrupt`로
  덮어쓰지 않습니다.
- `features/project/session.ts`: plan 상태(전략 결정·검색 진행/종료·대안·
  거절 후보·선택·채택 바인딩)를 세션에 연결하고 `startSearch`/`cancelSearch`/
  `selectAlternative`/`acceptPlan`/`isCurrentSnapshot`을 제공합니다.
  accept는 Worker `verifyRecord` 재검증 뒤 repository CAS를 거치며, 입력
  커밋으로 리비전이 바뀌면 진행 중 검색을 폐기하고 새 context를 설치합니다.
- `features/plan/view.ts` + `app/PlanScreen.tsx`: 선택된 PlanSnapshot 하나를
  평면/정면 SVG, 배치 목록, 미배치(사유·수량 미확인 포함), 독립 검증 결과,
  BOM(구매 없음은 명시적 상태), 실행 단계로 투영합니다. UI는 도메인 수치를
  재계산하지 않고 snapshot fact를 그대로 옮깁니다. 경로는
  `#/project/<id>/plan`이며 측정 화면과 왕복합니다.
- `app/sessionRegistry.ts`: 화면 전환 시 React가 새 화면의 acquire를 기존
  화면의 release보다 먼저 실행하므로, refcount + 한 macrotask 지연 close로
  살아있는 세션을 닫아버리는(`disposeProject` 후에도 context가
  'installed'로 남는) 경합을 없앴습니다.
- 데모 fixture: staging `minY`를 -400으로 고쳐 실제 anchor가 생기게 하고,
  `var-2`/`offer-2`를 추가해 구매 포함 계획이 실제로 상위 후보가 되게 했으며,
  카탈로그 digest를 새 내용에 맞춰 갱신했습니다(`249cfb41…`, draft.ts의
  CATALOG_PIN과 일치).

수정한 실제 결함(회귀 테스트 포함):

- `Op::Advance` 롤백 누락: 빈 옵션(생성 객체 0)의 Advance 프레임이 마크 없이
  팝되어 해당 옵션의 unassigned 항목이 형제 옵션으로 새어 후보가 같은
  ordinal을 배치+미배치로 보고 `ordinal_partition_overlap`에 걸렸습니다.
  Advance 프레임의 마크를 continuation 프레임으로 넘겨 경계를 보존합니다.
- `step(allowance)` 정지: `RunEval`은 `64+p²+4a`로 256(프로토콜 허용 하한)
  이상이 될 수 있는데, 비용이 남은 양보다 크면 실행 없이 Progress를 반환해
  pump가 진행 없는 이벤트를 무한 수신했습니다. 이제 한 스텝에 분할 불가능한
  op 하나는 반드시 실행합니다(allowance 초과분은 그 한 개에 한정).
- `open` 시 `skipWriteIfSame` reconcile이 normalize 왕복 후에도 staleInput을
  지우지 않아 재연 프로젝트가 영구 dirty로 보이던 것을 수정했습니다.
- Worker crash 후 lifecycle이 'ready'로 돌아올 때 context가 이전 세션의
  'installed'로 남아 검색이 `project_not_active`로 실패하던 것을, 실패/복구
  시점에 context를 명시적으로 낮추도록 수정했습니다.

실제로 실행한 검증(이 checkout에서 실행한 결과이며 CI·독립 감사를 대체하지 않습니다):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets
  --locked -- -D warnings`, `cargo test --workspace --locked`: 통과 —
  solver 14개(새 회귀 3개: 빈 옵션 unassigned 누수, 허용치 이하 op 비용의
  종료, 번들 데모의 구매+무구매 대안) 포함.
- `npm run contracts:check`, `npm run typecheck`, `npm run lint`: 통과.
- `npm test`: unit 33개 — session에 실 WASM 검색 완료/accept CAS 저장·
  재열 복원/stale_input 거절/취소 후 재검색/Worker crash 실패 보고를 추가.
- `npm run test:browser -- --project=chromium`: 13개 통과 — plan.spec 3개가
  실 Chromium+WASM Worker로 동일 스냅샷 SVG/검사/BOM/가이드, accept→실
  reload 복원, 입력 변경 시 stale 표시+CAS 거절, 취소→재검색, 390px을 검증.
- `npm run test:parity`: 85 fixture native 대조 일치.
- `node scripts/check-design-tokens.mjs --self-test`: 통과.

미구현(이 task의 범위 밖): catalog import(008), 서버 동기화, 임의 편집/드래그
도구, production runtime, 실 상품 연동. 합성 카탈로그는 시연용 데이터이며 실제
상품·재고·가격이 아닙니다.

작성자는 자신의 변경에 PASS를 부여하지 않습니다. 다음 단계는 독립 read-only
review(GROK 이후 GLM, 동시 1명)이며 merge는 User만 결정합니다.

## 이전 구현: ZARI-005 저장 측정 흐름과 Worker 수명주기 (작성자 DEVIN local CLI)

정본 작업은 GitHub issue #15이며 base는 ZARI-004 병합 커밋
`2bfd9f79441dc57370d7249f60aea6b44cbae62a`입니다. 브랜치
`devin/zari-005-worker-lifecycle`에서 작업했고 Cloud Devin·production runner·
`runtime_enabled=true`는 사용하지 않았습니다. 도메인/스키마 재설계·서버 동기화·
baseline 승인·merge는 범위 밖이며 수행하지 않았습니다.

구현한 범위:

- `persistence/db.ts`: Dexie 스키마 v1 — projects·inputs·drafts·snapshots·
  ownedContainers·catalogs·actionProgress·metadata 스토어와 행별 envelope guard.
  더 새로운 `schemaVersion`은 `unsupported_schema`(보존·쓰기 거부), 형식 위반은
  `record_corrupt`로 구분하며 읽기에서 복구·기본값 대체를 하지 않습니다.
- `persistence/repository.ts`: 탭당 직렬 write queue, `projectRevision` CAS로
  두 탭의 silent last-write-win 차단, draft generation stale fence,
  normalize→커밋 단일 트랜잭션(draft+input+project 동시 기록), quarantine
  (10건/10MiB 상한), 프로젝트 범위 삭제.
- `persistence/export.ts`: 표준/복구 export envelope — 각 레코드 digest 동봉,
  quarantine 원본 바이트 포함, 미구현 attachments는 명시적 제외 목록으로 표기.
- `worker/client.ts`: `systemRequest`(system identity의 verifyRecord 경로 —
  project activation 없이 무결성 검사 가능), per-request timeout, meta 정합·
  stale·순서 fencing 유지.
- `worker/controller.ts`: `WorkerController`(ensure/recover/dispose와
  lifecycle 이벤트 — pending은 항상 reject, 조용한 재시도 없음)와
  `SearchPump`(연속 검색의 host macrotask 스케줄링, bounded stepSearch,
  cooperative cancel + hard-timeout, stall watchdog, crash→onFailed).
- `features/project/`: raw draft 조작(`items.<id>`는 배열에서 id로 탐색),
  `project_measurement` 문법과 정합하는 MEASUREMENT_FIELDS, `ProjectSession` —
  open 시 `verifyRecord` 무결성 검사·손상 격리·context 설치/열화,
  autosave+commit reconcile(normalize→CAS commit→activate handshake),
  단위 변경은 Rust `formattedFields` 응답과 원자적으로 커밋(JS 변환 없음),
  BroadcastChannel 다중 탭 충돌 감지, reloadLatest/saveAsCopy/export 복구,
  저장 실패 시 close 차단.
- `app/`: hash router(`#/projects`·`#/project/<id>`·`#/probe`), 프로젝트
  목록/생성 화면, 측정 편집 화면(저장 상태·diagnostics·정규화 값·충돌/손상/
  워커 패널·export), 기존 probe 화면 이동, 탭당 repository+controller 공유.

실제로 실행한 검증(이 checkout에서 실행한 결과이며 CI·독립 감사를 대체하지 않습니다):

- `npm run typecheck`, `npm run lint`: 통과.
- `npm test`: unit 28개 — repository 9(CAS 충돌·손상·미지원 버전·
  quarantine·사본 복구), client 7(stale/순서/crash fencing), searchPump 5
  (명시적 protocol-harness 표기), session 8 — `WasmPort`가 실제 zari_wasm
  Runtime을 구동해 verifyRecord·normalize·activate·실 solver step/cancel을
  검증(실 Rust 계산이며 transport만 대체).
- `npm run test:browser`: 10개 통과 — project 7(생성/편집/저장/실 reload,
  invalid raw text 보존, Rust 단위 변환, A→B 전환 fencing, 두 번째 탭 충돌,
  주입된 저장 실패, Worker crash/retry, 390px) + probe 3(경로 `#/probe`로 갱신).
- `npm run test:parity`: 85 fixture native Rust와 실제 Chromium Worker/WASM
  전부 일치(`search-cancelled` 등 runSearch 4개 포함 — 실 solver 취소 증거).
- `node scripts/check-design-tokens.mjs --self-test`: 33/33 통과.

검증 중 발견해 수정한 결함:

- `setUnit`이 새 단위를 draft에 먼저 기록한 뒤 format을 요청해 Rust가
  '600'을 600cm(6000mm)로 해석 — 프로토콜대로 matching `formattedFields`
  응답과 단위를 원자적으로 커밋하도록 수정.
- `items.<id>` 필드 경로를 맵 키로 해석해 ProjectScreen 렌더가 붕괴 —
  배열 요소의 `id`로 탐색하도록 수정(Rust `project_measurement` 문법과 정합).
- 이미 ready인 Worker로 프로젝트를 다시 열 때 lifecycle 이벤트가 발생하지
  않아 worker 표시가 'uninitialized'로 고착 — open 시 현재 상태를 동기화.
- searchPump harness의 `searchCompleted` fixture가 `SearchResult` 스키마를
  위반해 client가 worker를 폐기 — 실제 계약 형태로 수정.

미구현(이 task의 범위 밖): snapshot 수용·도면·BOM·실행 가이드(006+),
catalog import/validateCatalog(008), 서버 동기화, production runtime.
IndexedDB는 이 기기의 내구 저장소이며 서버 백업으로 취급하지 않습니다.
손상·미지원 레코드는 복구용 export로 보존되고 현재 계획으로 승격되지 않습니다.

작성자는 자신의 변경에 PASS를 부여하지 않습니다. 다음 단계는 독립 read-only
review(GROK_BUILD 이후 GLM, 동시 1명)와 issue #15의 AUDIT_FLOOR이며,
merge는 User만 결정합니다. ZARI-001 화면 baseline은 draft 그대로입니다.

## 이전 구현: ZARI-004 규칙→전략→레시피→유계 배치 탐색 solver (작성자 DEVIN local CLI)

정본 작업은 GitHub issue #13이며 base는 ZARI-003 병합 커밋
`2bc56c73e9db78a0c65c0303f443dd7e50c1ce8a`입니다. 브랜치
`devin/zari-004-resumable-solver`에서 작업했고 Cloud Devin·production runner·
`runtime_enabled=true`는 사용하지 않았습니다. UI 재설계·baseline 승인·merge는
범위 밖이며 수행하지 않았습니다.

구현한 범위:

- `crates/solver`: 규칙 레지스트리→`StrategyDecision`→recipe-bound 옵션→증분
  패킹→외부 배치 anchor→offer 튜플 열거까지의 결정적 생성 체인. 지원 전략은
  MinimumPurchase·FrequencySeparation·ActivityGrouping·ActiveReserveSeparation·
  OneActionAccess이며 각 결정은 zone·reason·priority·assumption을 동반합니다.
- 재개 가능한 탐색 기계: 숨은 재귀 없는 명시적 `Frame` continuation 스택,
  롤백 마크, per-step work-unit allowance와 node budget, 대안 수 cap,
  명시적 종료 사유(`scopeComplete`·`budgetExhausted`·`cancelled`).
  allowance보다 비용이 큰 op은 실행하지 않고 진행 없이 보존합니다(스텝 분할
  불변성). 취소는 임의 프레임에서 즉시 관측됩니다.
- 패킹: 직접 배치, 알려진 가용 수량만큼만 할당되는 보유 컨테이너
  (unknown 가용성은 `owned_availability_unknown` 계열 제한으로 보존),
  pull-금지 품목 조기 배제, `must_stay_together`·호환 클러스터 원자 패킹,
  unknown 기하의 조건부 부착, 빈 컨테이너 배치 미생성, 기존 개방 target
  우선·신규 target 결정적 확장, AllowMultiple의 결정적 조합 확장과
  그룹별 옵션 cap(직접 배치 옵션은 항상 생존).
- 배치: 방향 열거(`Upright0`→`Upright90`), nominal extent, 바닥 고도,
  벽 간격, footprint, hard zone, 형제 충돌·이격, 물리 solid, 개폐 범위,
  staging·장애물 sweep, hard 1-action 접근의 생성측 사전 검사. unknown 사실은
  hard 실패로 취급하지 않고 nominal 후보를 방출해 독립 검증기가 conditional을
  보고하게 합니다(unknown 내경→nominal clearance anchor, unknown 바닥
  고도→`z=0` nominal).
- offer/비용: 사용 variant별 offer 슬롯(variant ID 정렬, 한 variant의 모든
  placement가 동일 선택을 공유 — validator의 per-variant 집계와 정합),
  완전히 알려진 hard budget 초과만 생성측에서 pruning(`CostAccumulator`와
  동일 산술), 미해결 offer 사실은 unresolved로 보존, 물리 dedup은 offer
  선택을 제외해 동일 물리 배치의 구매 변형이 하나의 유지 대안으로 경쟁,
  결정적 rank key와 bounded 대안 유지.
- 독립 검증 경계: solver의 nominal 검사는 생성측 pruning일 뿐이며 모든
  수용 후보는 `evaluate_candidate`→accepted finalizer 경계를 통과해야
  `SearchAlternative`로 발행됩니다. 성공 캐시 공유·자기 검증 없음.
- 레이아웃 조립: 품목당 하나의 unassigned 레코드(ordinal range 병합,
  `UnknownQuantity` 포함), 호환성 차단 품목의 정직한 표현, 전체 신규
  컨테이너 placement의 완전한 offer 선택.
- protocol: `proposeStrategies`/`startSearch`/`stepSearch`/`cancelSearch`
  command와 `strategiesProposed`/`searchStarted`/`searchProgress`/
  `searchCompleted`/`searchCancelled` event, Runtime의 search handle과
  종료 후 요청 fencing, `SearchEngine`/`SearchSession` trait,
  `DomainOperation::ProposeStrategies`·`RunSearch`와 `FixtureSearchStep`/
  `RunSearchSpec` fixture 경로(요청열은 Rust/WASM이 생성하고 native·browser
  동일). engine-less runtime은 검색 capability를 정직하게 제외합니다.
- `BUILD_ID = "zari-domain-3"`, `SOLVER_VERSION = "zari-solver-v1"`. WASM
  Runtime은 `SolverEngine`을 설치하고 TS client의 capability·buildId 검사를
  갱신했습니다.
- fixture: `strategies-proposed`·`search-scope-complete`·`search-budget-exhausted`·
  `search-cancelled`·`search-progress-window` 5개 추가(domain 85개),
  manifest 등록, 기존 80개 fixture의 `engineContext.buildId` 재고정과
  `solverVersion` 반영으로 바뀐 6개 candidate fixture의 `snapshotDigest`
  재계산·재고정.

실제로 실행한 검증(이 checkout에서 실행한 결과이며 CI·독립 감사를 대체하지 않습니다):

- `cargo fmt --all -- --check`: 통과.
- `cargo clippy --workspace --all-targets --locked`: solver·wasm 경고 0,
  zari-core의 선존 경고 1개(validator collapsible-if, ZARI-003 read-only 코드)만 잔존.
- `cargo test --workspace --locked`: 전체 통과 — core 55 + solver 11
  (전략 결정성·완전성, 취소, node/work-unit budget 소진, 부분 진행,
  컨테이너 패킹, 대안 유일성, 모든 유지 대안의 독립 검증 통과,
  구매 불가 직접 배치 대안, 반복 실행 결정성, 스텝 분할 불변성).
- `npm run contracts:generate` 후 `npm run contracts:check`: 통과(85개 fixture가
  Rust fixture schema에 적합, drift 없음).
- `npm run wasm:build`(wasm-bindgen 0.2.128 locked, wasm32-unknown-unknown),
  `npm run typecheck`, `npm run lint`, `npm test`(client 단위 6개): 통과.
- `npm run test:parity`: 같은 85개 fixture의 native Rust와 실제 Chromium
  Worker/WASM event가 전부 일치(4개 runSearch·1개 proposeStrategies 포함).
  `npm run test:browser`(probe 3개 흐름): 통과.

검증 중 발견해 수정한 결함:

- `EvalAnchor`가 object commit 후 다음 anchor 재열거 시 자기 commit을 되돌리지
  않아 `duplicate_id` 구조 거절이 발생 — `Uncommit` op으로 수정.
- `FinishPack`의 unassigned 로그가 롤백 마크 이전에 기록돼 옵션 0의 기록이
  후속 옵션으로 누수 — 마크 선취 후 기록으로 수정.
- 보유 컨테이너가 unknown 가용성으로 할당될 수 있던 문제 — 알려진 가용
  수량만큼만 할당하고 나머지는 제한으로 보존.
- unknown 내경/바닥 고도에서 후보가 생성측에서 소멸해 validator가
  unknown을 보고할 기회가 없던 문제 — nominal anchor/고도로 수정.
- 품목당 다수 unassigned 레코드가 `duplicate_unassigned`를 유발 — reason별
  병합이 아닌 품목당 단일 레코드(ordinal 병합)로 수정.
- allowance가 프로토콜 하한 미만이면 무거운 quantum에서 진행 없이 기아하는
  것이 정상 의미론임을 확인하고 테스트는 운용 allowance(≥1024)로 분할
  불변성을 검증.

미구현(이 task의 범위 밖): 전략 휴리스틱 최적화·ranking 품질 튜닝,
구획 내부 3D 적재, 실제 상품 데이터, 도면·실행 가이드 UI, IndexedDB 저장,
성능 측정·튜닝. solver의 nominal 통과는 물리 적합의 최종 주장이 아니며
발행 판정은 항상 독립 validator/finalizer가 내립니다.

작성자는 자신의 변경에 PASS를 부여하지 않습니다. 다음 단계는 독립 read-only
review(GROK 이후 GLM, 동시 1명)와 issue #13의 AUDIT_FLOOR이며, merge는
User만 결정합니다. ZARI-001 화면 baseline은 draft 그대로입니다.

## 이전 구현: ZARI-003 독립 검증과 PlanSnapshot 확정 (작성자 DEVIN local CLI)

정본 작업은 GitHub issue #11이며 base는 ZARI-002 병합 커밋
`c08e815fb6e309c54481f3dc59e2e8fab48680c1`입니다. 브랜치
`devin/zari-003-independent-validator`에서 작업했고 Cloud Devin·production runner·
`runtime_enabled=true`는 사용하지 않았습니다. solver·search pruning·UI는 이 task의
범위 밖이며 구현하지 않았습니다.

구현한 범위:

- `geometry`: 축 구간·cuboid·footprint, 방향별 치수, nominal/conservative envelope,
  삽입 sweep과 staging 부피 계산. unknown 불확도는 보수 근거에서 즉시 unknown이 됩니다.
- `validator`: 제안을 독립 재검증하는 `ValidationReport` — 외경·공간 경계, cavity
  수용, 형제 겹침, 부모 수용, support·elevation·하중 집계, aperture·삽입 경로·staging,
  파생 설치 순서(Kahn + 독립 재생), 작동 접근성, 방향·회전, 수량 보존(ordinal 분할·
  보유 상한), 구매 검증(재고·가격·배송·예산·offer/variant 정합·pack 잉여)을 각 check의
  nominal/conservative basis로 구분해 기록합니다. caller가 제공하는 통과 주장은
  존재하지 않으며 check는 pass·fail·unknown·notApplicable을 유지합니다. hard budget
  초과·구매 불가 Fail만 발행을 차단하고 soft budget 초과 Fail은 선호 위반으로
  report에 남되 snapshot을 차단하지 않습니다(N1 수정).
- `finalize`: catalog evidence 부분집합, 결정적 BOM(checked pack 산술·잉여·금액),
  비용 요약, prerequisite로 연결된 action DAG(acquire→arrive→install→transfer),
  SnapshotContent로부터 파생되는 content digest 기반 `PlanSnapshot`. 거절된 제안은
  snapshot을 발행하지 않고 conditional 제안은 계약이 허용하는 명시적 conditional
  snapshot만 발행합니다.
- `protocol`: `validateCandidate` command와 `candidateValidated` event, project
  context의 active input/catalog 저장, `DomainOperation::ValidateCandidate` fixture
  경로. 구조적 결함은 diagnostics와 함께 report·snapshot 없이 거절됩니다.
- `plan`의 `CandidateProposal`, `validate`의 `validate_strategy`와 candidate layout
  구조 검사(중복 ID·dangling 참조·ordinal 분할·purchase binding·전략 참조).
- fixture: domain 22개 candidate 사례(유효·conditional·적대적: ghost placement,
  dangling 참조, ordinal 중복, 보유 초과, 형제 겹침, 부유 support, 하중 초과,
  방향 금지, 공간 이탈, staging 차단, 1-action 접근 차단, hard budget, soft budget,
  미해결 offer, 구매 불가, 잘못된 variant/offer, decode 오류)와 manifest 등록.
- `tests/validator.rs`: 독립 oracle 11개 — naive interval 기하 oracle과 생산 코드 대조,
  수량 보존 수동 집계, 설치 순서 파생 검증, snapshot digest 재계산·왕복 검증,
  unknown→pass 불승격, BOM pack 산술 독립 재계산, soft budget advisory/hard budget
  차단 경계, 무컨텍스트 요청 거절, 악의적 형상 fail-closed.

실제로 실행한 검증(이 checkout에서 실행한 결과이며 CI·독립 감사를 대체하지 않습니다):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: 통과.
- `cargo test --workspace --locked`: 55개 통과(lib 11, bootstrap 9, domain 11, protocol 13, validator 11).
- `cargo run -p zari-core --locked --example fixture_runner -- fixtures`: 80개 통과.
- `npm run contracts:generate` 후 `npm run contracts:check`: 통과(80개 fixture가 Rust fixture schema에 적합, drift 없음).
- `npm run wasm:build`, `npm run typecheck`, `npm run lint`: 통과.
- `npm test`: Worker host 단위 검증 6개 통과(client capability·reply 매핑 갱신 반영).
- `npm run test:parity`: 같은 80개 fixture의 native Rust와 실제 Chromium Worker/WASM
  event가 전부 일치. `.wasm` 응답 로드를 실제로 대기한 뒤 `runDomainFixture`를 실행했습니다.
- `cargo tree -p zari-core --locked`: serde·serde_json·schemars·sha2·unicode-normalization
  계열만 확인; solver·탐색 의존성 없음(solver crate는 아직 존재하지 않음).

검증 중 발견해 수정한 결함:

- 무료 배송 offer에서 shipping 합계가 None으로 남아 `grand_total`이 `total_unknown`으로
  붕괴하던 문제 — 무료 배송을 명시적 0으로 기록하도록 수정.
- 삽입 순서 의존 방향이 반대였던 문제 — B의 sweep이 A의 최종 부피를 가로지르면 B가 먼저
  설치되어야 하는데 반대로 기록해 모든 교차 쌍이 `insertion_order_unsupported`로
  거절되던 것을 수정하고, 독립 replay로 순서를 재확인합니다.
- 순서를 증명할 수 없을 때(unknown)도 임의 순서가 `install_order`로 내려가 action DAG를
  오도하던 문제 — 증명된 순서만 DAG 근거로 사용하고 그 외에는 빈 순서로 둡니다.

감사 delta(N1): Astra KEEP_DRAFT 지적으로 `chk:bg:soft`의 Fail이 `CheckKind::Budget`
전체의 blocking 판정에 잘못 포함되어 PlanSnapshot 발행을 차단하던 것을 수정했습니다.
SOLVER.md § commercial은 hard budget만 거절 조건으로 정의하고 DOMAIN_MODEL.md는
hard/soft 예산을 별도 필드로 구분하므로, `blocking`은 emit 경로에서 check id로
결정해 `bg:soft`만 advisory로 둡니다. soft 초과는 `soft_budget_exceeded` Fail로
report에 그대로 남고 commerce는 conditional을 유지하며, `bg:hard`의 cap 초과와
`purchase_disallowed`는 계속 blocking입니다. report 내용이 실제로 바뀌었으므로
`candidate-contained-conditional`·`candidate-provisional`·`candidate-unresolved-offer`의
고정 snapshot digest를 Rust가 계산한 새 값으로 다시 pinning했고, 새
`candidate-soft-budget` fixture는 soft만 초과한 후보가 snapshot을 발행함을,
`candidate-hard-budget`·`candidate-purchase-disallowed`는 snapshot null 유지를
확인합니다.

미구현(이 task의 범위 밖): solver·search pruning·UI, 실제 상품 데이터, IndexedDB
저장·복원, 도면·실행 가이드 렌더링, 임의 3D 적재·안전 인증. conditional snapshot은
모든 조건이 통과했다는 뜻이 아니며 unknown은 계약상 conditional/blocked로 남습니다.

작성자는 자신의 변경에 PASS를 부여하지 않습니다. 다음 단계는 독립 read-only review
(GROK_BUILD 이후 GLM, 동시 1명)와 issue의 AUDIT_FLOOR(A3 validator audit + Class E
독립 검토)이며, merge는 User만 결정합니다. ZARI-001 화면 baseline은 draft 그대로입니다.

## 이전 구현: ZARI-002 동결 도메인 계약과 canonical fixture 교환 (작성자 DEVIN local CLI)

정본 작업은 GitHub issue #9/revision 1이며 base는 ZARI-001 병합 커밋
`4a6d3a59b0b9e03c1980d7e5d592e570fc55f664`입니다. 브랜치 `devin/zari-002-domain-interchange`에서
작업했고 Cloud Devin·production runner·`runtime_enabled=true`는 사용하지 않았습니다.

구현한 범위:

- `scalars`: LengthMm·ClearanceMm·PositionMm·Quantity·PackQuantity·UnitCount·MassGrams·
  MoneyKrw·Revision·WorkCount·Id·Digest의 고정 경계와 signed position·money·mass·u64 문자열
  파서. 비유한정·sub-mm·범위 초과·비canonical 숫자 문법은 구조적으로 거부됩니다.
- `facts`/`input`/`catalog`/`strategy`/`plan`: DOMAIN_MODEL.md의 ProjectInput·CatalogSnapshot·
  PlanSnapshot·CandidateLayout·LayoutEditCommand·VerifiableRecordDto 그래프. unknown과
  not-applicable은 서로 다르며 unknown은 0·pass·확인으로 변환하지 않습니다.
- `canonical`: NFC 정규화와 비의미적 순서 정렬을 포함한 canonical serialization과
  SHA-256 `content_digest`/`input_digest`/`catalog_digest`/`snapshot_digest`/`context_id`.
- `raw`/`normalize`/`validate`: `deny_unknown_fields` raw DTO → fail-closed 정규화 +
  진단, 그리고 ID 중복·dangling 참조·cycle·ordinal 분할·purchase binding·support·
  retrieval 허용·action DAG의 구조 검증.
- `protocol`: `BUILD_ID = "zari-domain-2"`, capabilities 8개, `activateProject`의
  project context와 contextId fencing, `verifyRecord`(input/catalog/snapshot),
  `normalizeCatalogFields`, bounded replay와 unique-key·depth·size guard.
- fixture 교환: `DomainFixture` 계약과 `domain_fixture_requests`/`execute_domain_fixture`를
  Rust가 소유하고, 같은 요청열을 native fixture_runner와 실제 Chromium Worker/WASM이 실행.
  WASM은 `domainFixtureRequests` 바인딩으로 요청 생성까지 Rust가 담당합니다.
- 생성 계약: Rust schema 16개 root를 `https://zari.local/contracts/domain-v2`로 합쳐
  `dto.ts`·`schema.json`·`validators.mjs`·`validators.d.mts`를 생성합니다.
  수동으로 유지하는 TS 도메인 스키마는 추가하지 않았습니다.
- fixture: bootstrap 28개(buildId만 갱신) + domain 30개 = 58개, manifest coverage exact.

실제로 실행한 검증(이 checkout에서 실행한 결과이며 CI·독립 감사를 대체하지 않습니다):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: 통과.
- `cargo test --workspace --locked`: 44개 통과(scalars 11, bootstrap 9, domain 11, protocol 13).
  domain suite는 공유 fixture 30개 실행, layout/snapshot 그래프 거부, activation/contextId fencing,
  checked 묶음 계산과 proptest 4개(permutation digest 불변·u64 왕복·임의 문자열 파서·
  의미적 차이 digest 비충돌)를 포함합니다.
- `cargo run -p zari-core --locked --example fixture_runner -- fixtures`: 58개 통과.
- `npm run contracts:generate`를 연속 2회 실행해 4개 산출물 SHA-256이 동일함을 확인(drift 없음),
  `npm run contracts:check`: 통과(58개 fixture가 Rust fixture schema에 적합).
- `npm run wasm:build`, `npm run typecheck`, `npm run lint`, `npm run test:build`: 통과.
- `npm test`: Worker host 단위 검증 6개 통과.
- `npm run test:parity`: 같은 58개 fixture의 native Rust와 실제 Chromium Worker/WASM event가
  전부 일치. duplicate key·잘린 JSON·5MiB 초과 원시 payload는 각각 `invalid_json`·
  `invalid_json`·`message_too_large` fatal로 거부됨을 실제 Worker에서 확인.
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev`: serde·
  wasm-bindgen·sha2·unicode-normalization 계열만 확인; DOM·네트워크·data-engine 의존성 없음.

고정 digest vector(동일 fixture가 native와 browser에서 재생산):

- `project-minimal-pass` / `project-permuted-pass` input digest:
  `bdc80a6cc50fa632760be5c7f5c997abf5fd7ba59659e2d0c9537fe4570edacd`
- `project-distinct-digest` input digest:
  `ae6350ca230ced7e99dcdc3a84cdc75aeaff25e8ab207d0b192ab2d2bf64f773`
- `project-large-counter-pass`(u64 최대 근처 workCount·money) input digest:
  `0c39aedd1fdd10ed50506a3aa0ce99ed970714a3b4c36d579081e4fde9388c8a`
- `project-nfc-label-pass` / `project-nfc-decomposed-pass` input digest:
  `8b1d9ebf8bbee7991e1fb1db33dfa38c401ed0c1397fe4b2a31772aea3989405`
  (NFC 조합·분해 두 철자가 동일 digest로 수렴)

미구현(이 task의 범위 밖): solver·geometry algorithm·조직화 전략, 실제 상품 데이터,
IndexedDB 저장·복원·마이그레이션, 도면/BOM/실행 가이드 렌더링, 새 제품 UI.
`PlanSnapshot`은 데이터 구조와 검증만 있으며 계획을 생성하지 않습니다.

작성자는 자신의 변경에 PASS를 부여하지 않습니다. 다음 단계는 독립 read-only review
(GROK_BUILD 이후 GLM, 동시 1명)와 issue의 AUDIT_FLOOR(A3 Rust Domain Gate)이며,
merge는 User만 결정합니다. ZARI-001 화면 baseline은 draft 그대로입니다.

## 이전 구현: ZARI-001 실행 가능한 Rust/WASM 연결 (2026-09-23 UTC)

아키텍처 PR #2가 병합된 `d3cb460c94ca6de11d00dac181c0f8d8b95314e7`을 기준으로
`codex/zari-001-executable-bridge`에서 작업했습니다. 아래의 초기 문서·설계 단계 기록은
과거 상태이며 현재 앱의 부재를 뜻하지 않습니다. 정본 작업은 GitHub issue #5/revision 1입니다.
사용자가 직접 지시한 구현·실제 캡처 범위이며 자동 dispatch나 다른 runtime PR의 활성화가 아닙니다.

구현한 경로는 **한국어 원문 입력 → JSON Worker protocol → 실제 Rust/WASM 정규화·폭 검사·묶음 계산 → SVG/결과 화면**입니다.
Rust core와 얇은 WASM crate, 고정 도구/lockfile, Rust에서 생성한 DTO/schema/standalone validator,
세션·project activation·editor epoch·revision에 따른 응답 폐기, Worker 재시작과 입력 유지가 있습니다.
React Aria 입력과 SVG 치수선 연결, 미확인/유효하지 않은 값/오래된 결과의 구별,
390px/1440px 화면을 구현했습니다. React가 폭 적합성이나 묶음 계산을 재구현하지 않습니다.

실제로 실행한 검증:

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: 통과.
- `cargo test --workspace --locked`: 30개 통과(스칼라 8, probe 9, protocol 13).
- `cargo run -p zari-core --locked --example fixture_runner -- fixtures/bootstrap`: 독립 예상값을 포함한 공유 fixture 28개 통과.
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev`: 브라우저 의존성 확인; DOM·네트워크·GPU/data-engine 의존성 없음.
- `npm ci`, `npm run wasm:build`, `npm run contracts:generate`, `npm run contracts:check`, `npm run typecheck`, `npm run lint`, `npm run build`: 통과.
- `npm test`: Worker host 단위 검증 6개 통과.
- `npm run test:browser -- --project=chromium`: 실제 WASM 입력/오류/단위, 키보드/모바일/새로고침, Worker 오류/재시작의 3개 흐름 통과.
- `npm run test:parity`: 같은 fixture 28개를 native Rust와 Chromium Worker/WASM에서 실행한 authoritative JSON이 전부 일치. 메타데이터로 결과 차이를 숨기지 않습니다.
- `node scripts/check-design-tokens.mjs --self-test`: self-test 10개 및 실제 색상 대비 사례 33/33 통과.

로컬 브라우저 검증은 Chromium 153.0.8010.0을 사용했습니다. 실행 환경의 기본 브라우저 배포 경로를
이용할 수 없어 저장소 밖의 `@sparticuz/chromium@153.0.0` 실행 파일을
`ZARI_CHROMIUM_EXECUTABLE`/`ZARI_CHROMIUM_ARGS_JSON`으로 지정했습니다. 앱의 의존성을 추가한 것이 아니며,
계산은 실제 브라우저 Worker의 WASM입니다. CI는 Playwright가 설치하는 Chromium 경로를 사용합니다.
위 결과는 로컬 실행 증거이며 원격 CI 성공·독립 A3 감사·화면 승인으로 대체하지 않습니다.

미구현: solver, 독립 최종 배치 검증, 실제 상품, 조직화 전략, PlanSnapshot/BOM/실행 가이드,
IndexedDB 저장·복원, 취소 가능한 증분 탐색, 서비스 배포. 폭 통과는 설치·내용물·접근·하중 통과가 아닙니다.
새로고침은 새 예제로 시작합니다. `5mm`는 합성 fixture 조건이며 설치 권장치가 아닙니다.

실제 캡처 5개(데스크톱 정상/초과/미확인/포커스, 모바일 정상)의 파일·sourceCommit·환경·해시는 `design/baselines/manifest.json`에 기록했습니다.
사용자가 구체적인 캡처를 승인하기 전까지 모두 draft이며 승인된 baseline 수는 0입니다.
다음 단계는 이 구현 PR의 독립 review/A3 Bridge Gate와 사용자 merge 결정입니다.
작성자가 자신의 변경에 독립 PASS를 부여하지 않습니다. 이후 ZARI-002는 기존 선행 gate와 정본 task 절차에 따릅니다.

### 재검증 기록: 현재 main 기반 rebase 후 재실행 (2026-09-24 UTC, 작성자 DEVIN local CLI)

사용자 지시로 이 task의 작성자(owner)가 DEVIN local CLI(SWE)로 이어졌습니다. 같은 TASK_ID의 기존
브랜치 `codex/zari-001-executable-bridge`와 Draft PR #7을 재사용했으며 새 브랜치·새 PR을 만들지
않았습니다. 브랜치를 관측 main `1890a5b097f94faad11a3d670a70621cc980f648` 위로 rebase했고
rebase 직후 HEAD는 `58fa583e302ee5e50d05c478b9b05de3b11fe21c`입니다. 충돌은 이 문서 한 곳뿐이며
양쪽 절을 모두 보존했습니다. 보존 원문 두 개와 SOURCE_MANIFEST는 변경하지 않았습니다.

rebase된 tree에서 위 검증 명령 전부를 재실행했습니다:

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: 통과.
- `cargo test --workspace --locked`: 30개 통과(스칼라 8, probe 9, protocol 13).
- `cargo run -p zari-core --locked --example fixture_runner -- fixtures/bootstrap`: fixture 28개 독립 예상값 일치.
- `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev`: wasm-bindgen/serde 계열만 확인; DOM·네트워크·GPU/data-engine 의존성 없음.
- `npm ci`, `npm run wasm:build`(wasm-bindgen CLI 0.2.128 일치), `npm run contracts:generate`, `npm run contracts:check`, `npm run typecheck`, `npm run lint`, `npm run build`: 통과.
- `npm test`: Worker host 단위 검증 6개 통과.
- `npm run test:browser -- --project=chromium`: 3개 흐름 통과. 이 환경에서는 Playwright가 설치한 Chromium headless shell 153.0.8010.12로 실행했으며 `@sparticuz/chromium` 우회가 필요하지 않았습니다.
- `npm run test:parity`: 같은 fixture 28개의 native Rust와 실제 Chromium Worker/WASM 결과가 전부 일치.
- `node scripts/check-design-tokens.mjs --self-test`: self-test 10개와 대비 사례 33/33 통과.
- `npm run dev -- --host 127.0.0.1`로 dev 서버를 띄우고 실제 Chromium에서 확인: `.wasm` 응답 로드, 590mm 통과, 195mm 입력 시 605mm 초과, 묶음 3, 콘솔 오류 0.
- 도구: Rust 1.98.1 / Node 24.19.0 / npm 11.17.0(engines 범위 내) / Playwright 1.63.0.

이 기록은 작성자의 로컬 실행 증거이며 원격 CI 성공·독립 review·A3 Bridge Gate·화면 승인·merge를
주장하지 않습니다. 이 문서 커밋 자체가 새 HEAD를 만들므로 정본의 최종 HEAD와 검증 근거는 PR #7의
exact-HEAD 기록을 따릅니다. 이전 캡처의 sourceCommit은 rebase 전 SHA이며, 앱 소스는 rebase 후에도
동일합니다(제품 코드 diff 없음, main의 운영 변경과 제품 경로 충돌 없음).


## 이전 기록: 초기 문서 등록 (efc6619)

아래 이전 기록의 변경 범위는 초기 문서 등록입니다. Rust·WASM·React 애플리케이션 구현을 수행한 작업이 아닙니다.

## 준비한 내용

- 프로젝트명 ZARI와 Rust 중심 기술 방향.
- 제품 마스터프롬프트와 Rust 추가 지시문 원문.
- README, AGENTS, .gitignore, 원본 파일 무결성 manifest.
- 첫 구현 범위와 아래 재개 순서.

## 아직 없는 것

- Cargo workspace, Rust core·solver·WASM 바인딩.
- React/TypeScript 웹앱과 Web Worker 연결.
- IndexedDB 저장, 도면, BOM, 실제 상품 카탈로그.
- 실행 가능한 fixture·단위 테스트·브라우저 통합 테스트.
- CI workflow, 성능 측정, 배포와 서비스 URL.

## 이번 검증의 범위

두 프롬프트는 대화에서 제공한 원본 파일 및 ZIP 내부 파일과 바이트가 일치합니다. SHA-256과 Git blob SHA를 SOURCE_MANIFEST.json에 기록합니다. GitHub 게시 시 원격 tree의 blob SHA와 대조합니다.

이는 문서 무결성 검증입니다. 앱 테스트·브라우저 테스트·CI 성공 또는 외부 레퍼런스의 현재 유효성 검증을 의미하지 않습니다.

## 다음 개발 재개 순서

1. README와 두 프롬프트를 읽고 Rust 추가 지시문을 우선 적용합니다.
2. 기능 브랜치에서 도구 버전·실행 환경을 확인하고 최소 Cargo workspace를 구성합니다.
3. 정수 mm·수량·금액 타입, 공간 경계 검사, 구매 묶음 계산과 fixture를 구현합니다.
4. 같은 fixture를 네이티브와 실제 브라우저의 Worker/WASM에서 실행해 대조합니다.
5. React 입력 → Rust 계산 → 배치도·BOM → 로컬 저장·복원 흐름을 연결합니다.
6. 구현·미구현과 실행한 검증 결과를 구분해 이 문서를 갱신합니다.

DuckDB·Polars·cuDF는 현재 미도입입니다. 문서에 등장한다는 이유만으로 설치하지 않습니다.

## 현재 단계: 디자인 기반 v0.1 등록

DESIGN.md, 핵심 화면·컴포넌트 명세, 레퍼런스·결정·검토 규칙, light CSS 토큰, 비어 있는 baseline manifest, 의존성 없는 Node 토큰 검사기를 추가했습니다. README와 AGENTS에서 디자인 기준을 읽도록 연결했습니다. 프롬프트 원문과 SOURCE_MANIFEST는 변경하지 않습니다.

사용자가 정한 방향은 Apple식 정교함과 흔한 AI 템플릿 느낌 최소화입니다. 토큰 값과 화면 명세는 구현 초안이며 **승인된 화면은 0개**입니다. React UI·Rust 코어·WASM·Storybook·외부 디자인 스킬·서비스 배포는 여전히 없습니다.

검증 명령과 실제 결과는 [design/VALIDATION.md](../design/VALIDATION.md)를 봅니다. 토큰 검사 통과를 앱 실행·전체 접근성·시각 승인·CI 성공으로 해석하지 않습니다.

다음 개발에서는 DESIGN.md와 세 핵심 화면 명세를 함께 읽고, 기존 Rust/WASM 첫 연결 목표를 진행합니다. 도면·구매목록의 실제 상태를 구현한 뒤 캡처·검토하여 baseline을 등록합니다. 문서·화면 제작을 이유로 Rust 계산 연결을 가짜 UI로 대체하지 않습니다.

## 이전 기록: AI Engineering Control Plane 문서 개정 (작성 당시 PR #1 미병합)

AGENTS.md, TASKS/TEMPLATE.md, RUNBOOKS/DISPATCH.md에 Devin의 승인 범위 내
자율 실행, Astra의 결정·독립 감사 집중, 고정 mechanical 전달 매핑을 반영했습니다.
기존 저장소 규칙과 필수 review는 유지합니다. 이 기록은 운영 문서 변경이며
Rust/WASM/React 구현이나 자동화 구현 완료를 뜻하지 않습니다.

자체 확인: 프로젝트별 규칙 보존, 세 문서의 필드·역할·수동 운영 경로를 대조했습니다.
앱 테스트나 CI를 실행하지 않았습니다. 독립 감사 PASS는 아직 없습니다.
다음 단계는 새 PR HEAD의 독립 감사이며, mechanical layer 구현·감사와
User 활성화 전까지 자동 dispatch는 비활성입니다.

후속 자체 점검에서 TASKS/TEMPLATE.md의 KIX 전용 예시를 제거하고 ZARI의
정본 task/specification 정책을 참조하도록 수정했습니다. 템플릿 변경분을 대조했으며
이 수정 역시 독립 감사 PASS가 아닙니다.

## 작성자 충돌 규칙 보완

기본 Astra 감사와 User가 지정하는 대체 독립 감사자의 수락 조건을 정의하고,
지정된 감사자에게 동일한 증거 검증·결과 처리 의무가 적용되도록 정리했습니다.
지정 pointer와 인증된 auditor identity/session을 요청·결과에 연결합니다.
기존 규칙 보존과 필드·gate 연결을 작성자 관점에서 대조했습니다.
애플리케이션 테스트는 실행하지 않았으며 독립 감사 완료를 주장하지 않습니다.
다음 단계는 수정에 참여하지 않은 지정 감사자의 새 HEAD 검토입니다.

## 현재 상태: 아키텍처 제안 v1 (2026-09-21 UTC)

원격 main은 `46082a909c9210c7dbd0ee9946386dc18246108e`입니다. 이전에 알려진 `335c4ba3d0059ed99841bc8e6673477f24154c90`보다 14커밋 앞서며, PR #1은 2026-09-21 13:09:52 UTC에 병합되었습니다. 위 미병합 표기는 당시 기록입니다. 병합 커밋은 최종 HEAD 독립 감사 PASS를 주장하지 않습니다. 자동 dispatch는 여전히 비활성입니다.

`astra/zari-architecture-v1`에서 제품, 도메인/측정/unknown, 좌표와 내경 변환, 전략·Recipe·제한 탐색, solver와 독립 검증, PlanSnapshot, Worker 취소·오래된 응답·복구, 프런트 상태, 저장/CAS/마이그레이션, 디자인 시스템, 테스트·성능·보안·실패 모델과 10개 Devin 작업 계약을 작성했습니다. 전체 지도는 [ARCHITECTURE.md](ARCHITECTURE.md), 시작 프롬프트는 [DEVIN_TASK_001.md](DEVIN_TASK_001.md)입니다.

이번 변경은 Markdown 문서뿐입니다. Rust·React·WASM 구현, 의존성 설치, lockfile 생성, CI 추가, 배포, 자동화 활성화와 병합을 하지 않았습니다. 기존 토큰 CSS와 baseline manifest도 그대로입니다. 보존 프롬프트 두 개와 SOURCE_MANIFEST를 변경하지 않았습니다.

실제 검증: 원격 전체 21개 blob/기준 tree/commit 확인, 두 원문 SHA-256·바이트 수 대조, `node scripts/check-design-tokens.mjs --self-test`의 10개 self-test 및 30/30 대비 사례 통과(기존 69개 토큰), 문서 상대 경로·변경 범위·diff 공백 검사. 새 앱 명령은 명세이며 아직 실행할 앱이 없어 미실행입니다. 화면 승인·성능 달성·앱 CI 통과를 주장하지 않습니다.

작성자 검토와 별도 내부 비판 검토를 통해 계약을 보완했습니다. 이것은 AGENTS의 User 지정 독립 감사 PASS가 아닙니다. 다음 단계는 아키텍처 PR의 정확한 HEAD에 대한 독립 검토/지정 감사 및 User 결정입니다. 계약 채택 후 canonical manual dispatch로 ZARI-001을 실행하며, User만 병합합니다.

## 현재 상태: 상세 설계도와 전체 구현 위임 계약 보강 (2026-09-22 UTC)

원격 main은 재확인 시 위 SHA 그대로이며 앱은 없습니다. 기존 설계 PR#2를 보강합니다. 별도 PR#3은 multi-builder 운영 문서, #4는 그 위에 쌓인 runtime/CI 구현입니다. 검사 당시 둘 다 Draft/open이고 main에 병합되지 않았습니다. 이 작업에서는 해당 운영·runtime 파일을 수정하거나 활성화하지 않습니다.

[BLUEPRINT.md](BLUEPRINT.md)를 중심으로 [수치 기반 compiler 예제](COMPILER_WALKTHROUGH.md), [화면별 작업대 설계](../design/WORKSPACE_BLUEPRINT.md), [Task001–010 전체 위임 계약](DEVIN_PROGRAM.md), [전체 Devin 전달문](DEVIN_PROGRAM_PROMPT.md)을 추가했습니다. 기존 작업별 acceptance/gate를 유지하면서 전체 범위 승인과 task 실행·병합을 구분했습니다. 같은 승인 범위에 대해 매번 새 기능 승인을 요구하지 않지만 현행 dispatch 조건을 우회하지 않습니다.

실제 계약 보완: ProjectInput의 catalog/search pin, CandidateLayout와 offer binding, direct item 좌표 단일 소유와 정확한 ordinal 보존, group 분할/허용 retrieval, cavity/motion clearance와 외부 staging 높이·support, normalize→CAS→fresh activation, staging에서 contents를 넣은 뒤 loaded-bin 삽입하는 guide 순서. 임시 blocker parking은 미지원으로 명시했습니다. 동일 예제로 직접 배치0원, 보유2+신규1의15,000원, 신규3의27,000원과 실패 경계를 손으로 대조할 수 있게 했습니다.

저장 레코드의 무결성 검증과 catalog 숫자 정규화·완전한 snapshot 검증도 명시적인 Worker operation으로 연결했습니다. 올바른 hash가 실제 물리적 적합이나 현재 계획이라는 증거가 되지는 않습니다. PR#4는 작업 중 갱신되어 재확인한 HEAD를 REPOSITORY_AUDIT에 기록했으며, 해당 runtime의 독립 감사나 실제 host 실행을 대신 수행했다고 주장하지 않습니다.

설계 문서의 TRACE/UX 검증 항목은 구현 acceptance이며 실행된 앱 테스트가 아닙니다. 브라우저 검증·성능 달성·generated DTO·앱 CI·Devin launch·독립 감사·사용자 설계 채택·merge 완료를 주장하지 않습니다. 이번 작업의 문서/보존 파일/토큰 검증 결과와 정확한 최종 HEAD는 설계 PR의 증거를 기준으로 확인합니다.

## 설계 채택 검토 중 확인한 문서 정합성 보완 (2026-09-22 UTC)

사용자가 설계 채택·독립 검토·머지 진행을 지시한 뒤, 작성에 참여하지 않은 검토자가 기존 SCREENS의 실행 순서와 새 물리 계약의 충돌을 확인했습니다. S03을 같은 PlanSnapshot의 ActionStep 선행 조건에 연결하고, 외부 staging에서 내용물을 담은 뒤 적재된 수납함을 삽입하도록 정정했습니다. 직접 배치와 구매 없는 계획에는 해당 없는 수납함·구매 단계를 생성하지 않습니다. 이는 미지원인 구획 내부 적재를 사용자에게 안내하지 않기 위한 문서 수정입니다.

승인할 실제 화면 캡처는 여전히0개이며 baseline manifest는 변경하지 않았습니다. 디자인 방향 채택과 실제 렌더링 화면 승인은 구분합니다. 독립 검토·감사 결과와 최종 머지 여부는 변경된 정확한 HEAD에 연결된 PR 증거를 확인합니다.

## Control Plane 적용 후보 — CP-ROLLOUT-004 (2026-09-23 UTC)

정본 task: https://github.com/BeautifulMind-JT/kix-protocol/issues/40 / revision 1.
현재 관측 main은 `d3cb460c94ca6de11d00dac181c0f8d8b95314e7`이다. 기존 closed runtime
PR #4는 병합하지 않았으며, 현재 main에서 새 적용 PR을 준비했다.
KIX `f179be8fc3c0c590b3194c26663aecdfe7a4a679`의 runtime/flow/boundary 실행 소스와
회귀를 그대로 가져오고, ZARI V2 governance·repo/project mapping·비활성 설정을 연결했다.
기존 ZARI 고유 규칙·원문·SOURCE_MANIFEST·제품/디자인 파일은 보존한다.

공통 회귀 94개를 이 checkout에서 실행해 통과했다. repository validation과 소스
동일성·기존 규칙 보존 검사는 PR의 exact-HEAD 검증 기록에 남긴다. Runtime CI는
제어 구현만 검사하며 Rust/WASM/React의 제품 CI와 LOCAL_EVIDENCE_REQUIRED를 대체하지 않는다.
현재 제품 구현·화면 승인·production host/preflight·독립 A3 감사·merge·activation
완료를 주장하지 않는다. `runtime_enabled=false`; 새 source의 감사와 실제 host
근거가 생기기 전 PENDING을 PASS로 바꾸지 않는다.

같은 적용 후보의 독립 기술검토에서 dispatch 승인 identity 소실과 boundary 환경변수 우회(P1), evaluator/상위 경로 보호 검사 누락(P2)을 발견해 보완했다. 이후 공통 회귀는 99개 통과했다. 실행 소스는 이제 KIX 원본 그대로가 아니라 해당 finding 수정 delta를 포함한다. 새 HEAD의 비작성자 재감사·CI 결과는 PR 정본에 연결하며, production 검증·활성화 완료를 뜻하지 않는다.

재감사에서 같은 startup 우회의 `BASH_ENV` 변형을 확인했다. runner `.env`는 locale 키만 허용하고 파일/상위 경로 보호를 요구하도록 보완했으며, startup injection 환경을 거절한다. 공통 회귀는 100개 통과했다. 실제 host 검증은 별도이다.


<!-- CP-EXTRACT-001 -->
Shared engineering source extraction candidate; application code unchanged.
Tracking: https://github.com/BeautifulMind-JT/ai-ops-control-plane/issues/1
Source/PR preparation only. No application test PASS, independent audit, deployment or activation claimed.


## 공통 관제 정책 참조 갱신 후보 (2026-09-26 UTC)

중앙 ai-ops의 검토 대상 정책 pin과 실행 profile 참조를 연결하고,
기존 중복 관제 포인터는 단일 문서로 안내하도록 정리했습니다.
TASKS/TEMPLATE에는 CURSOR 예시와 선택적 EXECUTION_PROFILE_POINTER를 추가했습니다.
기존 ZARI 규칙·제품 코드·보존 원문·SOURCE_MANIFEST·디자인 baseline은 변경하지 않습니다.
로컬 JSON 파싱, 후보 pin, AGENTS 고유 규칙 보존과 템플릿 필드를 대조했습니다.
앱 테스트·독립 감사·운영 설치·활성화 완료를 주장하지 않습니다.
다음 단계는 중앙 후보와 이 PR의 정확한 HEAD 검토 및 정책 채택입니다.


### CP-OPT-002 소스 보완 (2026-09-26 UTC)

중앙 후보 `4ab3ff90274e493c770968174349ae9e2303d712`로 정책 참조만 갱신했습니다.
중앙 변경에는 Cursor CLI 송신 잠금·호출자 검증과 Astra 수신 claim이 포함됩니다.
ZARI 제품 코드·계약·디자인 baseline·역사적 기록은 그대로입니다.
JSON/중앙 포인터/고유 규칙 보존 검사는 통과했으며, Actions 한도 소진으로
새 HEAD의 제품 CI는 미검증입니다. 호스트 설치·Slack 연결·운영 활성화는 별도입니다.


### CP-OPT-002 main 통합 후보 (2026-09-27 UTC)

중앙 후보 `3e7c64a515e908b312604e82405b963d100caa07`로 현재 포인터를 갱신했습니다.
네 제품 deployment_enabled=true는 유지하고, 이전 SHA 감사 근거를 재사용한
중앙 activation은 새 검증 전까지 비활성/PENDING으로 바로잡았습니다.
제품 코드·계약·baseline·과거 기록은 그대로이며 새 제품 CI/운영 PASS를 주장하지 않습니다.


## 유지보수: 편집 좌표 가드·카탈로그 출처 표시·README 현행화·INV-01 조사 (2026-09-28 UTC, 작성자 Claude Code)

사용자 지시(현재 할 수 있는 작업 전부 진행, GitHub Actions 사용량은 10월 1일 복구 전까지 보류)에 따라 main `ef0edfee00c7ff79a08553b2ac92ad2324ac4b1a` 기준 브랜치 `claude/brave-einstein-kgk17h`에서 작업했습니다. ZARI-010(PR #28)의 브랜치·HEAD는 수정하지 않았습니다. PR #28이 문서 맨 위 "현재 구현" 절을 바꾸므로, 충돌을 피하려고 이 기록은 문서 끝에 둡니다.

변경:

- **편집 좌표 가드** (`features/plan/view.ts` `readMovePosition`, `app/PlanScreen.tsx` Inspector): 빈 칸이 `Number('')`=0으로 바뀌어 `movePlacement`에 0mm로 전송되던 결함을 고쳤습니다. 수정 전 코드에서 실제 Chromium으로 재현했습니다. X=75 칸을 비우고 적용하면 `{x:0,y:145,z:0}`이 전송되었고, Rust 거절이 물리 실패처럼 표시되었습니다. 이제 빈 값·브라우저가 읽지 못한 값은 `position_missing`, 정수 리터럴이 아닌 값(`1e3`·`12.0`·`12.5`)은 `position_not_integer_mm`로 처리합니다. 이 경우 요청을 만들지 않고, `aria-invalid`·`aria-describedby`로 연결된 한국어 오류를 보여주며, 첫 오류 칸으로 초점을 옮깁니다. 이 gate는 거절만 하고 값을 만들지 않습니다. 범위와 물리 판정은 계속 생성 validator와 Rust가 합니다. Wire 계약(`Vec3Mm` 정수)은 바꾸지 않았습니다.
- **클릭과 Enter 경로 일치**: 기존에는 버튼 클릭만 브라우저 자체 검증(step·min·max 영어 풍선)을 거치고 Enter는 건너뛰었습니다. 폼에 `noValidate`를 붙여 두 경로가 같은 gate를 지나게 했습니다. ±20000mm 밖의 정수는 생성 요청 validator가 Worker 전송 전에 거절하고, 기존 편집 거절 설명(`invalid_request_shape`)으로 표시합니다.
- **inspector 오류 id 고유화**: 검증된 편집안이 생기면 inspector가 두 개 표시되므로 오류 id를 `useId`로 인스턴스별로 만듭니다.
- **카탈로그 출처 표시** (`features/project/session.ts` `installContext`, `features/plan/view.ts` `catalogSourceText`): 새 프로젝트에서 첫 입력을 커밋하면 context는 pin된 카탈로그로 활성화되지만, 화면 쪽 `plan.catalog`는 새로고침 전까지 null로 남았습니다. 그 결과 **합성 데모 카탈로그가 "(가져온 카탈로그 — 입력된 출처 기준)"으로 표시**되고 수납함 옵션 목록이 비었습니다. 실제 Chromium에서 재현했습니다(새로고침 전 옵션 0개·"가져온 카탈로그", 새로고침 후 옵션 2개·"합성 데이터"). 이제 context 설치 때마다 같은 카탈로그를 plan 상태에 넣습니다. 출처 문구는 로드된 카탈로그 digest가 스냅샷의 `catalogDigest`와 같을 때만 표시하고, 다르거나 없으면 "출처 확인 불가"로 둡니다.
- **README** "현재 구현 범위"를 Task 001 기준에서 main의 Task 001–009 상태와 Task 010 검토 중 상태로 갱신했습니다. 저장·계획·편집·카탈로그·복구 흐름, 합성 데이터 표시, 범위 밖 기능, 승인 화면 0개를 적었습니다.
- **INV-01 조사 보고서** [INV01_MESSAGING_RESIDUAL.md](INV01_MESSAGING_RESIDUAL.md): PR #28 HEAD `a824f2d`를 read-only로 재현·분해했습니다.
  - 벤치의 messagingResidual 초과(이 환경 56.9ms / 목표 10ms)는 오래 걸리는 Rust 명령(activateProject·startSearch)을 Worker와 페이지에서 따로 실행한 **계산 시간 편차**였습니다.
  - 같은 실행 안에서 분리한 실제 전송은 908KB 요청 기준 p95 1.9ms 이하였고, echo worker 왕복은 최대 3.6ms였습니다.
  - normalization p95는 이 환경에서 14.0ms로 목표 안이었습니다.
  - 새 아키텍처는 필요 없고, 측정 정의 수정이 최소 다음 범위라고 제안했습니다(추론이며 결정은 ASTRA·사용자).
- **GitHub 이슈 정리**: 병합 완료 댓글이 있는데 열려 있던 task 이슈 #5·#9·#11·#13·#18·#21·#23을 completed로 닫았습니다(#15·#25와 같은 처리). 이슈 #27(ZARI-010)은 열린 채로 둡니다.

실제로 실행한 검증(이 checkout의 로컬 실행입니다. GitHub Actions는 사용량 한도로 실행되지 않아 CI 근거가 없습니다):

- `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`: 통과. `cargo test --workspace --locked`: 75개 통과.
- `cargo run -p zari-core --locked --example fixture_runner -- fixtures`: 통과. `cargo tree -p zari-wasm --target wasm32-unknown-unknown -e features,no-dev --locked`: 성공.
- `npm run wasm:build`, `npm run contracts:check`(95 fixture 구조 유효), `npm run typecheck`, `npm run lint`, `npm run build`: 통과.
- `npm test`(vitest): 62개 통과. 새 `planView.test.ts` 7개(좌표 gate 5, 카탈로그 출처 2)를 포함합니다.
- `npm run test:browser -- --project=chromium`: 27개 통과. `edit.spec.ts`에 새 테스트를 추가했습니다. 빈 칸·`12.5`·범위 밖 값에서 Worker로 가는 `evaluateLayoutEdit` 요청 0건, 오류 연결·초점을 확인하고, 원래 값으로 요청 1건·편집안 생성을 확인합니다. 기존 `edit`·`plan` 테스트에는 새로고침 없이 옵션 표시와 "합성 데이터" 표시를 단언했습니다.
- `npm run test:parity`: 95 fixture native↔실제 Chromium Worker/WASM 일치.
- `node scripts/check-design-tokens.mjs --self-test`: 33/33 통과. 새 색 조합·토큰은 없고, 기존 `diagnostic-list`·`field-error`만 사용합니다.
- 실제 화면 확인: 오류 상태 inspector를 1440px·390px에서 캡처해 확인했습니다. 가로 넘침은 없었습니다. 캡처는 세션 로컬 파일이며 baseline으로 등록하지 않았습니다.
- 환경: Node 24.19.0, npm 11.17.0, Rust 1.98.1, wasm-bindgen 0.2.128, Playwright 1.63.0. Chromium은 환경에 설치된 141.0.7390.37을 `ZARI_CHROMIUM_EXECUTABLE`로 지정했습니다.

미실행·한계:

- GitHub Actions CI: 사용량 한도로 ZARI-009 병합 이후 main·PR #28·이 변경 모두 미실행입니다. 사용자 확인 기준 10월 1일 이후 재실행이 필요합니다.
- Firefox·WebKit·실제 모바일 기기는 실행하지 않았습니다.
- 편집 좌표 입력은 여전히 `type="number"` 입력입니다. COMPONENTS.md의 "원문 문자열 + Rust 정규화" 원칙과 완전히 같지 않습니다. 좌표용 Rust 텍스트 정규화 명령이 없어 wire 계약을 바꾸지 않는 host 구문 gate로 한정했습니다. 정식 해결은 계약 변경 task입니다.
- GROK·GLM 감사의 `PASS_WITH_NOTES` 내용은 이 세션에서 접근할 수 없는 로컬 경로(`/workspace/zari-ops`)에만 있습니다. 이슈나 PR로 옮기는 것은 해당 파일을 가진 운영자의 작업입니다.
- 화면 baseline 승인은 0개 그대로이며, Task 005 이후 화면의 draft 캡처는 없습니다.

작성자는 자신의 변경에 PASS를 부여하지 않습니다. 다음 작업:

1. 10월 1일 이후 Actions를 복구하고 main·PR #28·이 PR의 CI를 재실행합니다.
2. PR #28 검토 때 INV-01 결과를 반영해 messagingResidual 측정 정의를 고칠지와 성능 기준 host를 정합니다(ASTRA·사용자).
3. 독립 read-only review를 거쳐 사용자가 병합 여부를 결정합니다.


## 병합 기록: PR #28(ZARI-010)·PR #30 (2026-09-28 UTC)

사용자가 "10월 1일까지는 CI 없이 바로 병합"하도록 지시해, 두 PR을 GitHub Actions CI와 독립 감사(GROK→GLM) 없이 병합했습니다. AGENTS.md가 요구하는 비작성자 exact-HEAD 감사는 두 PR 모두 거치지 않았습니다.

- PR #28 HEAD `94a6b2c` → main 병합 커밋 `7540811`
- PR #30 HEAD `135e12a` → main 병합 커밋 `efef8a1`
- 병합 전 로컬 검증: main `ef0edfe`에 두 PR을 합친 트리를 따로 만들어 확인했습니다. `contracts:check`(102 fixture), `typecheck`, `lint`, `vitest` 62개, `test:browser --project=chromium` 39개, `test:parity` 102 fixture, 토큰 검사 33/33이 모두 통과했습니다. Rust는 PR #28 HEAD에서 75개 테스트·fixture 102개를 확인했고, PR #30에는 Rust 변경이 없습니다.

다음 작업:

1. 10월 1일 이후 Actions가 복구되면 main의 CI를 재실행합니다.
2. 필요하면 병합된 main을 대상으로 GROK→GLM 감사를 사후에 진행합니다. 감사 기록 이관은 이슈 #31에서 추적합니다.
3. Firefox·WebKit에서 `zari-bench-2` 벤치를 재측정하고, 성능 기준 host를 정합니다.

## 공간 작업대 확장 설계 후보 (2026-09-30 KST)

사용자 요청에 따라 측정·선택·검사 레이어, 평면 드래그, 읽기 전용 구획 절개 3D, 2D/3D/BOM/검사 선택 연동, 실행 단계 시각화의 상세 설계와 AIOPS 일곱 작업 계획을 문서로 작성했습니다. 기준 main은 `7269c142d2e2c3becc43088d64e516389228527e`입니다.

- 시작 문서: [SPATIAL_INTERACTION_PLAN.md](SPATIAL_INTERACTION_PLAN.md); DTO/좌표: [SPATIAL_VIEW_CONTRACT.md](SPATIAL_VIEW_CONTRACT.md); 화면: [SPATIAL_WORKSPACE.md](../design/SPATIAL_WORKSPACE.md).
- AIOPS 작업/인계: [AIOPS_SPATIAL_EXECUTION_PLAN.md](AIOPS_SPATIAL_EXECUTION_PLAN.md), [AIOPS_SPATIAL_HANDOFF.md](AIOPS_SPATIAL_HANDOFF.md), 비활성 [program draft](aiops/ZARI_SPATIAL_PROGRAM_DRAFT.json).
- 실제 변경은 문서뿐입니다. 구현·dependency 설치·lockfile 생성·앱 실행·capture·독립 감사·AIOPS dispatch·런타임/클라이언트 설정·merge·배포는 수행하지 않았습니다. 기존 구현 완료/테스트 기록/approved baseline 0을 바꾸지 않습니다.
- 문서의 JSON 구조·일곱 node DAG·참조 링크·문서만 변경한 범위는 작성자 self-check 대상입니다. 결과와 미검증 사항은 [SPATIAL_DESIGN_REVIEW.md](SPATIAL_DESIGN_REVIEW.md)에 기록하며, 이를 native/WASM/브라우저/CI 또는 Fable PASS라고 부르지 않습니다.
- 다음: exact-HEAD Fable 설계 채택 → 승인된 program 별도 등록/pin → SP-001 공통 Rust 공간 투영부터 구현. 사용자 화면 승인/출시는 별도입니다.


## 제품 완성 고도화 설계 후보 — 2026-10-01 KST

조사 기준은 ZARI #37 HEAD `f328251d06b891b27fefa1180b6b767c6aacfd92`다. 실제 `finalize.rs::build_actions`의 Install→TransferContents 순서/빈 condition refs, solver full-candidate RunEval의 indivisible allowance 예외를 source review로 확인했다. 앱·성능·실물을 실행한 재현 결과라는 주장은 아니다.

[PRODUCT_COMPLETION_EVOLUTION_KO.md](PRODUCT_COMPLETION_EVOLUTION_KO.md)에 새 A3 ADR, physical guide/condition guard, bounded independent evaluator, 저장·자료·역사·Worker lifecycle, 전체 qualification/capture 인계를 명세했다. 기존 program001–011은 그대로 보존하고012–016을 append해 분모16으로 연결했다. 전체 pending sidecar를 같은 바이트로 작성했고 승인 포인터는 PENDING이다. 최초7-node sidecar는 역사 checkpoint로 보존한다.

실제 변경은 문서/비활성 계획뿐이다. 원본 MASTER/RUST/SOURCE_MANIFEST·앱·schema·dependency·approved baseline·runtime/client pin·activation·host·계정·모델 감사·배포를 변경하지 않았다. 작성 단계 검증은 JSON 구조·중복·DAG·분모·001–011 보존·mirror 일치·참조/범위 검사다. 앱/native/WASM/browser/parity/성능·독립 Fable 감사·User 채택·새 화면 승인은 이번 작업에서 미실행이다. 후속 구현에서 기존 record와 progress를 새 의미로 덮어쓰지 않으며, 별도 architecture/rule adoption과 실제 qualification 근거를 요구한다.

## ZARI-z-performance-budget — 실측 성능 예산과 WASM 병목 개선 (2026-10-16)

기준 main `9803ee960cfc25c0279470f15f977ea120d4b67f`. 상세·표·명령은 [evidence](evidence/ZARI-z-performance-budget.md). 결정은 [Dz-performance-budget](../design/DECISIONS.md), [SP-z-performance-budget](adr/SP-z-performance-budget.md). 화면·프로토콜·BUILD_ID·fixture 기대 바이트는 바꾸지 않았다.

실제 변경:

- Rust(출력 동일): `activateProject`의 카탈로그 digest 이중 계산 제거, 카탈로그·입력 검증의 3중 직렬화와 노드별 경로 할당 제거, canonical NFC의 ASCII 빠른 경로. 네이티브 reference 활성화 p50 76.0→31.9 ms, 검증 21.2→6.7 ms. 7개 bench fixture의 응답 SHA-256 전후 동일.
- 페이지: 같은 Worker 세션이 이미 검증한 카탈로그는 `catalog: null`로 재활성화(`catalog_unavailable`이면 전체 1회 재전송). reference 재활성화 브라우저 p50 69.8→5.5 ms, 요청 908 KB→67 KB, contextId 동일.
- 프로젝트 Worker를 idle에 미리 시작(`#/probe`·`#/catalog` 제외).
- 측정: `perf_profile` 예제, bench의 `toWorkerMs/workerQueueMs/fromWorkerMs` 분리와 재활성화 케이스. 임계값 변경 없음.
- 시험: Rust 5, vitest 4, 브라우저 2 추가. 결정론적 `budgetExhausted`가 보폭·호스트 속도와 무관함과 취소가 소진으로 보고되지 않음을 고정.

검증: fmt·clippy·cargo test 246(1 ignored)·fixture 124·contracts·typecheck·lint·vitest 233·build·release manifest·토큰 39/39·Chromium 119 통과·parity 124 일치. Firefox/WebKit은 이 host에 브라우저가 없어 미실행.

미해결·공개된 shortfall: messagingResidual p95(~40–50 ms, 새 분해로 page→Worker 두 번째 요청 전달의 ~10% 지연으로 확인, 원인 미규명, 조기 시작은 완화일 뿐 앱 내 지연 측정 없음), normalization p95(host 부하에 따라 14–21 ms), bench-mc queryTransport·coldQuerySource. 실제 모바일·GPU, Firefox·WebKit 재측정은 미검증. 작성자는 자신의 변경에 PASS를 부여하지 않는다.

다음: 독립 검토 2회 후 감독자 병합. 다른 z-노드는 시작하지 않았다.

## ZARI-z-privacy-offline — 오프라인 수명과 사용자 데이터 통제 (2026-10-17)

기준 main `d533b408a7da44a6a4d84a94609935d16098c2c3`. 상세·표·명령은 [evidence](evidence/ZARI-z-privacy-offline.md). 결정은 [Dz-privacy-offline](../design/DECISIONS.md), [SP-z-privacy-offline](adr/SP-z-privacy-offline.md). Rust·프로토콜·스키마·DB version 6·BUILD_ID·fixture는 바꾸지 않았다.

실제 변경:

- `#/data` "내 데이터" 화면: 프로젝트별 프로젝트·사진·검색(위치 기록) 범위의 내려받기와 삭제. 삭제는 다시 읽어 확인한 뒤에만 완료라고 말하고 실패는 "지워진 것은 없습니다". 읽을 수 없는 행은 0이 아니다.
- 저장 공간(`storage.estimate`, 모르면 알 수 없음), 읽기 전용 호환 검사(저장된 DB version, 업그레이드 일지, 새 schema 행, 앱 캐시 build), 완전 로컬/연결 필요 구분.
- 저장 실패는 사진·위치 패널과 데이터 화면에서 "저장되지 않았습니다". Dexie 4가 더 새로운 저장 version을 거절하지 않고 여는 점을 시험으로 확인해 `newer_database`로 보고한다.
- 시험: vitest 18(범위·quota·v1→v6 이월·새 schema·네트워크 정적 검사), 브라우저 5(범위 삭제·내보내기, 삭제 실패, 사진 quota, 390px·forced-colors, 오프라인 방문+강제 종료 뒤 채택 snapshot 동일).

검증: fmt·clippy·cargo test 246(1 ignored)·fixture 124·contracts·typecheck·lint·vitest 251·build·release manifest·토큰 39/39·Chromium 124 통과(재실행)·parity 124 일치. Firefox·WebKit은 이 host에 브라우저가 없어 미실행(미검증). 실제 모바일·GPU 미검증.

미완료: 전체 기기 초기화, `storage.persist()` 요청, 사진 바이트 이식, 위치 JSON 가져오기, 구매·피드백·보유 이력의 개별 삭제 범위. 강제 종료는 실제 OS 종료가 아닌 탭 닫기다.

다음: 독립 검토 2회 후 감독자 병합. 다른 z-노드는 시작하지 않았다.

## ZARI-z-guided-onboarding — 처음 사용해도 완성하는 예제와 빈 화면 (2026-10-18)

기준 main `48a2b0a47179046ad36cbec6602a87da6e8df179`. 상세·표·명령은 [evidence](evidence/ZARI-z-guided-onboarding.md). 결정은 [Dz-guided-onboarding](../design/DECISIONS.md), [SP-z-guided-onboarding](adr/SP-z-guided-onboarding.md). Rust·프로토콜·스키마·DB version·BUILD_ID·fixture는 바꾸지 않았다.

실제 변경:

- 프로젝트 목록: "내 공간으로 시작"(빈 칸)과 "예제로 둘러보기"(합성 값, 이름·배지·배너로 구분)를 분리.
- 측정 화면 안내 패널: 단계, 칸별 재는 법·입력 예시, 오류 코드별 고치는 법, 지원 범위. "지금 필요한 값"은 Rust 다음 사실 목록 첫 측정 칸. 칸 단추는 실제 입력으로 포커스만 옮기고 값을 바꾸지 않는다. 안내를 닫아도 입력은 남는다(열림 상태는 탭 sessionStorage).
- 합성 카탈로그를 쓰는 계획·구매 준비 화면에 "구매할 수 없습니다" 문구, 링크 글자는 "예제 링크 (실제 판매처 아님)".
- 시험: vitest 9, 브라우저 5 추가. 새 색 토큰 없음, contrast case 2개 추가.

검증: fmt·clippy·cargo test 246(1 ignored)·fixture 124·contracts·typecheck·lint·vitest 260·build·release manifest·토큰 41/41·Chromium 129 통과(전체)·parity 124 일치. Firefox·WebKit은 이 host에 브라우저가 없어 미실행(미검증). 실제 모바일·GPU 미검증.

미완료: 실제 카탈로그·상품 연결, 안내 진행 상태의 영구 저장, 프로젝트 이름 변경, 실사용자 문구 검증. 예제 표시는 이름 접두에 의존한다.

다음: 독립 검토 2회 후 감독자 병합. 다른 z-노드는 시작하지 않았다.


## ZARI-z-catalog-crawler — 공개 상품 치수 수집 봇과 읽기 전용 카탈로그 클라이언트 (2026-10-18)

기준 main `1cb98f2ae498264750cd2300dcf419b291cc89ca`. 상세·표·명령은 [evidence](evidence/ZARI-z-catalog-crawler.md). 결정은 [Dz-catalog-crawler](../design/DECISIONS.md), [SP-z-catalog-crawler](adr/SP-z-catalog-crawler.md), 런북은 [CATALOG_COLLECTION](CATALOG_COLLECTION.md). 소유자 지시(2026-10-15)로 추가된 노드다. 프로토콜·`BUILD_ID`·capability·DB version·기존 fixture 기대값은 바꾸지 않았다.

실제 변경:

- Rust `catalog_bundle.rs`: 치수 전용 번들(정규 JSON·SHA-256, 이미지 거부, 단위 변환, 신뢰도 일관성), 기존 provenance 검토로 스냅샷 변환(한 행이라도 격리되면 스냅샷 없음), core example과 WASM `reviewCatalogBundle`, 생성 계약 루트 3개.
- `tools/catalog-extension/`(MV3, 권한 scripting·nativeMessaging·activeTab, 파서·차단 감지·작업 실행기·수동 담기 팝업)와 `tools/catalog-crawler-bot/`(큐·pacing·robots·백오프·킬 스위치·락·0600 소켓·native host·ingest/build/publish/remove-source/status·env 게이트 R2 PutObject).
- 앱 `#/catalog` 번들 패널: 파일 → Rust 검토 → 사용자 확인 → 불변 카탈로그 캐시, 이미지 없는 평면·정면·상자 도형, "치수 미확인". 저장소 URL 읽기는 z-privacy-offline 가드와 충돌해 이 빌드에서 꺼 두고 읽기 규칙 코어만 시험으로 고정.
- 시험: Rust 14, vitest 147(도구 132 포함), 브라우저 7.
- 검토 수정(1라운드): 보유 수납함 복사 프리필이 카탈로그 범위 `evidenceIds`를 그대로 옮겨 외경 있는 가져온 변형 전부가 `dangling_evidence_ref`로 거절되던 문제를 고쳤다. 복사본은 근거 id를 비우고 `variantRef`가 다이제스트로 고정된 스냅샷을 가리키게 하며, 거절 시 실제 진단 코드가 화면에 나온다. 내경이 알 수 없음인 보유 수납함은 `validateCandidate` 계획에서 조건부(`chk:ic` 전부 unknown)로만 도달한다. 추가로 robots 작업이 사이트당 단일 호스트로 고정돼 allowlist 안 `store.ohou.se`가 항상 fail-closed이던 것을 호스트별 robots.txt 허용으로 고쳤다(RFC 9309; 각 호스트는 여전히 독립 pacing·차단).

검증(수정 라운드 후 전체 재실행): fmt·clippy·cargo test 260(1 ignored)·fixture 28+124·contracts·typecheck·lint·vitest 49파일 407·build·release manifest·토큰 41/41·Chromium 136 통과(전체)·parity 124 일치. Firefox·WebKit은 이 host에 브라우저가 없어 미실행. 이전 실행에서 product-completion·edit·print-share가 한 번씩 실패했고, 이번 전체 실행(기본 4 workers, 부하 호스트)에서는 probe·project·purchase-handoff·quality·spatial3d·workspace 6건이 탐색/워커 대기 타임아웃으로 실패했으나 각각 재실행과 workers=2 최종 전체 실행은 통과(원인 미규명, 재시도·타임아웃 변경 없음, 카탈로그 화면과 무관).

미완료·미검증: 실제 사이트 구조·실제 Chrome·native messaging·실제 R2, 앱의 저장소 URL 읽기 활성화(소유자 결정), 수집 수납함 안쪽의 지지면 결속 배치(내경·지지면 미확인 — 잠정 배치만 가능), 큰 번들(스냅샷 4 MiB 초과 거절).

다음: 독립 검토 2회 후 감독자 병합. 다른 노드는 시작하지 않았다.

## ZARI Easy Mode — 2026-11-02 사용자 지시 / review1 필수 수정

작업 브랜치 `feat/easy-mode`, 시작 HEAD `0fd20e6`. review1의 필수 수정 1–5를 반영했다. [수정 대응·근거](evidence/easy-mode/README.md), [실측 metrics](evidence/easy-mode/metrics.json), [디자인 결정](../design/DECISIONS.md)의 D-easy-mode를 함께 본다.

실제 변경:

- 기본 입구는 쉬운 모드, 기존 화면은 전문가 모드다. 하단 링크로 전환하며 최근 모드를 별도 키에 기억한다. 전문가 직접 경로·기존 testid·IndexedDB 데이터 계약은 유지한다.
- 첫 문장·시작하기·예제 링크, 질문 하나씩의 4단계, 뒤로가기, 물건 이름/치수·방 그림 선택·줄자 그림·cm 입력·단위 확인, localStorage 복원·손상·저장 실패 경로를 구현했다. 미확정 보조 문구는 문구 검토 표시와 `design/EASY_COPY_CANDIDATES.md`에 표시했다.
- Rust의 기존 evaluate_probe를 각 축에 재사용한다. 명목 크기의 3단계 판정·20mm 경계·방향별 차이를 Rust가 반환하며, 불완전하거나 유효하지 않은 입력은 unknown이다. 문 열기·설치·접근·오차는 미확인으로 남긴다. 상세 그림·표는 같은 응답을 표시한다. 프로젝트 protocol·스키마 version·DB version·보존 원문은 바꾸지 않았다.
- 본문 18px·결과 32px·버튼 48px, 주요 행동 하나의 하단 고정, 기존 semantic token, 포커스·스크린리더 레이블·reduced motion을 적용했다. 전문가 회귀는 기억된 전문가 모드로 실행하며 별도 context를 만드는 두 시험은 전문가 경로를 명시한다.
- 실제 Playwright 9개를 추가했다. 390×844 / 1440×900의 light/dark, 8개 화면 상태로 PNG 32개와 측정 자료를 `/workspace/shots/zari-easy/`에 기록한다. `node scripts/easy-artifacts.mjs`로 metrics.json·copy-candidates.md와 커밋할 metrics 복사본을 생성한다.

실측: 본문 최소 18px, 결과 32px, 버튼 최소 48px, 각 화면 주요 행동 1개, 가로 넘침 0px, axe 위반 0건. 실제 이미지로 390px light 측정 화면·dark 아슬아슬 결과·desktop light 결과를 확인했다. 새 success/warning/danger-on-app 대비를 포함해 88/88, checker 자체 시험 13개 통과. 모든 캡처는 draft다.

초기 검증 기록: fmt·clippy·Rust 261 통과(1 ignored)·생성 계약 124 fixture 구조·typecheck·lint·vitest 427 통과. 최초 Chromium 전체 workers=2는 155 통과/기존 전문가 워커 대기 2 실패, 최초 Firefox 전체 workers=2는 150 통과/7 실패(새 좌표 비교 정밀도 4건 수정, 기존 검색 대기 3건)였다. 타임아웃·baseline·판정을 낮추지 않고 직렬 실행으로 동시 부하를 분리했다.

최종 확인: Chromium 직렬 전체 157/157 통과 후 예제 공간을 유지하는 ‘다른 물건 해보기’에서도 예제 안내를 보존하도록 수정했다. 이 최종 코드의 쉬운 모드 9개를 Chromium·Firefox에서 실행해 18/18 통과했고 같은 경계 입력 8개의 native/Worker-WASM 전체 JSON이 일치했다. 기존 공통 fixture 124개 parity와 비정상 요청 검사 2개도 통과했다. 최종 vitest 51파일 427/427, typecheck·lint, clippy·fmt, build·production release manifest 검사를 통과했다. Node 24.22.1 / npm 11.21.1 / Rust 1.98.1 / wasm-bindgen 0.2.128 환경이다. 새로운 캡처의 source/PNG 해시는 metrics.json에 기록했다.

Firefox 후속: 최초 전체 실행에서 남았던 guided-onboarding·incremental-replan·plan 검색 3건을 같은 최종 코드와 기존 timeout으로 workers=1에서 실행해 3/3 통과했다. 최종 Firefox 전체를 한 번에 재실행한 결과는 아니며, 최초 전체 결과와 수정 후 9개/후속 3개 결과를 구분한다. 실패를 숨기는 자동 retry 설정은 추가하지 않았다.

미완료·미검증: WebKit은 host 라이브러리가 없어 launch 불가이고 두 의존성 설치 경로 모두 패키지 서버 오류로 실패했다. 실제 모바일 기기·수동 스크린리더·보조 문구 및 화면 사용자 승인은 미검증이다. 검색 이름은 물건 종류 선택 보조이며 실상품·실측 치수를 꾸며 제공하지 않는다. 이 결과는 한 물건의 명목 크기 확인이고 설치 검증·회전 배치·BOM 확정이 아니다.

다음: 독립 non-author exact-HEAD 검토, 문구 검토 표시와 draft 화면의 사용자 검토, WebKit 의존성이 갖춰진 host 검증. push·main 변경·merge·배포는 수행하지 않았다.

## ZARI Easy Mode — review2 필수 수정 (2026-11-02)

브랜치 `feat/easy-mode`, 시작 HEAD `5722383`. `/workspace/zari-easy-run/review2.md`의 필수 수정은 단계 제목의 키보드 포커스 표시 1건이다. 제목의 outline 제거 규칙을 삭제해 기존 semantic focus token을 적용했다. 기존 Playwright 키보드 시험을 확장해 시작·다음·결과·뒤로가기 직후 제목의 포커스/선 표시와 비동기 계산 완료 뒤 포커스 유지를 확인한다. Rust 판정·저장·전문가 testid·문구 계약은 그대로다.

수정 전 재현: 새 assertion이 첫 단계 제목의 `outline-style: none`을 검출해 실패했다(`/workspace/zari-easy-run/review2-focus-before.log`). 수정 후 Chromium·Firefox 각각 쉬운 모드 9개가 통과했고, 390px dark 키보드 캡처에서 제목의 2px solid 선과 3px offset을 실제 확인했다. [검증 근거](evidence/easy-mode/README.md), [갱신한 metrics](evidence/easy-mode/metrics.json)를 참고한다.

1440×900·390×844 각각 light/dark의 32장 캡처, metrics.json 및 copy-candidates.md를 `/workspace/shots/zari-easy/`에 재생성했다. 실측 본문 최소 18px·결과 32px·버튼 최소 48px·주요 행동 각 1개·넘침 0px·axe 위반 0건이다. 390px light 물건 화면과 1440px dark 결과 화면을 이미지로 확인했다. 캡처는 draft다.

완료한 검사: Rust fmt·clippy·전체 native tests·bootstrap fixture·WASM 의존성 트리, 생성 계약(124 fixture 구조)·typecheck·lint·Vitest 51파일 427개, 토큰 대비 88/88·자체 시험 13개. baseline·제품 계약·qualification·z 분모·review package·release candidate 무결성 검사도 통과했다.

최종 브라우저 검증: `npx playwright test --project=chromium --workers=1 --grep-invert '@parity|@capture|@bench'` 157/157 통과(12.3분), 같은 명령의 Firefox 프로젝트 157/157 통과(15.3분). 두 전체 실행 모두 최종 앱·시험 코드로 수행했고 자동 retry는 없으며 timeout·baseline·판정 기준을 낮추지 않았다. 쉬운 모드의 같은 경계 입력 8개 native/Worker-WASM 전체 JSON 비교도 두 브라우저에서 통과했다.

`npm run test:parity`는 공통 fixture 124개 비교·잘못된 요청 거부를 포함한 브라우저 검사 2개를 통과했다. `npm run build`와 `node scripts/check-release-manifest.mjs`도 통과했다(기존 chunk 크기 경고 있음, manifest errors 0). 갱신된 소스 9개·PNG 32개의 SHA-256, metrics의 저장소 복사본, copy-candidates.md 원문 일치도 확인했다. Node 24.22.1·Rust 1.98.1·wasm-bindgen 0.2.128 환경이다.

미검증·제약: WebKit launch preflight는 libevent·gstgl·gstcodecparsers·avif·soup·manette·enchant 부재로 실패해 전체 suite를 실행하지 못했다. 실제 모바일·수동 스크린리더·사용자 화면/보조 문구 승인은 미검증이다. 다음은 비작성자 exact-HEAD 검토, 문구 검토 표시·draft 화면의 사용자 검토, 의존성이 갖춰진 host의 WebKit 검사다. push·main 변경·merge·배포는 수행하지 않았다.


## PR #129 시각 QA 수정 — 2026-11-03

사용자 요청 1–4를 `feat/easy-mode`에서 반영했다. 예제·전문가 링크는 semantic touch token의 48px 이상 높이, inline-flex, 세로 가운데 정렬과 패딩을 갖는다. 초기 로드에서는 제목으로 포커스를 옮기지 않고 단계 변경 시 제목 포커스와 키보드 표시를 유지한다. 줄자 SVG는 본체·잠금 단추·눈금 띠·끝 고리를 그리며 한국어 aria-label과 설명을 제공한다. 빈 공간 화면의 ‘더 확인하기’를 제거했다. 결과의 부족한 방향만 700 굵기와 accent로 강조하고, 75rem 이상에서는 제목·결과·전문가 링크를 가운데 정렬한다. 입력 라벨은 왼쪽 정렬이다. 링크 패딩 추가 후 결과 화면에서 하단 링크가 고정 행동에 가리지 않도록 결과의 아래 여백도 조정했다.

Playwright의 390px/1440px × light/dark 여정에 링크의 실제 높이·정렬·패딩 영역 hit-test, 초기 제목의 비포커스 상태, 줄자의 접근 가능한 이름, ‘더 확인하기’ 부재, 부족 문구의 굵기·accent, 데스크톱 제목/본문의 중앙 정렬 검사를 추가했다. Rust 계산·Worker·저장 형식·보존 프롬프트·기존 승인 상태는 변경하지 않았다.

실행 완료: `npm run typecheck`, `npm run lint`, `npm test`(51파일 427개), `node scripts/check-design-tokens.mjs --self-test`(자체 시험 13개·대비 88/88). 링크 inline-flex의 부모 flex에 의한 blockification을 새 검사에서 검출해 부모를 텍스트 가운데 정렬로 수정했고, Chromium·Firefox 쉬운 모드 18/18이 통과했다. 이후 결과 아래 여백을 조정한 최종 소스의 전체 브라우저 검사는 진행 중이다.

WebKit 준비: 초기 실행은 호스트 라이브러리 부재로 거절되었다. 표준 install-deps의 Debian HTTP 500과 apt HTTPS TLS 실패 후, curl HTTPS로 Debian package index와 누락 패키지 26개를 받고 SHA-256을 검사해 기존 저장소 방식의 사용자 캐시에 추출했다. 기존 시스템 Mesa 경로와 software GL로 WebKit page launch를 확인했다. 저장소의 의존성·Playwright 설정은 바꾸지 않았다.

실제 이미지로 390px light 빈 공간의 줄자, 1440px light 첫 화면의 포커스 선 부재·정렬, 1440px dark 실패 결과의 강조를 확인했다. 캡처는 draft다. 전체 검사·최종 캡처 근거·남은 검증은 실행 종료 후 갱신한다.

## PR #129 최종 문구 적용 — 2026-11-03

브랜치 `feat/easy-mode`, 시작 HEAD `f0c054e`. 사용자 지정 `/workspace/shots/zari-easy/copy-argon-real.md`의 22행을 적용하고 [최종 문구](../design/EASY_COPY_CANDIDATES.md)에 예외를 함께 기록했다. 입력 도움·검색 질문·오류·예제·계산 중·결과·상세·접근 가능한 이름을 갱신했다. 방향별 여유와 잘못된 길이 안내는 Rust 응답에서 바꾸고 수치·판정·unknown 계약은 유지한다. 문구 검토용 DOM 속성을 제거했다.

결과 버튼은 ‘다른 물건 해보기’와 ‘처음으로’다. 단위 확인 제목 ‘혹시 mm로 재셨나요?’는 유지하며 확인 상자에는 ‘cm로 잰 숫자가 맞는지 확인해 주세요.’와 ‘네, cm가 맞아요’ 버튼을 둔다. 결과에는 결과 안내 한 줄만 두고 상세 범위는 접힌 ‘자세히 보기’ 안에서만 표시한다. 추가 확인 문구는 표시하지 않는다. 줄자 SVG의 aria-label은 표의 마지막 문구와 정확히 일치한다.

Playwright의 문구 기대값을 갱신하고 지정 버튼·단위 확인·결과 안내 중복 방지·상세 범위의 접힘/펼침·줄자 레이블 검사를 보강했다. 기존 미커밋 시각 QA 수정은 보존하며 이번 커밋에서 분리했다. 커밋 대상 코드의 전체 브라우저 검사는 별도 detached worktree에서 실행하고, 캡처 출력 경로만 `/tmp/zari-copy-final/isolated-shots`로 분리했다.

실행 완료: `npm run typecheck`, `npm run lint`, `npm test`(51파일 427개), `cargo fmt --all -- --check`, `cargo test -p zari-core --locked easy_fit`(대상 1개), `node scripts/check-design-tokens.mjs --self-test`(자체 시험 13개·대비 88/88). 분리한 커밋 대상 코드도 typecheck·lint와 test-mode Vite 빌드를 통과했다. 22행의 정적 문구와 사용자 예외, 줄자 레이블을 일회성 대조했다.

검증 중 발견·수정: 첫 전체 브라우저 실행은 방 선택 오류 시험에 남은 이전 기대값 ‘둘 곳을 골라 주세요.’를 검출해 중단했고 ‘놓을 곳을 골라 주세요.’로 수정했다. 현 작업 사본의 Chromium·Firefox 쉬운 모드 18개는 통과했다. WebKit 9개는 실행 전 라이브러리 경로 검사에서 실패했다. 라이브러리는 캐시의 `sys/lib/libproxy/libpxbackend-1.0.so`에 이미 있었고 두 WebKit 번들의 `sys/lib`에 해당 파일의 상대 심볼릭 링크를 추가해 기본 WebKit launch와 페이지 표시를 확인했다. 저장소 의존성·Playwright 설정·timeout·baseline·retry 설정은 바꾸지 않았다. 캐시 수정 후 WebKit 쉬운 모드 9개도 통과했다. 현 작업 사본의 세 브라우저 쉬운 모드 총 27개와 각 브라우저의 8개 native/Worker-WASM 전체 JSON 대조가 통과했고, 분리한 커밋 대상 코드의 전체 브라우저 검사는 `npm run test:browser -- --workers=3`에서 466/471 통과, WebKit 기존 전문가 경로 5개 실패였다. 추적 자료 확인 뒤 workers=1로 진단한 5개 중 대기 시간 초과 4개는 통과했고, 카탈로그 오프라인 새 탭 재방문 1개는 WebKit 내부 오류를 재현했다. GTK headed 실행과 별도 사본의 서비스 워커 네트워크 회피 진단에서도 같은 오류였다. 서비스 워커 진단 변경은 폐기했고 저장소 앱에는 적용하지 않았다. 다른 기존 WebKit 오프라인 시험과 같은 캐시 검증 범위로 맞출지, 문구만 커밋하며 기존 실패를 기록할지 사용자 결정 대기 중이다.

실제 이미지 확인: 현 작업 사본의 390px light 입력·결과와 1440px dark 상세 화면에서 최종 문구를 확인했다. 이 캡처에는 기존 미커밋 시각 QA 수정도 들어 있으며 화면 승인은 계속 draft다. 실제 모바일·수동 스크린리더·사용자 화면 baseline 승인·비작성자 exact-HEAD 검토는 미완료다. 다음 작업은 WebKit 검증 범위에 대한 사용자 결정 뒤 최종 검사와 커밋, 이후 비작성자 검토다. 사용자가 모든 검사의 통과를 요구했으므로 현재 커밋·push는 보류했다. merge·배포는 수행하지 않는다.

## 2026-11-05 — Space Fit MVP 로컬 구현과 검증 (M1–M4 실물 수용은 미완료)

- 요청/결정: `docs/design/space-fit.md` 전체와 §14를 기준으로
  `feat/space-fit-mvp` worktree 안에서 구현했다. 축별 기본 여유 5mm, 혼합 최대
  2종, 미확인 접힘, 서버 환경의 DeepSeek Flash, 비용 상한 기본 꺼짐을 적용했다.
  보존 프롬프트·SOURCE_MANIFEST·main·원격·배포·태그는 변경하지 않았다.
- 수집: 기존 Native Messaging 봇/Chrome 확장에 MUJI/Daiso 텍스트 파서를 추가했다.
  공식 MUJI 링크의 현재 목적지는 `mujikorea.co.kr`, 다이소 기업 사이트의 몰
  링크는 `www.daisomall.co.kr`임을 웹으로 확인한 뒤 정확한 호스트만 등록했다.
  legacy MUJI alias/이미지 호스트/wildcard subdomain은 등록하지 않았다.
  옵션·외경/내경/포장을 분리하며 URL을 포함한 사양 절은 버린다. 새 자료는 항상
  `unconfirmed`이고 이미지 수집은 없다. 손으로 쓴 합성 HTML fixture로 검증했다.
- 수집 차단: 다이소몰 HTTP 403에서 추가 접근을 중단했다. MUJI robots는 읽을 수
  없어 `robots_unverified`다. 두 출처는 기본 비활성이며 운영자 검토/명시적 재개와
  새 robots 확인 전에는 요청하지 않는다. 차단은 cooldown 이후에도 유지한다.
  실패 작업(마지막 방문 시각이 없는 legacy 실패 포함)은 자동 재시도하지 않는다.
- Rust: 새 `space_fit.rs`와 얇은 WASM session을 추가했다. 기존 cm 정수 mm 파서와
  카탈로그 검증/digest를 재사용한다. 단일 상품 전수 검사, 허용된 upright0/90,
  같은 제품 N×M×K 압축 격자, 2종·64개 이하의 바닥 행 조합을 생성한다.
  K>1은 확인된 적층 maxUnits 범위만 생성하고 하중은 계속 unknown이다.
  별도 압축 AABB/수량/바닥·방향·적층 검사 후 후보를 반환한다. 외경·내용물·설치·
  개폐·접근·하중·방향·수량·오차 상태를 구분한다. 기본 5mm는 축 끝에서 한 번
  남기는 검색 조건이며 제품 사이 간격은 0이다. 제조사 안전 여유가 아니다.
- 성능/범위: 상품 최대 5,000개, 한 step 최대 1,000 node/100개 조합, Worker 상주
  상태와 명시적 이어보기, 화면 조합 최대 2,000개다. 단일 후보와 각 조합 페이지는
  결정론적으로 정렬한다. 미탐색 범위가 있으면 완료로 표시하지 않는다. 서로 다른
  제품 적층, 일반 3D 전수 탐색, 전역 최적/전역 순위, 실제 모바일 p95는 달성한
  것으로 주장하지 않는다. v1의 4 MiB snapshot/10 MiB bundle 한도를 유지한다.
- 카탈로그: 기존 v1 R2 reader에 UTF-8 길이/hash 결속과 스트림 제한을 보강했다.
  앱은 빌드 설정으로 고정한 public R2 bucket origin만 credentials omit / redirect
  error / no-referrer GET으로 읽는다. 정상 번들은 별도 IndexedDB에 캐시하고
  장애 시 같은 R2 base의 캐시를 Rust 재검토 후 쓴다. 원격 쓰기/판매처 fetch/AI
  호출은 앱에 없다. 파일 가져오기는 dev/test 전용이다. v2 shard/release/철회
  publisher, 실제 R2/CORS 연결은 이번에 완료하지 않았다.
- 서버 AI: 봇의 낮은 신뢰도 짧은 사양에만 `deepseek-flash` fallback을 연결했다.
  키는 `process.env.DEEPSEEK_API_KEY`만 읽고 출력/로그하지 않는다. 정확한 옵션,
  외경 역할, 원문 evidence span, 축/단위/값, 제한 JSON을 확인한 뒤 기존 Rust
  bundle tool로 검증한다. high confidence도 unconfirmed다. 30초/400 output token/
  16 KiB 응답, run 내 최대 1,000개 cache와 실패 재호출 방지가 있다. `aiCostCap`
  기본 null; 선택 상한은 검증된 단가를 요구하는 per-run 예약/사용량 계산이다.
  durable 일/월 한도·cross-run cache·AI 조합 순위·실제 유료 호출은 미구현/미실행이다.
- 화면: 첫 입구/`#/space-fit`는 가로·깊이·높이 cm와 단추 하나다. 딱 맞음/조합,
  접힌 치수 확인 중, 더 보기/탐색 제한, 오류 초점·stale·취소·입력 보존을 구현했다.
  새 `zari.space-fit.v1` 초안과 캐시는 기존 easy/프로젝트 저장과 분리했다.
  `#/easy` 물건 비교·전문가 프로젝트를 보존했다. 도형은 같은 후보의 Rust 좌표를
  투영한 개략 그림이며 새 PlanSnapshot 채택/견적/가이드 기능을 만들지 않았다.
  기존 전문가 도면/BOM/가이드의 같은 snapshot 계약은 회귀 시험으로 유지했다.
- 실행 검증:
  - `cargo test --workspace --locked`: **268 passed, 1 ignored, 0 failed** (30 suites).
  - `npm test` (`vitest run`): **458 passed / 54 files**.
  - `npx playwright test --project=chromium --workers=1 --grep-invert '@parity|@capture|@bench'`:
    **163 passed** (12.6분). 새 Space Fit 6개에 다중 페이지 native Rust ↔ 실제
    browser Worker/WASM 전체 JSON 대조와 입력 수정 중 Worker 취소를 포함했다.
  - 초기 workers=2 실행은 160 pass/2 fail였다. 잘못 옮긴 easy mode-memory 테스트
    주소를 새 입구 계약에 맞게 수정했다. 기존 execution-checklist의 5초 Worker
    제한 중단은 native/브라우저 동시 부하를 피한 serial 전체 실행에서 통과했다.
    그 검사·생산 timeout·assertion을 삭제/완화하거나 자동 retry하지 않았다.
  - `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`,
    `npm run contracts:check`(124 fixture structures), `npm run typecheck`, `npm run lint` 통과.
  - 실제 `npm run wasm:build` / test build와 별도 production build 통과. production
    Chromium smoke에서 파일 입력 0개, 외부 요청 0개, 미설정 자료 오류/입력 유지 확인.
    기존 대형 chunk 경고는 남아 있다.
  - `node scripts/check-design-tokens.mjs --self-test`: **13 self-tests, 90/90 contrast cases**.
    실제 320px(light/dark axe·keyboard·forced-colors), 390/1440px(light/dark) 검토에서
    가로 넘침 없음/주요 단추 48px 확인. 캡처는 draft이며 승인 baseline으로 올리지 않았다.
- 검증 산출물: 로컬 `test-results/space-fit-review/`의 draft 화면/metrics와
  `test-results/space-fit-run/logs/`, 사용자 지정 `/workspace/zari-fit-run/RESULT.md`.
- 미완료/다음: 허용 robots와 실제 옵션 URL/텍스트 확보 → 사람/독립 규칙의 세 축·옵션·
  돌출 확인 → 실제 R2/CORS 설정 → 두 판매처 수집/확인/R2/검색 여정 → 사용자 사용 수용.
  실제 휴대폰·Firefox/WebKit 전체 matrix·사용자 화면 승인·비작성자 exact-HEAD review는
  미완료다. 사용자가 언급한 main의 WebKit `catalog-crawler:67` 실패는 여기서 재현하지
  않았으며 그 테스트를 비활성화하지 않았다. M4·출시·배포 완료를 선언하지 않는다.

### 2026-11-05 16:31 KST 승인 — headed Chrome / DeepSeek Flash 치수 수집

- `tools/catalog-trial/trial-deepseek.ts`를 추가했다. 지정 Chrome profile,
  DISPLAY=:12, 실제 headed Chrome/default UA/no proxy, 이미지·미디어·폰트 차단,
  DOMContentLoaded 뒤 9초 렌더 대기, MUJI 4–8초 간격을 사용한다.
  기존 adapter의 1,024자 제한 때문에 같은 `deepseek-flash` 모델로 12,000자 이하의
  visible innerText를 JSON response_format으로 보낸다. 키는 env에서만 읽는다.
- DAISO robots 200을 먼저 확인했다. `/ds/`와 `/pd/pdr/` 허용 및 30초 delay를
  적용하고, navigation뿐 아니라 모든 허용된 DAISO 요청을 직렬 제한한다.
  허용 검색 페이지에서 상품 링크를 발견하지 못해 상품 방문/AI 호출 없이 종료했다.
  실행 뒤 보수적으로 `empty_page:no_product_links`로 분류하여 로컬
  `/workspace/zari-fit-run/state/daiso.disabled`를 기록했다. 재시도하지 않았다.
- 기존 MUJI 9개 중 치수 누락 4개를 productUrl로 재방문했다. 실제 DeepSeek 호출
  **4회**, 네 항목 모두 literal evidence/0.5–300cm 검사를 통과했다. 원본 5개를
  보존하여 **9 items / 9 with dims**, DAISO **0 / 0**이다. 모두 unconfirmed다.
  로컬 real-items.v1.json에 원본을 보관하고 real-items.json을 갱신했다.
- 새 추출은 real-items.json에 confidence `llm`과 evidence rawText를 기록한다.
  Rust v1 계약에는 llm enum이 없어 bundle 입력 경계에서 `low`로 명시 변환한다
  (치수 미확보는 unparsed). 따라서 새 네 항목은 fit 계산에서 계속 unknown이며,
  자동 추출을 확인된 치수로 승격하지 않았다. 앱/공유 Rust 계약 변경은 없다.
- 기존 Rust buildBundle로 9개 전부 수용/거절 0인 `b-cece21958d57f694`를 생성하고,
  사용자 승인 범위에서 기존 publish-file.ts로 zari-catalog R2에 게시했다.
  public latest.json **200**, 새 bundleId/digest 일치, bundle **200** 및 로컬과
  공개 응답 **4,457 bytes 전체 일치**를 확인했다. 앱 배포는 수행하지 않았다.
- 검증: trial/robots offline tests **13 passed / 3 files**, `npm run typecheck` 통과.
  새 sanity test는 범위 경계, NaN/null, 허구/빈 evidence, 원문에 없는 값,
  내경 거절 및 mm→cm를 포함한다. 네트워크/키 없이 실행한다.
- 로컬 근거: `/workspace/zari-fit-run/ds-run.json`, `ds-publish-verification.json`,
  `DS_RESULT.md`. 미완료/다음: DAISO 사람 검토 후 재개 판단, 새 MUJI 네 상품의
  축·옵션·외경 독립 확인 및 비작성자 exact-HEAD review. 새 Rust/WASM 계산 변경은
  없으며 전체 browser/native parity는 이번 작업에서 재실행하지 않았다.
  push/merge/tag/branch 변경/앱 배포는 수행하지 않았다.

### 2026-11-05 16:59 KST 승인 — DAISO 카테고리 단일 재개 시도

- `d9f0e17`의 DeepSeek sibling을 재사용한
  `tools/catalog-trial/trial-daiso-category.ts`를 추가했다. 기존 disabled flag를
  자동 삭제하지 않고, 전용 backup이 있으면 재실행을 거절한다. 실제 headed
  Chrome / DISPLAY=:12 / 지정 profile / default UA / no proxy·login과
  image·media·font 차단을 유지했다. `/robots.txt`를 먼저 읽고 이후 DAISO 요청을
  `/ds/`, `/pd/pdr/`와 새 robots 허용 교집합으로 제한했다.
- robots **200**, User-agent `*`의 Crawl-delay **30초**. robots navigation
  08:01:33.545Z → 승인 category navigation 08:02:03.548Z로 **30.003초** 간격이었다.
  category **200** 뒤 10초 render 대기·600px scroll·추가 1초 대기에도 상품 없이
  navigation/footer만 나타났다. `empty_page`로 즉시 중단하여
  `/workspace/zari-fit-run/state/daiso.disabled`를 썼다. 추가 접근/재시도 없음.
  방문은 robots 1개와 category 1개, detail **0**, DAISO **0개/치수 0개**,
  이번 DeepSeek 호출 **0회**다. 두 판매처 수집 성공으로 기록하지 않는다.
- `real-items.ds2-backup.json`을 먼저 보관했다. MUJI **9개/치수 9개**를 유지하고
  상판 `59138`만 `categoryHint=other`로 바꿨다. 기존 Rust SpaceFit의 `bin` 필터로
  적합성 후보에서 제외된다. 나머지 필드·다른 8개 항목의 동일성을 확인했다.
  전부 unconfirmed이며 llm→low 변환과 literal evidence/range 검사를 유지했다.
- Rust bundle tool이 9개 수용/거절 0인 **b-3f1f3dfb266282aa**를 생성했다.
  승인된 `publish-file.ts`로 기존 `zari-catalog`에 게시했다. public latest와 새
  bundle 모두 **200**, latest의 bundleId/digest 일치, 공개 bundle **4,459 bytes**가
  로컬과 완전히 같다. 앱 배포는 수행하지 않았다.
- 검증: 기존 trial/robots/publish/bundle-flow **41 tests / 5 files**와 신규 경로
  제한 검사 **1 test / 1 file** 통과. `npm run typecheck`, Rust `space_fit`
  **7 tests**, `node --check`, `git diff --check` 통과. 앱/Rust 구현 변경은 없고
  실제 browser/native parity는 이번에 재실행하지 않았다.
- 근거: `/workspace/zari-fit-run/DS2_RESULT.md`, `ds2-run.json`,
  `ds2-publish-verification.json`, `ds2-page-2.txt`, `ds2-daiso-robots.txt`.
  다음: DAISO는 사람 검토와 별도 명시적 재개 전까지 disabled 유지. MUJI 치수의
  축/옵션/외경 독립 확인과 비작성자 exact-HEAD review는 미완료다. 사용자 지시로
  현재 기능 branch를 Codex 명의로 commit하고 `sg feat/space-fit-mvp`에 push한다.
  main push·merge·태그 변경·앱 배포는 수행하지 않는다.

### 2026-11-06 18:57 KST 승인 — DAISO 확장 allowlist / headed Chrome DS3

- DAISO shared allowlist에 `/ds/`, `/pd/` pathPrefixes를 적용하고 manifest에
  `/ds/*`를 추가했다. 기존 `/pd/pdl/SCR_PDL_0001?pdNo=` 상품 식별은 유지했다.
  승인된 재개에 따라 static blockedReason만 제거했다. live 차단 뒤 operator
  resume 전까지 host disabled를 유지하는 scheduler 계약은 보존했다.
- 확장 render settle을 robots 1.5초 / 상품 2.5초 / listing 15초로 구분했다.
  DAISO listing의 추출 상품 링크가 0개이면 empty_listing 차단으로 반환하여
  navigation/footer만 있는 DOM을 성공으로 처리하지 않는다.
- 실제 Google Chrome 156.0.8078.47, DISPLAY=:12, 전용 ext-state profile과
  `--load-extension`으로 실행했다. switch만으로 확장이 로드되지 않아 Chrome
  developer UI의 Load unpacked로 같은 경로를 설치했다. 최초 두 connection
  setup은 90초 만료로 끝났고 DAISO 요청은 0회였다. 최종 CLI run handler는
  extension 연결 대기만 600초로 늘렸으며 native connection이 실제 성립했다.
  Playwright/CDP/UA 변경/로그인/프록시/우회는 사용하지 않았다. profile에서
  이미지 로드를 차단하고 수집기는 DOM/meta/JSON-LD 텍스트만 읽었다.
- 시드는 승인 category URL 단 하나다. config는 minIntervalMs=30000,
  pagesPerRun=15, dailyPerHost=20, jitterMs=0, publishEvery=0이다.
  robots **200**, `*` Crawl-delay **30초**, `/ds/`, `/pd/pdr/` Allow 확인.
  robots job 10:07:51.108Z → category job 10:08:21.138Z (**30.030초**).
  category에서 load 완료 뒤 15초 대기에도 상품 링크 **0**, empty_listing으로
  host를 비활성화하고 종료했다. robots 1회/category 1회/product 0회,
  DAISO **0 items / 0 with dims**, AI 호출 0회다. 재방문하지 않았다.
- `/workspace/zari-fit-run/state/daiso.disabled`를 재생성했다. MUJI real-items.json과
  상판 59138의 기존 제외 상태를 변경하지 않았다. 새 번들/R2 게시 없음.
  Computer egress는 활성화하지 않았다. 다음 합법적 선택지는 준태님 컴퓨터를
  통한 Settings → Computer egress이며 별도 사람 판단 후 진행해야 한다.
- 검증: `npx vitest run tools/catalog-extension/tests tools/catalog-crawler-bot/tests`
  **160 passed / 13 files**, `npm run typecheck`, `git diff --check` 통과.
  앱/Rust 계산 변경 없음, browser/native WASM parity는 재실행하지 않았다.
- 근거: `/workspace/zari-fit-run/DS3_EXT_RESULT.md`, ext-state/run.log,
  ext-state/hosts.json, ext-state/cli-run.log. 비작성자 exact-HEAD review 미완료.
  사용자 승인 범위에서 Codex 명의 commit과 `sg feat/space-fit-mvp` push만 수행한다.
  main push/merge/tag 변경/앱 배포는 수행하지 않는다.

### 2026-11-06 DS4 — DAISO PDR 상품 식별 수정 / 승인된 단일 재개

- shared productKey가 numeric pdNo를 가진 PDR/PDL 두 경로를 인식하고,
  canonicalProductUrl은 PDR + pdNo만 남긴다. recmYn=N 등 부가 query가 있는
  live 형태와 legacy listing dedupe, invalid ID, parser fixture 회귀를 검증했다.
- extension + crawler-bot unit tests: **163 passed / 13 files**. typecheck 통과.
- 승인된 ext-state host resume와 기존 extension ID/native host/profile, DISPLAY=:12의
  headed Chrome으로 단 한 번 재개했다. minIntervalMs=30000/pagesPerRun=15/
  dailyPerHost=20을 유지하고 기존 daily count도 보존했다. 단일 category seed 유지.
- fresh robots 요청 2026-11-06T10:19:23.486Z → **403** 판정으로 host closed.
  listing/product 방문 0, 새 상품 0/치수 0, DeepSeek 0회. 추가 요청/재시도 없이
  daiso.disabled를 재생성했다. 기존 MUJI 9개와 상판 제외는 변경하지 않았다.
  새 bundle/R2 게시 없음. 앱 배포/main push/merge 없음.
- 근거: /workspace/zari-fit-run/DS4_PDR_RESULT.md, ext-state/ds4-cli.log,
  ext-state/run.log, hosts.json. Rust/app 변경 없음; browser/native WASM parity는
  재실행하지 않았다. 비작성자 exact-HEAD review 미완료. 다음은 별도 owner resume
  판단과 실제 상품 치수/옵션 독립 확인이다. Codex 명의 commit 후 sg의 현재 branch만 push.

### 2026-11-10 PR-A — 결과 블록 판매처·분류·가격·치수 근거 계약 (사용자 결정 D1–D3)

- 추가: `dimensions.origin`(`imageOcr`/`pageText`/`unspecified`). 수집기가 `rawText` 앞에 붙이는
  `[image-OCR]` 표식으로만 판정한다. 실번들 `b-c8fb29299e687ad0`(읽기 전용) 측정: 상품 38개,
  보관함 31개 → confirmed 0 · reference 31(imageOcr 17, pageText 14) · unknown 0, 가격 known(참고) 31.
  OCR 형태의 합성 fixture로 Rust 단위 시험을 추가했다.
- 리뷰 반영(DeepSeek flash, 읽기 전용): listing은 snapshot의 unknown 축만 채우고 Known 축을 덮어쓰지 않는다
  (부분 Known 시험 추가). offer는 재고 있음 → Known 가격 → id 순으로 하나만 골라 판매처·가격·묶음 수량에 쓴다.
  `expect` 제거. WASM·예제 입력 상한을 snapshot(4 MiB)+listings(번들 10 MiB)에 맞춰 16 MiB로 올렸다.
  R2 경로에서 listings가 비면 `catalog_listings_missing`으로 거절한다. `unmeasured` 200개 상한 시험 추가.

- 결정 기록: `design/DECISIONS.md`의 `D-space-fit-listing-provenance`에 2026-11-10
  준태님 결정 D1(판매처/source·분류·가격·치수 근거), D2(크롤/OCR/상품명 유래 치수는
  참고치이며 적합성 계산에 포함), D3(unknown을 가격·묶음 수량·단가·치수로 발명하지
  않음)을 기록했다. 보존 프롬프트와 `SOURCE_MANIFEST.json`은 변경하지 않았다.
- Rust 권위: `SpaceFitInput`에 optional `listings`를 추가했다. 앱이 검토한 번들
  `items`를 side channel로 보내면 Rust가 `catalog_bundle`과 같은 규칙으로 다시
  검증한다. `check_item`을 복제하지 않고 `pub(crate) validate_listing`과
  `listing_outer_mm`으로 `axis_mm` 변환을 재사용했다. 잘못된 listing, 중복 id,
  snapshot에 없는 `p-{id}`는 `space_fit_listing_invalid`로 거절하며 최대 5,000개다.
  known snapshot 사실을 listing이 덮어쓰지 않는다.
- 치수 provenance: (a) 외경 3축 Known+Confirmed → `confirmed`; (b) 3축 Known이나
  전부 Confirmed는 아님 → `reference`; (c) snapshot 미상 + listing의 W/D/H·단위가
  있고 confidence가 unparsed가 아님(low 포함) → `reference`; (d) 그 외 → `unknown`.
  참고치는 확정치와 동일하게 평가·반환하고, 쌓기 K>1은 confirmed stackability를
  그대로 요구한다. block이 하나라도 confirmed가 아니면 `unconfirmed`는 true이며
  candidate `dimensionProvenance`는 block 중 최악값이다. 정렬의 confirmed 우선
  키는 유지하고 참고치를 숨기지 않는다. 치수가 전혀 없는 variant만
  `unmeasured`(안정 순서 첫 200개, 첫 page에만)로 보내고 `missingDimensions`는
  전체 개수를 유지한다. `solverVersion`은 `space-fit-2`다.
- 계약: block에 `source`(nullable CrawlSite), `sellerId`(안정 offer의 첫 seller,
  없으면 `seller-{site}`, 그것도 없으면 null), `category` `{hint,label|null}`,
  `price`(known `{packPriceKrw,packQuantity|null,unitPriceKrw|null,basis}` 또는
  `unknown`), `dimensions` `{provenance,basis,origin}`를 추가했다. 가격은 snapshot Known
  offer의 `packPrice`를 우선하고, 없으면 listing `priceText`가
  `^\s*(\d{1,3}(,\d{3})+|\d+)\s*(원|KRW)\s*$`(대소문자 구분)일 때만 0 초과
  100,000,000 이하를 `reference`로 쓴다. `packQuantity`는 snapshot 값만,
  단가는 묶음 수량을 알 때 정확히 나누어떨어질 때만 계산하며 합계는 만들지 않는다.
  번들 스키마에 origin 필드를 추가하지 않았고, `origin`은 `rawText`의 `[image-OCR]` 표식에서만 판정한다. `deny_unknown_fields`는
  유지했다.
- 웹: `catalog.ts`의 `LoadedCatalog.listings`가 R2 번들, 캐시 번들, 개발용 파일의
  같은 검토 텍스트에서 `items`를 넘긴다. `SpaceFit.tsx`는 `listings`를 입력에 넣고
  첫 page의 `unmeasured`만 보관한다(뒤 page의 빈 배열이 지우지 않음). 새 한국어
  UI 문자열·레이아웃 변경은 없고 worker는 그대로다. 생성 계약은
  `npm run contracts:generate`로만 갱신했다(수기 편집 없음).
- fixture: `tests/fixtures/space-fit/input.json`에 snapshot과 일치하는 합성 MUJI
  listing 2개를 넣어 native/browser WASM parity가 side channel을 지나가게 했다.
- 검증(실행값): `cargo fmt --all -- --check` 통과, `cargo clippy --workspace
  --all-targets --locked -- -D warnings` 통과(0 warning), `cargo test --workspace
  --locked` **275 passed / 0 failed / 1 ignored**, `fixture_runner fixtures/bootstrap`
  exit 0, `cargo tree -p zari-wasm --target wasm32-unknown-unknown ...` exit 0,
  `npm run wasm:build` 통과(wasm-bindgen 0.2.128), `npm run contracts:check`
  **124 fixture structures valid**, `npm run typecheck` 통과, `npm run lint` 통과,
  `npm test` **494 passed / 58 files**, `npm run build` 통과,
  `node scripts/check-design-tokens.mjs --self-test` **80 base tokens / 90/90
  contrast cases**, space-fit Playwright **6 passed**, `npm run test:parity`
  **2 passed / 124 shared fixtures**. 전체 browser suite(기본 병렬)는 157 passed /
  6 failed였고, 실패한 offer-bundles·plan·print-share·probe·purchase-handoff를
  단독/직렬 재실행하면 **15 tests 모두 통과**했다(space-fit 실패 0, 부하로 인한
  기존 flake로 판단). `npm test`도 첫 병렬 실행에서 session/dimension 테스트
  timeout이 1–2개 있었으나 재실행에서 494개 전부 통과했다.
- 미완료: PR-B 화면에서 참고치 badge·판매처/분류/가격 표시, OCR origin 스키마 매핑,
  가격 문법은 현재 `원`/`KRW`만 지원. `unmeasured` 첫-page 한정은 문서화된 선택이며
  UI는 아직 표시하지 않는다. 비작성자 exact-HEAD review와 commit/push는 이 작업
  범위 밖이며 수행하지 않았다. 다음: PR-B UI, review, CI exact-head 확인.

### 2026-11-10 PR-B — SpaceFit 결과 한 목록·참고치 배지·가격 표시 (UI 전용)

- 시각 검증·리뷰 반영(코디네이터, 실 R2 번들 `b-c8fb29299e687ad0` 읽기 전용): 이름 끝의 기본 옵션 표식
  ` 기본` 제거, 요약 `scroll-margin-top`, 조합의 링크·놓는 법 줄에 제품명 접두(같은 문구가 다른 판매처를
  가리키지 않게, 링크 키는 variantId+url), 모든 블록 가격이 unknown이면 한 줄, 수량 문장 32px
  (`--zari-text-title`, DESIGN.md 쉬운 모드 결과 32px 이상), 참고 가격 배지 제거(설명 문장이 크기용이라
  잘못된 출처 설명이 됨 → copy-todo). 시험 추가: 빈 결과 요약, 배지 Tab 초점 outline, 페이지 넘김 id 중복 없음.
- 알려진 한계: 첫 page는 같은 상품 격자 단계에서 node 예산을 다 써서 서로 다른 두 상품 조합은
  `조합 더 찾기`를 눌러야 나온다(실번들 60×30×35: 첫 page 123개, 10번 누르면 1123개, 1위가 조합).
  기본 정렬이 남는 공간 순이라 조합이 늦게 보인다. PR-C/D 또는 Rust 단계 순서 조정에서 다룬다.
- 미확인 상품 미리보기는 Rust가 앞 200개만 보내므로 그보다 많으면 나머지는 목록에 없다(개수는 전체). 안내 문구는 copy-todo.

- 범위: `apps/web/src/features/space-fit/`와 그 시험·fixture·디자인 문서만 바꿨다.
  Rust·계약 생성 코드·R2·배포·catalog 데이터·main은 건드리지 않았다. commit/push는
  하지 않았다.
- 화면: 단일·조합을 `mergeCandidates`로 합친 한 목록으로 표시하고 `딱 맞음`/`조합`
  영역을 없앴다. 정렬은 `occupiedVolumeMm3` 내림차순 BigInt, confirmed before
  reference, id 순이다. 20개 + `더 보기` 20개, 기존 `조합 더 찾기`·2,000개 한도
  문구는 유지했다. 결과 요약은 `h2` `tabindex=-1`이며 첫 page에서만 초점을 받고
  `aria-live`로 한 번 알린다(개수는 `aria-live="off"`). `prefers-reduced-motion`에서는
  부드러운 스크롤을 쓰지 않는다.
- 입력: 가로/깊이/높이 레이블을 항상 보이고 cm는 필드 안 고정, `inputMode="decimal"`,
  `enterKeyHint="search"`, placeholder 60/40/40을 유지했다. `맞는 수납함 찾기`는
  입력 form의 sticky bottom bar(panel 토큰 배경, safe-area 여백)에 두었다.
- 행: 판매처(무인양품/다이소)·분류 메타, 제품명 `h3`, `수납함 {n}개가 딱 들어가요`
  (BigInt 합), 축별 `{방향}로 {n}cm 남아요`, 블록별 가격, 판매처 새 탭 링크,
  접힌 `놓는 모양 보기`(SVG·배치·기존 확인 문구) 순서다. 목록 뒤에는 단일 접힌
  `치수 확인 중 ({n}개)`을 두고 미확인 상품 이름·판매처·링크를 넣는다.
- 참고치: 치수 provenance가 reference인 행의 meta 줄에만
  `참고치` 버튼을 두고 `aria-expanded`/`aria-controls`로 설명 문단을 펼친다.
  confirmed 행에는 배지가 없다. 버튼 높이는 48px 이상이다.
- 가격: known이고 묶음 수량·개당 가격이 있으면
  `한 개 {가격}원 · 다 해서 {가격}원`(총액은 `ceil(quantity / packQuantity) *
  packPriceKrw` BigInt)을 표시한다. 그 외에는 `가격은 파는 곳에서 봐 주세요`만
  표시한다. 판매처 표시가만 아는 문구는 승인 전이라 `results.ts`에
  `// copy-todo: pack-price line (판매처 표시가 {가격}원, 묶음 수량 미확인) needs Argon approval`
  주석만 남기고 렌더하지 않는다. 현재 copy-todo는 이 한 건이다.
- 문구: `찾고 있어요.` → `들어갈 수 있는지 맞춰 보고 있어요.`, 입력 기준 안내 →
  `적어 주신 크기대로만 맞춰 본 결과예요. 축마다 0.5cm를 남겨요.`, 확인 안내 →
  `문이 잘 열리는지, 넣고 빼기 편한지는 따로 살펴봐 주세요.`로 바꿨다. 기존
  `상품 {n}개를 확인했어요.`, `치수를 확인한 수납함은 아직 찾지 못했어요.`,
  `크기와 판매처 보기` details를 제거했다. 승인되지 않은 새 한국어 문구는 없다.
- 파일: `features/space-fit/results.ts`(신규 helper), `SpaceFit.tsx`, `space-fit.css`,
  `tests/unit/spaceFitResults.test.ts`(신규), `tests/unit/spaceFitCatalog.test.ts`,
  `tests/browser/space-fit.spec.ts`, `tests/fixtures/space-fit/catalog.json`.
- fixture: 손으로 hash를 고치지 않고 저장소 도구
  `cargo run -p zari-core --example catalog_bundle_tool build 2026-11-05T00:00:00Z 1`로
  재생성했다. 치수 미확인 합성 다이소 item 1개를 더해 총 3개, bundleId
  `b-b2bc69873c8c1aea`, 1,255 bytes다. 검토 결과 review 통과·variant 3개·미확인 1개를
  확인했다.
- 검증(실행값): `npm run typecheck` 통과, `npm run lint` 통과,
  `npm test` **505 passed / 59 files**, `node scripts/check-design-tokens.mjs
  --self-test` **80 base tokens / 90/90 contrast cases**, 같은 스크립트 CI 실행도
  **80 / 90/90**, `npm run contracts:check` **124 fixture structures valid**,
  `npm run test:build` 통과, `npx playwright test apps/web/tests/browser/space-fit.spec.ts
  apps/web/tests/browser/easy-mode.spec.ts --project=chromium` **19 passed / 0 failed** (2차 리뷰 수정 후 재실행, `npm test` 506 passed / 59 files).
  space-fit Playwright에는 합친 목록·요약 초점·sticky·미확인 접힘·stale 흐름,
  참고치 키보드(Enter/Space), 가격 줄 unknown 문구(조합의 unknown 가격은 한 줄로 합침, 9줄), 320px light/dark axe와
  넘침 없음, forced colors, native Rust ↔ 실제 Worker/WASM parity, 진행 중 편집
  취소가 포함된다.
- 미완료: PR-C의 필터·정렬 UI, PR-D의 여유 공간/빈 상태/가상화는 이 PR에 없다.
  실제 판매처·실기기·approved baseline 수용, 비작성자 exact-HEAD review, commit/push는
  수행하지 않았다. 묶음 가격만 아는 경우의 문구는 Argon 승인 대기다. 다음: PR-C,
  exact-head CI, 독립 review.

#### PR-B 2차 리뷰(DeepSeek flash, read-only) 반영

- 조합 링크: 같은 이름(옵션만 다른 variant, offer 여러 개)이 겹치면 이름 뒤에 번호를 붙여 링크 텍스트가 항상 달라지게 했다.
- `isReferencePrice` 주석을 실제 상태(UI 미표시, copy-todo)로 고쳤다.
- `.space-links`·`.space-link`·배치 문단에 `overflow-wrap:anywhere`(+keep-all)를 더해 긴 상품명이 320px에서 넘치지 않게 했다.
- 측정함: typecheck·lint 통과, `npm test` 506/506, space-fit+easy-mode Chromium 19 passed.
- 남김(후속 PR): `조합 더 찾기` 경로의 id 중복 테스트, 가격 확인된 block과 미확인 block이 섞인 조합 fixture 테스트, 긴 이름 fixture — 현재 실데이터 묶음 수량이 모두 미확인이라 fixture 추가가 필요하다.


### 2026-11-10 PR-C — SpaceFit 필터·정렬·혼합 조합 자동 단계 (UI 전용)

- 범위: `apps/web/src/features/space-fit/`(신규 `view.ts`), `apps/web/src/app/App.tsx`,
  같은 기능의 단위·브라우저 시험, `design/COMPONENTS.md`·`design/SCREENS.md`·
  `design/DECISIONS.md`만 바꿨다. Rust crates·계약 생성 코드·R2·배포·catalog
  데이터·main은 건드리지 않았다.
- 보기 상태: `view.ts`는 `SortKey`(`leftover`|`price`|`count`)와
  `ViewState{sellers,types,sort}`를 정의하고, hash의 `?` 뒤 query만 읽어
  `sort`·`seller`·`type`을 복원한다. 모르는 정렬·판매처 값은 버리고 중복은 합친다.
  기본값이면 경로만, 아니면 `sort, seller, type` 순서로 직렬화한다. `App.tsx`는
  `?` 앞 경로만으로 화면을 판정하므로 `#/?…`와 `#/space-fit?…`가 query 없는 경우와
  같다. 필터 변경은 `history.replaceState`만 쓰고 검색을 다시 하지 않는다.
- 필터·정렬: `facetOptions`는 후보에 실제로 있는 판매처(무인양품·다이소 순)와 trim한
  분류 label(한국어 localeCompare 안정 정렬)만 낸다. `filterCandidates`는 후보의 어느
  블록이든 선택 판매처/분류와 맞으면 통과시키고 빈 그룹은 전체다. 가격 합계는
  `results.ts`로 옮긴 `blockTotalKrw`(ceil(qty/packQty)*packPrice, 하나라도 모르면 null)를
  쓴다. 정렬은 기본 `compareCandidates`, 가격 오름차순(모르는 가격 뒤), 총 수량
  내림차순이며 동률은 기존 순서다. 입력 배열은 바꾸지 않는다.
- 혼합 조합: 첫 page가 `combinationsComplete=false`이면 응답마다
  `{type:'next', budget:1000}`을 최대 6번 자동 전송한다. 혼합 후보 20개, 완료,
  조합 2,000개 중 하나에서 멈추고 revision guard를 유지한다. 초점은 첫 page에서만
  이동한다. 자동 단계는 `busy`와 분리된 `autoStepping` 상태라 결과·찾기 단추·칩이 계속 쓸 수 있고
  `aria-busy`도 걸리지 않으며, 그동안 `조합 더 찾기`만 잠긴다.
- UI: 1024px 미만은 결과 요약 아래 가로 스크롤 칩 줄과 하단 시트
  (`role="dialog"`, `aria-modal`, `aria-labelledby`, `document.body`로 portal하고 `#root`를
  inert로 만드는 PrintPanel 방식, 초점 트랩·Esc·scrim·`닫기`, 닫은 뒤 연 단추로 초점 복귀), 1024px 이상은 왼쪽 sticky 필터 열과 최대 720px
  결과 열이다. 시트와 열은 같은 `FilterPanel`을 쓰고 CSS로 하나만 접근성 트리에
  남긴다. 칩·정렬은 `button aria-pressed`이며 `모두 보기`는 빈 그룹에서 pressed다(칩 줄에는 같은 이름이 두 번 나오지 않게 `모두 보기`를 두지 않고 시트·열에만 둔다).
  필터를 바꾸면 화면에 보이지 않는 `role=status`가 필터된 개수를 기존 요약 문구로 알린다.
  hash의 판매처·분류 목록은 디코딩 전 raw 값을 `,`로 나눠 쉼표가 든 label도 왕복한다.
  루트(`#/`)에서 바꾼 보기는 `#/space-fit?…`로 써서 전문가 모드 기기에서도 Space Fit이 열린다.
  필터를 바꾸면 보이는 개수는 20개로 돌아가고, 필터 결과 0개(원래 결과 있음)이면
  요약 문구와 `처음대로 돌리기`를 보인다. 요약 개수는 필터된 개수다.
- 결과 행 다듬기: 판매처 링크를 48px 전체 폭 `space-link-row`로 바꿔 왼쪽에 제품명
  (한 줄 말줄임)을, 48rem 이상에서는 같은 줄 오른쪽에, 그보다 좁으면 항상 다음 줄에
  `판매처에서 보기 (새 탭)`을 두고 반복 이름은 번호를
  붙여 접근 가능한 이름을 유지한다. `놓는 모양 보기`는 안쪽 wrapper를 8pt grid로
  묶고 배치 줄은 primary, 일반 확인 문단은 secondary 색으로 낮췄다. `space-count`만
  큰 강조 줄로 남는다.
- 문구: 새 UI 문자열은 승인된 `순서·가게 고르기`, `파는 곳`, `수납함 모양`,
  `모두 보기`, `보여주는 순서`, `빈틈없이 꽉 차는 순`, `가격 싼 순`,
  `수납함 많이 들어가는 순`, `이대로 보기`, `닫기`, `처음대로 돌리기`,
  `다시 골라보기`(보고서상 범위, 렌더에는 미사용), `고르신 내용에 맞는 수납함이 아직 없어요`
  와 기존 문구뿐이다. 새 `copy-todo`는 추가하지 않았고,
  `results.ts`의 기존 묶음 가격 문구 copy-todo 한 건이 그대로 남아 있다.
- 파일: `features/space-fit/view.ts`(신규), `SpaceFit.tsx`, `space-fit.css`,
  `results.ts`(`blockTotalKrw` 추출), `app/App.tsx`, `tests/unit/spaceFitView.test.ts`(신규),
  `tests/browser/space-fit.spec.ts`, `design/COMPONENTS.md`, `design/SCREENS.md`,
  `design/DECISIONS.md`, 이 문서.
- 검증(측정함, HEAD 기준): `npm run typecheck`·`npm run lint` 통과, `npm test` **521 passed / 60 files**,
  `contracts:check` 124 valid, `check-design-tokens --self-test` 80 tokens · 90/90, `test:build` 통과,
  `space-fit.spec.ts` Chromium **18 passed**(space-fit+easy-mode 묶음 실행은 리뷰 수정 전 24 passed).
  전체 Chromium 결과는 PR 본문에 적는다. 색상 쌍은 기존 `selected-label`·`accent-link`·
  `inverse-on-accent`·`control-on-panel`을 재사용해 `design/token-contrast-cases.json`을 바꾸지 않았다.
- 시각 검증(측정함): live R2 번들(read-only)을 production build로 390/320/1440 × light/dark,
  입력·결과·배지·펼침·조합·시트(또는 필터 열) 42개 상태에서 axe 위반 0, 가로 넘침 없음, 48px 미만
  대상 없음, 잘림 없음, page error 없음. 60×30×35에서 223개가 나오고 기본 정렬 상위 20개 중 8개가
  두 제품 조합이다(PR-B는 첫 화면 0개). 증거: `docs/evidence/space-fit-pr-c/`.
- 리뷰(DeepSeek flash, read-only; GLM 429): 시트 모달 격리, `.space-link` 규칙 삭제, 쉼표 label
  hash 왕복, 자동 단계 시험 공백, 필터 개수 미공지, 자동 단계의 전역 busy, 전문가 모드에서의 `#/?…`
  를 반영했다. 남김: fixture에 분류 label·두 번째 실측 판매처가 없어 분류 칩·판매처 필터의 브라우저
  시험은 단위 시험으로만 덮는다(fixture 재생성은 후속).

### 2026-11-10 PR-D — SpaceFit 여유 틈·이유별 빈 상태·긴 목록 (UI 전용)

- 범위: `apps/web/src/features/space-fit/`(신규 `clearance.ts`·`windowing.ts`),
  같은 기능의 단위·브라우저 시험, `design/COMPONENTS.md`·`design/SCREENS.md`·
  `design/DECISIONS.md`, 이 문서만 바꿨다. Rust crates·계약 생성 코드·R2·배포·
  catalog 데이터·main은 건드리지 않았다.
- 여유 틈: `clearance.ts`가 승인된 0·5·10·20mm(`ClearanceMm`)와 기본 5mm,
  `parseClearance`(목록 밖·깨진 값은 기본), `formatClearanceCm`(0/0.5/1/2, 뒤
  붙는 0 없음), `clearanceLabel`을 제공한다. localStorage 키는
  `zari.space-fit.clearance.v1`이고 mm 정수로 저장한다. 읽기·쓰기 실패는 현재
  화면 선택을 막지 않는다. `ClearanceField` fieldset(legend `여유 틈`, 설명
  `수납함이 빡빡하지 않게 남길 틈이에요`, `aria-describedby`, `useId`)을 입력 form의
  접힌 native `<details>`와 `FilterPanel`(모바일 시트·데스크톱 열)에 같은 모양으로
  둔다. 각 칩은 `button aria-pressed`이며 그룹마다 정확히 하나만 pressed다.
- 검색: `SpaceFitInput.clearanceMm`에 `[c,c,c]`를 보낸다(기존 `[5,5,5]` 고정 제거).
  `submit`을 `runSearch({moveFocus})`로 정리했다. 결과가 보이는 상태에서 여유 틈을
  바꾸면 `moveFocus:false`로 현재 입력을 자동 재검색하고, 결과 화면을 유지해 누른
  칩이 초점을 잃지 않는다. 재검색 중에는 이전 행을 그대로 두고 첫 page가 오면 바꿔 끼워
  요약이 빈 문구로 잠깐 바뀌지 않는다. 입력 form 안의 fieldset legend는 summary와 겹치지 않게
  시각적으로만 숨긴다. page에는 그 검색의 여유 틈(`pageClearance`)을 함께
  두어 안내가 `축마다 {0|0.5|1|2}cm를 남겨요.`로 바뀐다. `처음대로 돌리기`는
  정렬·판매처·모양과 여유 틈을 0.5cm로 되돌리고, 여유 틈이 실제로 달라졌을 때만
  재검색한다.
- 빈 상태: `view.ts`의 순수 `emptyReason`이 `noData`·`filters`·`stopped`·`noFit`
  중 하나 또는 null을 고른다. `noData`(자료 실패, 첫 page 전)와 `stopped`(첫 page
  전 사용자 중지)는 `div.space-empty[data-reason]` `role="status"`와 `맞는 수납함
  찾기` 재시도를 두고, 같은 내용의 `role="alert"`는 없앴다. `filters`는 요약 아래
  `처음대로 돌리기`와 모바일 전용 `다시 골라보기`(시트 열기), `noFit`은 요약만
  둔다. `noData`·`stopped` 블록은 키 큰 form 아래에 있으므로 나타나면 초점(`tabIndex=-1`)을
  받고 화면 가운데로 스크롤된다. page가 보인 뒤 중지는 결과를 유지하고 status 문장만 추가한다. `찾기 멈추기`
  단추는 첫 계산과 자동 조합 단계 모두에서 보인다.
- 긴 목록: 200번째 이후 행에 `space-row-deferred`(`content-visibility: auto;
  contain-intrinsic-size: auto 28rem;`)를 붙인다. 렌더 행이 1,000개를 넘으면
  `windowing.ts`의 순수 `windowRange(scrollTop, viewportHeight, listTop, rowHeight,
  count, overscan)`와 `useWindowedRows(count, estimate)`가 보이는 구간 ±20만
  렌더하고, 앞뒤 `li[aria-hidden]` 스페이서를 평균 행 높이(ResizeObserver, 실패 시
  480px)로 채운다. 창 모드에서만 행에 `aria-setsize`/`aria-posinset`을 두고
  `data-candidate-id`는 유지한다. 1,000개 이하에서는 기존과 같다.
- 문구: 새 한국어 UI 문자열은 `여유 틈`, `수납함이 빡빡하지 않게 남길 틈이에요`
  뿐이고 나머지는 기존 승인 문구(`처음대로 돌리기`, `다시 골라보기`, `닫기`,
  `맞는 수납함 찾기`, `고르신 내용에 맞는 수납함이 아직 없어요`, 자료 실패·중지
  문구, `축마다 …cm를 남겨요.`)와 숫자+`cm`뿐이다. `copy-todo`는 두 건이다:
  `SpaceFit.tsx`의 noFit 안내 `이 크기에 맞는 수납함이 없어요 — 크기를 조금 넓혀
  보거나 여유 틈을 줄여 보세요`(렌더하지 않음)와 `results.ts`의 기존 묶음 가격 문구.
- 파일: `features/space-fit/clearance.ts`(신규), `windowing.ts`(신규),
  `SpaceFit.tsx`, `view.ts`(`emptyReason`), `space-fit.css`,
  `tests/unit/spaceFitView.test.ts`, `tests/browser/space-fit.spec.ts`,
  `design/COMPONENTS.md`, `design/SCREENS.md`, `design/DECISIONS.md`, 이 문서.
- 검증(측정함, HEAD 기준): typecheck·lint 통과, `npm test` **529 passed / 60 files**, contracts 124 valid,
  `check-design-tokens --self-test` 통과(80 tokens · 90/90), `test:build` 통과, `test:parity` 2 passed.
  Chromium 브라우저는 묶음별로 실행했다: `space-fit.spec.ts` **29 passed**(여유 틈·noData·stopped·
  axe 320/390/1440 × light/dark·시트 포함), 나머지 46개 spec 세 묶음 **56 + 52 + 49 passed**,
  합계 **186 passed / 0 failed**. 새 색상 쌍은 없어 `design/token-contrast-cases.json`은 그대로다.
- 시각 검증(측정함): live R2 번들(read-only), production build로 390/320/1440 × light/dark에서
  입력·결과·배지·펼침·조합·시트/열·form 여유 틈·`filters` 빈 상태(무인양품 + 부직포정리함)·`noData`
  (R2 요청 abort) 66개 상태: axe 위반 0, 가로 넘침 없음, 48px 미만 대상 없음, 잘림 없음, page error 없음.
  증거: `docs/evidence/space-fit-pr-d/`.
- 남김: 실제 판매처·실기기·approved baseline 수용, 비작성자 exact-HEAD review. fixture에 두 번째
  실측 판매처가 없어 브라우저의 `filters` 0개 상태는 live 시각 검증과 단위 시험으로 덮는다. 1,000행
  창 모드는 단위 시험(`windowRange`)만 있고 브라우저 시험은 없다(50번 `더 보기`가 필요).
- 리뷰(DeepSeek flash, read-only; GLM 응답 없음) 반영: 검색 중 여유 틈을 바꾸면 그 검색을 새 값으로 다시
  시작, 중지된 여유 틈 재검색의 이전 결과는 stale로 표시, 보기 변경 시 `stopped` 해제, 중지 뒤
  `조합 더 찾기` 잠금, 창 모드 첫 프레임을 `useLayoutEffect`로 측정, 창 모드에서는
  `content-visibility` 미적용(평균 행 높이 왜곡 방지), 빈 `noFit` 표식 제거(요약이 noFit 상태).
  재실행(측정함): typecheck·lint 통과, `npm test` 529/529, space-fit+easy-mode Chromium 38 passed.
  다른 46개 spec은 이 수정 전 HEAD에서 157 passed였고 수정은 space-fit 파일만 바꿨다.
  남김: 1,000행 창 모드·결정적 `stopped` 빈 블록 브라우저 시험(지연 워커 fixture 필요).

### 2026-11-11 PR-E — SpaceFit 글자·간격 (애플 실측 기반)

- 측정(측정함): `docs/evidence/space-fit-pr-e/apple-type.md`. 한국어 애플 페이지는 자간 0, 본문 행간 ≈1.59, display 1.10–1.19.
- 변경: `tokens.css`에 `--zari-font-text`/`--zari-font-display`와 `--zari-type-*`(display·result·title·body 크기/행간/자간, label 행간)를 더했다. `space-fit.css` 끝의 PR-E 층이 SpaceFit 화면 전체(입력·결과·시트·필터 열)에 적용한다. Rust·계약·문구·R2·배포는 바꾸지 않았다.
- 시각 검증(측정함): live R2 번들 read-only, production build, 390/1440/320 × light/dark × 입력·결과·조합·시트 22개 상태에서 axe 위반 0, 가로 넘침·잘림 없음, 48px 미만 대상 없음. 줄 수: h1 390/320에서 2줄·1440 1줄, 행 제목 1줄, 수량 390/1440 1줄·320 2줄. 전후 비교: `docs/evidence/space-fit-pr-e/before-after-*.jpg`.

- 검증(측정함): typecheck·lint 통과, `npm test` 529/529, `check-design-tokens --self-test` 96 base tokens · 90/90(새 색상 쌍 없음), `test:build` 통과, space-fit+easy-mode Chromium 38 passed.
- 검토(DeepSeek flash, 읽기 전용; GLM 무응답·Codex 사용 한도): (1) 한글 display·수량의 음수 자간이 apple.com/kr 실측(자간 0)과 어긋남 → 0em으로 고치고 쓰이지 않던 `--zari-type-tracking-label` 삭제 (2) 필터 시트가 body로 포털되어 PR-E 글자 기준을 못 받음(범례 16px) → `.space-sheet`에 본문 글자 기준을 직접 걸어 18px (3) 시트 제목이 문서와 다른 24px/1.2 → `--zari-type-title` 20px/1.4. 고친 뒤 22개 상태를 다시 찍어 모두 axe 0·넘침/잘림 0·48px 미만 0, 측정값 h1 32px/40px/자간 normal(1440 40px/50px), 수량 32px/37.76px(1440 40px/47.2px).

## 2026-11-11 PR-F (가격·결과 줄 위계·손그림 칸)
- 측정(측정함): 실번들 38개 중 판매처 가격 38, 묶음 수량 필드 0, 사진 주소 0. Rust `block_price`는 수량 미확인 시 판매처 가격을 이미 유지(시험 `unit_price_needs_a_known_exact_pack_quantity`) → 계약 변경 없음.
- 변경: `priceLine`에 `listing` 종류 추가(판매처 가격, 한 개 값 없음), 글 가격 설명, 0개일 때 조언, 미확인 목록 200개 안내(개수>200일 때만), 단일 상품 제목에서 중복 `{n}개` 제거, 남는 공간 nowrap 단위, Argon 위계 수치(18px 계약 유지), 손그림 칸(`sketches.ts`, 비어 있음).
- 시험: `tests/fixtures/space-fit/catalog-priced.json`(가격 글 있는 개발용 번들, 정본 sha256) 추가. 단위 시험에 승인 문구 고정·한 개 값 미생성·손그림 경로 거절.
- 화면 확인(측정함, 실 R2 번들, 운영 빌드): 390/1440/320 × light/dark × 입력·결과·시트 16상태 모두 axe 0, 가로 넘침·잘림 0, 48px 미만 0, 줄 끝 `·` 0(이전 390에서 20). 수치: 상품명 18px/24.3px/600, 수량 32px/37.76px(1440 40px/47.2px), 남는 공간 18px/26.1px/400, 가격 18px/24.3px/600.
- 검토(DeepSeek flash, 읽기 전용; GLM 장애·Codex 한도): 5건 중 반영 2건 — (1) 기준이 섞인 조합에서 글 가격 설명을 해당 가격 줄 바로 아래에 두고, 모두 글 가격이면 한 번만 둔다 (2) 문구의 200과 `UNMEASURED_PREVIEW_CAP`(Rust `MAX_UNMEASURED`=200)이 함께 움직이는지 단위 시험으로 고정. 미반영: `pricedCatalog` 미선언 지적은 검토용 diff에서 해당 줄을 뺀 탓의 오판(선언 있음, 시험 통과), 기존 미확인 가격 시험은 가격 없는 원래 픽스처라 유효, 빈 상태 이중 안내는 PR-F 이전부터 있던 구조라 범위 밖(후속 과제). 이후 `npm test` 535/535, 토큰 98 base · 90/90, `test:build`, space-fit+easy-mode Chromium 39 passed.

## 2026-11-11 SpaceFit 단순화 (PR #140 초기 작업)

- 2026-11-11 09:58 KST에 `#137`·`#138` 대신 단일 PR로 진행하기로 결정했다. 이 단계에서 남았던 손그림 2장과 참고치 안내는 아래 후속 작업에서 반영했다.
- 화면: 모든 배치 결과를 각각 단순 카드로 보여 준다(상품별 1장으로 묶지 않음). 수납함은 6장, 조합은 3장씩 `더 보기`. 결과 위 `REFERENCE_NOTICE`는 빈 문자열 자리만 두고 값이 있을 때만 그린다. `여유 틈`·정렬·판매처는 결과 맨 아래 기본 닫힌 `더 고르기` 뒤에 둔다. `치수 확인 중`, `조합 더 찾기`, 하단 `물건 크기 비교`·`전문가 모드`는 이 화면에서 빼였다.
- 접근성: 두 `더 보기`의 접근 이름은 `수납함 더 보기`/`조합 더 보기`로 구분하고, 누르면 새로 열린 첫 카드로 초점을 옮긴다. 필터·정렬로 개수가 바뀌면 숨긴 `role="status"`가 알린다. 쉬운 모드 계약(본문 18px, 수량 32px, 단추 48px, keep-all, light/dark, WCAG AA)을 유지한다.
- 손그림: 승인된 30장을 `apps/web/public/sketches/`에 두고 `sketches.ts`가 34개 상품 id에 연결한다(같은 상품 옵션은 그림을 공유). 크림 배경은 투명으로 처리해 카드 위에 회색 상자가 보이지 않게 했다. 없는 2개 상품은 회색 자리 표시.
- 파일: `SimpleResults.tsx`, `SpaceFit.tsx`, `results.ts`(`REFERENCE_NOTICE`), `sketches.ts`, `space-fit.css`, `apps/web/public/sketches/`, 단위·브라우저 시험, `design/DECISIONS.md` `D-space-fit-simple`, `design/SCREENS.md`, `design/COMPONENTS.md`, `DESIGN.md`, 이 문서. Rust 계약·R2·배포는 바꾸지 않았다.
- 검증(측정함, 이 작업 기준): typecheck·lint 통과, `npm test` **539 passed / 61 files**, `check-design-tokens --self-test` 100 base tokens · 90/90, `test:build` 통과. Chromium `space-fit.spec.ts` **26 passed**. 전체 Chromium 브라우저(`@parity|@capture|@bench` 제외)는 수정 전 182 passed / 1 failed(쉬운 모드가 공간맞춤 하단 링크로 돌아가던 시험)였고, 해당 시험을 `#/easy`로 고친 뒤 그 시험은 통과했다.
- 시각·접근성(측정함, 실 R2 번들, 운영 빌드, 입력 60×40×40cm, 기본 여유 틈): 320/390/1440 × light/dark 결과와 입력·열린 `더 고르기`에서 axe 위반 0, 가로 넘침 0, 48px 미만 대상 0, 18px 미만 본문 0. 요약은 `이 자리에 맞는 수납함 327개를 찾았어요`. 스크린샷: `/workspace/shots/zari-spacefit-ui/simple-pr/`.

## 2026-11-11 SpaceFit 단순화 — 손그림 32장·참고치 문구 (PR #140 병합)

- 손그림 32장 완료. `muji-1006187`은 1006186·1006188과 공유. `muji-59138`(아카시아 L용 상판)은 원본 사진과 같은 나무 살창 상판이라 맞다고 보고 넣었다(측정함, 원본과 그림 대조).
- `REFERENCE_NOTICE`에 Argon 승인 문구를 그대로 넣었다: `사기 전에 판매 페이지에서 실제 크기와 가격을 꼭 확인해 주세요.`
- 가지를 `origin/main` `f873c2e`(#139 카탈로그 수집기, 공간맞춤 파일과 겹치지 않음) 위로 rebase했다.
- 검증(측정함): typecheck·lint 통과, `npm test` **550 passed / 62 files**(rebase로 catalog-server 시험이 더해짐), Chromium `space-fit.spec.ts` **26 passed**. 실 R2 번들·운영 빌드, 60×40×40cm, 기본 여유 틈: 320/390/1440 × light/dark와 입력·열린 `더 고르기`에서 axe 위반 0, 가로 넘침 0. 요약 `이 자리에 맞는 수납함 337개를 찾았어요`. 스크린샷: `/workspace/shots/zari-spacefit-ui/simple-pr/`.

## 2026-12-21 PR #142 카탈로그 크롤러 근거 검증과 게시 통제

- R-01·02·03·07은 숫자 범위와 명시 단위, 전체 옵션명, 외경 근거와 AI 축별 값을 확인하고 복수 후보를 보류한다. R-08은 구매 UI 문구와 그 문구로 자동 생성한 기존 수량만 제외하고 수동 확인값을 유지한다.
- R-04·17·22는 공개 번들 메타데이터와 Rust 검증, 게시 직전 기준 재확인, 게시 후 ID·해시 대조를 적용했다. 결과가 불명확하면 `verification_pending`과 `publish-pending.json`으로 다음 실행을 막는다. 정상 dry run은 0으로 종료한다.
- R-05·15·16은 실행별 0700 임시 경로, STOP·비정상 종료 전파, OCR 완료 상태와 재처리 목록을 적용했다. R-18은 기존 루트 타입 검사와 린트가 서버·봇을 모두 포함하도록 하고 회귀 시험을 추가했다.
- 로컬에서 `npm run typecheck`, `npm run lint`, 서버 시험 87개와 봇 정적 시험 16개, 셸·Python 구문 검사가 통과했다. 모의 HTTP와 로컬 Rust WASM으로 기존 번들을 검증했다. `npm test`는 620개 통과, 7개 실패했다. 오프라인 Cargo 캐시에 `schemars`가 없어 네이티브 번들 도구 빌드가 막혔다. 기존 HEAD에서도 bundle-flow 6개와 deepseek 1개가 동일하게 실패했다.
- 다음 검증은 네이티브 도구 또는 잠긴 의존성이 준비된 환경에서 전체 시험을 다시 실행하는 것이다. 실사이트 수집, 외부 AI·R2 호출, 운영 계정·배포 변경은 하지 않았다.

## 2026-12-21 PR #143 SpaceFit 결과와 오프라인 빌드 검토 반영

- FIX-01, R-06, R-11, R-12. 배치 후보별 예상 수량과 치수 근거를 구분했다. 동일 상품과 혼합 조합의 자동 탐색 예산을 분리하고 미완료 상태와 추가 탐색을 제공한다. 재계산이 실패하면 이전 여유 틈을 유지해 표시한다. 자료 기준 시각, 캐시 사용과 저장 실패를 알리고 검색과 수동 갱신에서 최신 자료를 다시 확인한다.
- R-09, R-10. Rust 응답의 판매처와 가격에 맞는 판매 제안을 하나로 특정할 수 있을 때만 허용된 링크를 표시한다. 정수 단가가 없어도 묶음 총액을 표시와 정렬에 쓴다.
- R-13, R-14, R-21. 활성 빌드의 HTML과 자산을 함께 사용하고 준비와 전환 시 크기와 SHA-256을 검증한다. 운영 빌드와 캐시에서 소스맵을 제외했다.
- R-19, R-23. 실제 WASM 응답을 보류해 중단과 늦은 응답 무시를 시험한다. 미사용 가상 스크롤과 화면에서 조작할 수 없는 종류 필터를 제거했다.
- 확인한 범위는 타입 검사, 린트, 토큰 대비 90/90, 관련 단위 시험 83/83, 기존 WASM을 사용한 Chromium SpaceFit·portable 36건(네이티브 대조 제외), 마지막 수정 후 핵심 6건 재확인이다. 같은 WASM으로 Vite 운영 빌드와 릴리스 매니페스트 검사를 통과했다. 자산 43개의 크기·해시 일치와 소스맵 부재, 모의 저장소에서 이전 자료 사용과 새로고침을 확인했다. 화면 승인과 배포는 하지 않았다.
- 남은 검증은 오프라인 Cargo 캐시에 없는 `schemars` 등 잠금 의존성이 준비된 환경에서 `npm run build`, 전체 `npm test`, 네이티브 Rust와 브라우저 WASM 대조를 다시 실행하는 것이다.
- 최종 `npm test`는 557건 통과, 크롤러의 Rust 도구 의존 시험 7건 실패(`bundle-flow` 6건, `deepseek` 1건)였다. 웹 단위 시험은 모두 통과했다. `npm run build`와 네이티브 대조는 Cargo 의존성 해석 단계에서 중단됐다.

## 2026-12-22 PR #143 SpaceFit 이전 결과 안내

- 치수 변경, 상품 자료 갱신·파일 교체, 여유 틈 재계산을 구분했다. 결과와 선택한 여유 틈이 다를 때만 이전 값을 표시하며, 재계산 중에는 다시 찾으라는 안내를 숨긴다.
- 타입 검사, 린트, 토큰 대비 90/90, 전체 단위 시험 564/564, 테스트·운영 빌드 통과. Vite의 큰 청크 경고가 남았다.
- Playwright 기본 Chromium 1243이 없어 설치된 1248로 SpaceFit 29/29 통과(네이티브 Rust와 브라우저 WASM 대조 포함). 운영 빌드에서 모의 상품 저장소로 새로고침 대기·중지·재검색 성공 시 안내를 확인했다.
- 이번 검증은 Chromium에 한정했다. 화면 승인과 배포는 하지 않았다.

## 2026-12-23 — FIX-13·14 수집기 치수 변경 감지와 실행 상태

- 상품명·페이지 본문 해시와 추출 규칙 버전으로 상세 재수집 대상을 정한다. 기존 상품도 OCR 후보를 비교하고, 치수가 다르면 공개 값을 유지하며 상품별 최신 충돌을 `dimension-review.json`과 상태의 `dimensionReview` 목록에 남긴다. 본문·상품명이 그대로인 원격 이미지 단독 교체는 감지하지 않는다.
- 실행마다 ID를 부여하고 단계·종료 코드와 상태를 원자적으로 기록한다. 다른 실행의 수집 결과는 발행에 사용하지 않으며 시간 초과 시 미확인 발행 차단을 유지한다.
- 오프라인 npm 캐시 부족으로 `npm ci --offline` 실패 후 로컬 대체 도구와 Rust 소스·잠금 파일이 동일한 작업 트리의 WASM 산출물로 확인했다. 수집기 서버 테스트 95개, 수집기 한정 타입 검사, `npm run lint`, `bash -n`, `git diff --check` 통과. 전체 `npm run typecheck`와 `npm test`는 웹 의존성 누락과 Rust 번들 도구 빌드 불가(Cargo 캐시의 autocfg 1.5.1 누락) 등으로 실패했다. 전체 테스트 파일 67개 중 18개 실패, 실행된 시험 486개 통과·7개 실패.
- 실제 수집·외부 호출·발행은 하지 않았다. 다음 작업은 잠금 파일에 맞는 의존성이 있는 환경에서 전체 검사 재실행과 충돌 후보 수동 검토다.

## 2026-12-23 SpaceFit 상품·배치 구분과 검색 취소 (로컬 초안)

- FIX-06·07. 필터 적용 후 상품 종류, 단일 상품 배치, 여러 상품 조합을 구분했다. 같은 variantId의 수량을 합산하고 블록마다 격자와 방향을 표시한다. 기존 손그림과 단계별 더 보기를 유지했다.
- FIX-08. 상품별 합산 수량에 묶음 가격을 적용해 표시와 정렬에 사용한다. 총 구매액을 계산할 수 없으면 별도로 안내하고 가격순에서 각 목록 뒤에 둔다.
- FIX-11. 취소 신호를 R2 요청과 번들 검증 Worker까지 전달하고 취소 후 캐시 대체를 막았다. 마지막 페이지 수신과 취소 시 Worker 종료를 회귀 시험에 포함했다.
- 오프라인 npm 설치가 캐시 누락으로 실패해 임시 로컬 도구와 기존 WASM으로 검증했다. 린트와 토큰 대비 90/90, 관련 단위 시험 56건 통과. Chromium에서 SpaceFit만 별도 빌드해 결과 초점, 상품 2종·단일 5개·조합 4개, 총액, Worker 종료와 320·390·1440px 밝은/어두운 모드 가로 넘침 없음을 확인했다.
- 전체 npm 시험은 493건 통과, fake-indexeddb·three 누락으로 14개 파일을 실행하지 못했다. 타입 검사는 모듈 누락과 AJV 타입 불일치, 운영 빌드는 Cargo 캐시의 bumpalo 3.20.3 누락으로 실패했다. 잠금 의존성이 준비되면 타입 검사, 전체 시험, 빌드와 브라우저·네이티브 대조를 다시 실행해야 한다. 화면 승인과 배포는 하지 않았다.

## 2026-12-23 PR #145 SpaceFit 가격 비교 안내 분리

- 총 구매액 비교 안내에 `.sf-price-note`를 적용하고 기존 보조색과 행간을 유지했다. `.sf-size`는 치수·배치에만 사용한다. 브라우저 시험에서 비교 불가 안내 문구와 총액 계산 시 안내가 없음을 확인한다.
- WASM 생성 전 실패한 타입 검사와 단위 시험은 빌드 후 통과했다(68개 파일, 646건). 변경 파일 ESLint, 토큰 자체 시험 13건·대비 90건, Chromium SpaceFit 30건(네이티브 Rust 대조 포함) 모두 통과했다.
- Playwright 기본 Chromium 1243이 없어 로컬 1248로 검증했다. 수동 화면 검토는 하지 않았다. 다음 확인은 PR CI의 지정 브라우저 실행이다.
