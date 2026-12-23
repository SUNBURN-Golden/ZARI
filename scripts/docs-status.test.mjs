import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

function sections(path) {
  const doc = readFileSync(new URL('../' + path, import.meta.url), 'utf8');
  const [current, history] = doc.split(/^## 시점별 기록$/m);
  assert.ok(history?.trim(), path);
  return { current, history };
}

test('README distinguishes Space Fit and its remote catalog from past rollout observations', () => {
  const { current } = sections('README.md');
  assert.match(current, /#\/space-fit/);
  assert.match(current, /VITE_ZARI_CATALOG_R2_BASE/);
  assert.doesNotMatch(current, /배포된 서비스는 없습니다|실제 수집은 차단 상태|HTTP 403/);
});

test('merged Space Fit and crawler changes are recorded without pending PR instructions', () => {
  const { current, history } = sections('docs/IMPLEMENTATION_STATUS.md');
  for (const id of [139, 140, 141, 142, 143, 144]) assert.ok(current.includes('PR #' + id), String(id));
  const changes = history.split(/^## /m).filter(section => /^2026-11-11 SpaceFit 단순화|^2026-12-2[12] .*SpaceFit/.test(section)).join('\n');
  assert.match(changes, /PR #140/);
  assert.match(history, /^## .*FIX-13·14 수집기 치수 변경 감지와 실행 상태/m);
  assert.doesNotMatch(changes, /PR 아직 없음|PR 예정|push 후 PR 생성|PR을 열 때|로컬 초안/);
});

test('runbook separates the server and extension from dated access and publication evidence', () => {
  const { current, history } = sections('docs/CATALOG_COLLECTION.md');
  assert.match(current, /tools\/catalog-crawler-server\/README\.md/);
  assert.match(current, /PR #144/);
  assert.match(current, /dimension-review\.json/);
  assert.match(current, /runId/);
  assert.match(current, /catalog-crawler-bot\/cli\.ts/);
  assert.doesNotMatch(current, /remains blocked|저장소 URL에서 직접 읽는 길은 이 빌드에서 꺼져 있다/);
  assert.match(history, /2026-11-05.*403/);
  assert.match(history, /b-cece21958d57f694/);
});
