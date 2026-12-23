import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import type { SpaceFitInput, SpaceFitPage } from '../../contracts/generated/dto';
import { validateSpaceFitPage } from '../../contracts/generated/validators.mjs';
import { readBundleFile, workerReviewer } from '../catalog/bundle';
import { LOCAL_IMPORT_ALLOWED, loadCatalog, localCatalog, type LoadedCatalog } from './catalog';
import { mergeCandidates, REFERENCE_NOTICE, SPACE_FIT_COPY } from './results';
import { SimpleResults } from './SimpleResults';
import {
  DEFAULT_VIEW,
  emptyReason,
  facetOptions,
  filterCandidates,
  combinationBatch,
  parseViewState,
  resultSummary,
  serializeViewState,
  sortCandidates,
  type FacetOptions,
  type SortKey,
  type ViewState,
} from './view';
import {
  CLEARANCE_OPTIONS_MM,
  CLEARANCE_STORAGE_KEY,
  DEFAULT_CLEARANCE_MM,
  clearanceLabel,
  parseClearance,
  type ClearanceMm,
} from './clearance';
import '../easy/easy.css';
import './space-fit.css';
type ResultPage = SpaceFitPage & { catalog: LoadedCatalog; clearance: ClearanceMm };
const catalogDate = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeStyle: 'short' });
const DRAFT_KEY = 'zari.space-fit.v1';
const LABELS = ['가로', '깊이', '높이'];
const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'leftover', label: '빈틈없이 꽉 차는 순' },
  { key: 'price', label: '총 구매액이 적은 순' },
  { key: 'count', label: '수납함 많이 들어가는 순' },
];
function initialSpace(): [string, string, string] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null');
    if (Array.isArray(parsed) && parsed.length === 3 && parsed.every((v) => typeof v === 'string' && v.length <= 64)) return parsed as [string, string, string];
  } catch { /* A broken draft never changes the old easy-mode draft. */ }
  return ['', '', ''];
}
function initialClearance(): ClearanceMm {
  try { return parseClearance(localStorage.getItem(CLEARANCE_STORAGE_KEY)); } catch { return DEFAULT_CLEARANCE_MM; }
}
function persistClearance(value: ClearanceMm) {
  // Storage failures keep the current screen usable, like the dimension draft.
  try { localStorage.setItem(CLEARANCE_STORAGE_KEY, String(value)); } catch { /* ignored */ }
}
export function SpaceFit() {
  const [space, setSpace] = useState(initialSpace);
  const [error, setError] = useState('');
  const [invalidAxis, setInvalidAxis] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [staleReason, setStaleReason] = useState<'dimensions' | 'catalog' | 'clearance' | null>(null);
  const stale = staleReason !== null;
  const [imported, setImported] = useState<LoadedCatalog | null>(null);
  const [page, setPage] = useState<ResultPage | null>(null);
  const [clearance, setClearance] = useState<ClearanceMm>(initialClearance);
  const [loadFailed, setLoadFailed] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [localLabel, setLocalLabel] = useState('');
  const [view, setView] = useState<ViewState>(() => parseViewState(location.hash));
  const [autoStepping, setAutoStepping] = useState(false);
  // Announces the filtered count after a 더 고르기 change (appends stay silent).
  const [filterStatus, setFilterStatus] = useState('');
  const worker = useRef<Worker | null>(null);
  const controller = useRef<AbortController | null>(null);
  const revision = useRef(0);
  const summary = useRef<HTMLHeadingElement | null>(null);
  // Only the first page of a search moves focus; page appends must not steal it.
  const moveFocus = useRef(false);
  const fields = useRef<(HTMLInputElement | null)[]>([]);
  const allResults = useMemo(() => page ? mergeCandidates(page.singles, page.combinations) : [], [page]);
  const facets = useMemo(() => facetOptions(allResults), [allResults]);
  // Filtering and sorting only reorder the worker's candidates; fit stays in Rust.
  const shown = useMemo(() => sortCandidates(filterCandidates(allResults, view), view.sort), [allResults, view]);
  const emptyBlock = useRef<HTMLDivElement | null>(null);
  const reason = emptyReason({ hasPage: page !== null, loadFailed, stopped, total: allResults.length, shown: shown.length });
  const applyView = (next: ViewState) => {
    setView(next);
    // The root path canonicalizes to #/space-fit so a shared view link opens
    // Space Fit even when this device last used expert mode.
    const current = location.hash.split('?')[0] ?? '';
    const path = current && current !== '#/' ? current : '#/space-fit';
    // replaceState keeps filter changes out of history and fires no hashchange.
    history.replaceState(null, '', serializeViewState(path, next));
    const filtered = filterCandidates(allResults, next);
    setFilterStatus(filtered.length ? resultSummary(filtered) :
      allResults.length === 0 ? SPACE_FIT_COPY.noFit : SPACE_FIT_COPY.filteredEmpty);
  };
  const dispose = () => {
    revision.current += 1;
    controller.current?.abort();
    controller.current = null;
    worker.current?.terminate();
    worker.current = null;
  };
  const stop = () => { dispose(); setBusy(false); setAutoStepping(false); };
  useEffect(() => dispose, []);
  useEffect(() => {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(space)); setStorageError(false); }
    catch { setStorageError(true); }
  }, [space]);
  useEffect(() => {
    if (!page || !moveFocus.current) return;
    moveFocus.current = false;
    const node = summary.current;
    if (!node) return;
    node.focus();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    node.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }, [page]);
  // noData/stopped sit below the tall form; bring them into view like the summary.
  useEffect(() => {
    if (reason !== 'noData' && reason !== 'stopped') return;
    const node = emptyBlock.current;
    if (!node) return;
    node.focus({ preventScroll: true });
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    node.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  }, [reason]);
  const edit = (index: number, value: string) => {
    stop(); setStaleReason('dimensions'); setError(''); setInvalidAxis(null); setStopped(false);
    setSpace((old) => old.map((s,i) => i === index ? value : s) as [string,string,string]);
  };
  /**
   * The single search path. `moveFocus` is true for a new search and false for
   * a clearance re-run, which keeps the results screen (and the pressed chip)
   * mounted so focus never leaves it.
   */
  const runSearch = async ({ moveFocus: focusSummary, clearanceMm = clearance, refresh = false }: {
    moveFocus: boolean; clearanceMm?: ClearanceMm; refresh?: boolean;
  }) => {
    stop();
    const current = revision.current;
    controller.current = new AbortController();
    const { signal } = controller.current;
    const keepPage = !focusSummary && page !== null;
    setBusy(true); setError(''); setInvalidAxis(null); setLoadFailed(false); setStopped(false);
    // A clearance re-run keeps the old rows until its first page replaces them,
    // so the summary never flashes the empty text while it recomputes.
    if (keepPage) setStaleReason(refresh ? 'catalog' : 'clearance');
    else setPage(null);
    setFilterStatus('');
    moveFocus.current = focusSummary;
    let catalog: LoadedCatalog;
    try {
      // Explicit searches and refreshes check the repository again. A clearance
      // change can reuse this page's data unless the last check failed.
      const reuse = keepPage && !refresh && !page.catalog.cached;
      catalog = imported ?? (reuse ? page.catalog : await loadCatalog(workerReviewer(signal), signal));
    } catch {
      // The catalog itself is unavailable: this is a distinct empty state from
      // a search that ran and found nothing, so no role=alert is emitted.
      if (revision.current === current) {
        stop();
        if (keepPage) setError('상품 자료를 새로 받지 못했어요. 연결을 확인한 뒤 다시 찾아 주세요.');
        else setLoadFailed(true);
      }
      return;
    }
    if (revision.current !== current) return;
    try {
      const next = new Worker(new URL('../../worker/spaceFitWorker.ts', import.meta.url), { type: 'module' });
      worker.current = next;
      let firstPage = true;
      let moreInBatch = combinationBatch();
      next.onerror = next.onmessageerror = () => { if (current === revision.current) { stop(); setError('계산하지 못했어요. 다시 찾아 주세요.'); } };
      next.onmessage = (message: MessageEvent<{ ok: boolean; json?: string; code?: string }>) => {
        if (revision.current !== current) return;
        if (!message.data.ok || !message.data.json) {
          stop();
          const axisMatch = /^space_axis_([012])$/.exec(message.data.code ?? '');
          if (axisMatch) {
            const axis = Number(axisMatch[1]); setInvalidAxis(axis); fields.current[axis]?.focus();
            setError(`${LABELS[axis]}를 0.1~1000cm, 소수 한 자리까지 적어 주세요.`);
          } else setError('계산하지 못했어요. 다시 찾아 주세요.');
          return;
        }
        try {
          const result: unknown = JSON.parse(message.data.json);
          if (!validateSpaceFitPage(result) || result.inputRevision !== String(current) || result.catalogDigest !== catalog.snapshot.catalogDigest) throw new Error('stale_result');
          const accepted = { ...result, catalog, clearance: clearanceMm };
          if (firstPage) {
            firstPage = false;
            setPage(accepted);
            setStaleReason(null);
            setBusy(false);
          } else {
            setPage((old) => old?.inputRevision === accepted.inputRevision ? {
              ...accepted,
              singles: [...old.singles, ...accepted.singles],
              combinations: [...old.combinations, ...accepted.combinations],
            } : old);
          }
          if (result.combinationsComplete) {
            stop();
          } else if (moreInBatch(result.combinations)) {
            setAutoStepping(true);
            next.postMessage({ type: 'next', budget: 1000 });
          } else {
            moreInBatch = combinationBatch();
            setAutoStepping(false);
          }
        } catch { stop(); setError('결과를 읽지 못했어요. 다시 찾아 주세요.'); }
      };
      const input: SpaceFitInput = { schemaVersion: 1, inputRevision: String(current), space, catalog: catalog.snapshot, clearanceMm: [clearanceMm, clearanceMm, clearanceMm], listings: catalog.listings };
      next.postMessage({ type: 'start', json: JSON.stringify(input) });
    } catch {
      if (revision.current === current) { stop(); setError('계산하지 못했어요. 다시 찾아 주세요.'); }
    }
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    void runSearch({ moveFocus: true });
  };
  const chooseClearance = (value: ClearanceMm) => {
    if (value === clearance) return;
    setClearance(value);
    persistClearance(value);
    // Only a visible result page has a search to repeat; before the first
    // search the choice is just an input for the next submit.
    // An in-flight search restarts too, so the shown page always matches the chip.
    if (page || busy) void runSearch({ moveFocus: page === null, clearanceMm: value });
  };
  const resetAll = () => {
    applyView(DEFAULT_VIEW);
    if (clearance === DEFAULT_CLEARANCE_MM) return;
    setClearance(DEFAULT_CLEARANCE_MM);
    persistClearance(DEFAULT_CLEARANCE_MM);
    // A reset that changes clearance repeats the search with the new value.
    if (page) void runSearch({ moveFocus: false, clearanceMm: DEFAULT_CLEARANCE_MM });
  };
  const continueSearch = () => {
    if (!worker.current || busy || autoStepping || stale) return;
    setAutoStepping(true);
    worker.current.postMessage({ type: 'next', budget: 1000 });
  };
  const stopByUser = () => {
    stop();
    setStopped(true);
  };
  const importLocal = async (file: File) => {
    stop();
    const current = revision.current;
    controller.current = new AbortController();
    const { signal } = controller.current;
    setError(''); setStaleReason('catalog'); setStopped(false); setLoadFailed(false);
    try {
      const read = await readBundleFile(file);
      if (!('text' in read)) throw new Error('file_large');
      const catalog = await localCatalog(read.text, workerReviewer(signal));
      if (current !== revision.current) return;
      setImported(catalog); setLocalLabel(file.name);
    } catch { if (current === revision.current) setError('상품 파일을 읽지 못했어요. 올바른 치수 번들 파일을 골라 주세요.'); }
  };
  const summaryText = reason === 'noFit' ? SPACE_FIT_COPY.noFit : SPACE_FIT_COPY.filteredEmpty;
  return <div className="easy-shell space-fit-shell">
    <header className="easy-header"><span className="easy-brand">ZARI</span></header>
    <main className="easy-main space-fit-main">
      <h1>빈 공간에 맞는 수납함을 찾아요</h1>
      <p id="space-help">안쪽을 재 주세요. 깊이는 앞에서 뒤까지예요. cm로 적어 주세요.</p>
      <form className="space-fit-form" onSubmit={(event) => void submit(event)} aria-describedby="space-help">
        <div className="easy-dimensions">{LABELS.map((label, i) => <div key={label}>
          <label htmlFor={`space-${i}`}>{label}<span className="easy-input-unit"><input id={`space-${i}`} ref={(node) => { fields.current[i] = node; }} value={space[i]} onChange={(e) => edit(i,e.target.value)} inputMode="decimal" enterKeyHint="search" maxLength={64} placeholder={['60','40','40'][i]} aria-invalid={invalidAxis === i || undefined} aria-describedby={invalidAxis === i ? 'space-error' : 'space-help'} /><span aria-hidden="true">cm</span></span></label>
        </div>)}</div>
        <div className="space-find-bar">
          <button className="space-find" type="submit" disabled={busy}>맞는 수납함 찾기</button>
        </div>
      </form>
      {storageError && <p role="status">입력은 이 화면에 있어요. 이 기기에 임시 저장하지 못했어요.</p>}
      {error && <p id="space-error" role="alert" className="easy-error">{error}</p>}
      {reason === 'noData' && <div className="space-empty" data-reason="noData" role="status" tabIndex={-1} ref={emptyBlock}>
        <p>상품 자료를 아직 받지 못했어요. 연결을 확인한 뒤 다시 찾아 주세요.</p>
        <button type="button" className="space-empty-action" onClick={() => void runSearch({ moveFocus: true })}>맞는 수납함 찾기</button>
      </div>}
      {reason === 'stopped' && <div className="space-empty" data-reason="stopped" role="status" tabIndex={-1} ref={emptyBlock}>
        <p>찾기를 멈췄어요. 입력은 그대로 있어요.</p>
        <button type="button" className="space-empty-action" onClick={() => void runSearch({ moveFocus: true })}>맞는 수납함 찾기</button>
      </div>}
      <p role="status" aria-live="polite">{busy ? '들어갈 수 있는지 맞춰 보고 있어요.' : stopped && page ? '찾기를 멈췄어요. 입력은 그대로 있어요.' : ''}</p>
      {(busy || autoStepping) && <button type="button" onClick={stopByUser}>찾기 멈추기</button>}
      {page && <section className="sf-results" aria-labelledby="space-summary" aria-busy={busy} data-stale={stale}>
        {stale && <p role="status">
          {staleReason === 'dimensions' ? '크기를 바꿨어요.' : staleReason === 'catalog' ? '이전 상품 자료로 찾은 결과예요.' : '이전 결과예요.'}
          {page.clearance !== clearance && ` 여유 틈은 ${clearanceLabel(page.clearance)}였어요.`}
          {!busy && ' 다시 찾아 주세요.'}
        </p>}
        <p className="space-visually-hidden" role="status" aria-live="polite" aria-atomic="true">{filterStatus}</p>
        <h2 id="space-summary" ref={summary} className="sf-summary" tabIndex={-1} aria-live="polite" aria-atomic="true">
          {shown.length === 0 ? summaryText : <span aria-live="off">{resultSummary(shown)}</span>}
        </h2>
        <p className="sf-notice">{REFERENCE_NOTICE}</p>
        {view.sort === 'price' && shown.length > 0 && <p className="sf-notice">각 목록에서 총 구매액을 알 수 없는 배치는 뒤에 보여 드려요.</p>}
        <div className="sf-catalog">
          <span>상품 자료 기준 <time dateTime={page.catalog.createdAt}>{catalogDate.format(new Date(page.catalog.createdAt))}</time></span>
          {!imported && <button type="button" className="space-more" disabled={busy} onClick={() => void runSearch({ moveFocus: false, refresh: true })}>상품 자료 새로고침</button>}
        </div>
        {page.catalog.cached && <p role="status">새 자료를 받지 못해 이 기기에 저장한 이전 상품 자료를 쓰고 있어요.</p>}
        {page.catalog.cacheFailed && <p role="status">새 상품 자료를 이 기기에 저장하지 못했어요.</p>}
        {!page.combinationsComplete && <div className="sf-search-progress">
          <p role="status">{autoStepping ? '조합을 더 찾고 있어요.' : '조합을 모두 찾지 못했어요. 지금까지 찾은 배치만 보여 드려요.'}</p>
          {!stale && !stopped && !error && <button type="button" className="space-more" disabled={autoStepping || busy} onClick={continueSearch}>조합 더 찾기</button>}
        </div>}
        {!busy && reason === 'filters' && <div className="space-empty" data-reason="filters">
          <div className="space-empty-actions">
            <button type="button" className="space-reset-inline" onClick={resetAll}>처음대로 돌리기</button>
          </div>
        </div>}
        <SimpleResults key={`${page.inputRevision}-${view.sort}-${view.sellers.join(',')}`} candidates={shown} offers={page.catalog.snapshot.offers} />
        <p className="sf-footnote">설치할 수 있는지, 문이 잘 열리는지, 넣고 빼기 편한지, 무게를 견딜 수 있는지는 따로 확인해 주세요.</p>
        <MoreFilters view={view} facets={facets} clearance={clearance} onClearanceChange={chooseClearance} onChange={applyView} onReset={resetAll} />
      </section>}
      {LOCAL_IMPORT_ALLOWED && <details className="easy-details"><summary>개발용 상품 파일</summary><label>치수 번들 JSON<input type="file" accept="application/json,.json" onChange={(e) => { const file = e.target.files?.[0]; if (file) void importLocal(file); }} /></label>{localLabel && <p role="status">개발용 파일: {localLabel}. 실상품 확인 완료를 뜻하지 않아요.</p>}</details>}
    </main>
  </div>;
}
/**
 * The clearance chips. The same fieldset appears in 더 고르기; useId keeps
 * each description link unique if more than one instance is ever mounted.
 */
function ClearanceField({ value, onChange, hideLegend = false }: { value: ClearanceMm; onChange: (value: ClearanceMm) => void; hideLegend?: boolean }) {
  const descriptionId = useId();
  return <fieldset className="space-filter-group space-clearance" aria-describedby={descriptionId}>
    <legend className={hideLegend ? 'space-visually-hidden' : undefined}>여유 틈</legend>
    <p id={descriptionId} className="space-clearance-description">수납함이 빡빡하지 않게 남길 틈이에요</p>
    <div className="space-filter-options">
      {CLEARANCE_OPTIONS_MM.map((option) => <button key={option} type="button" className="space-filter-option" aria-pressed={value === option} onClick={() => onChange(option)}>{clearanceLabel(option)}</button>)}
    </div>
  </fieldset>;
}

/** 여유 틈, 정렬, 판매처. Closed by default; at the bottom of the results. */
function MoreFilters({ view, facets, clearance, onClearanceChange, onChange, onReset }: {
  view: ViewState;
  facets: FacetOptions;
  clearance: ClearanceMm;
  onClearanceChange: (value: ClearanceMm) => void;
  onChange: (next: ViewState) => void;
  onReset: () => void;
}) {
  const toggleSeller = (value: string) => {
    const values = view.sellers;
    onChange({ ...view, sellers: values.includes(value) ? values.filter((item) => item !== value) : [...values, value] });
  };
  return <details className="sf-more-options">
    <summary>더 고르기</summary>
    <div className="sf-more-options-panel">
      <ClearanceField value={clearance} onChange={onClearanceChange} />
      <fieldset className="space-filter-group">
        <legend>보여주는 순서</legend>
        <div className="space-filter-options">
          {SORT_OPTIONS.map((option) => <button key={option.key} type="button" className="space-filter-option" aria-pressed={view.sort === option.key} onClick={() => onChange({ ...view, sort: option.key })}>{option.label}</button>)}
        </div>
      </fieldset>
      <fieldset className="space-filter-group">
        <legend>파는 곳</legend>
        <div className="space-filter-options">
          <button type="button" className="space-filter-option" aria-pressed={view.sellers.length === 0} onClick={() => onChange({ ...view, sellers: [] })}>모두 보기</button>
          {facets.sellers.map((seller) => <button key={seller.value} type="button" className="space-filter-option" aria-pressed={view.sellers.includes(seller.value)} onClick={() => toggleSeller(seller.value)}>{seller.label}</button>)}
        </div>
      </fieldset>
      <button type="button" className="space-filter-reset" onClick={onReset}>처음대로 돌리기</button>
    </div>
  </details>;
}
