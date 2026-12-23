// Pure helpers for the unattended Daiso pipeline (server side). No I/O here so
// every rule is unit-tested: dimension text rules, OCR text rules, pack
// quantity evidence, carry-over of previously published values, safety gates.

export interface Dims { rawText: string; width: string; depth: string; height: string; unit: 'cm' | 'mm'; confidence: 'low' }
export interface Pack { value: number; basis: 'confirmed' | 'reference'; evidence: string }

const NUM = '(\\d+(?:[.,]\\d+)?)';
const SEP = '\\s*[xX×*✕]\\s*';
const UNIT = '(c\\s?m|m\\s?m|㎝|㎜)(?![a-z0-9])';
// Match the entire number before validating its range. Count even unitless
// candidates so a second size cannot silently disappear from an option list.
const TRIPLE = new RegExp(`(?<![a-z0-9.,+−-])${NUM}${SEP}${NUM}${SEP}${NUM}(?:\\s*${UNIT})?`, 'gi');
const AXIS = `\\s*[:：]?\\s*${NUM}(?:\\s*${UNIT})?`;
const LABELLED = new RegExp(`(?:가로|폭)${AXIS}[\\s,/]*(?:세로|깊이)${AXIS}[\\s,/]*높이${AXIS}`, 'gi');
const OUTER = /(?:(?:외부|제품|상품|본체|전체)?(?:크기|사이즈|치수|규격)|외경)$/;
const INNER = /(서랍\s*크기|내부|내경|내측|안쪽|포장|패키지|배송|박스\s*크기|칸\s*크기)/;
const TILE_MARKER = /^--- tile \d+ y=\d+$/;
const IMAGE_MARKER = /^=== img \d+$/;
const REVIEW = /요|다\.|ㅎ|ㅠ|!|별점|리뷰|구매|샀/;
const compact = (s: string) => s.replace(/[\s()[\]（）:：]/g, '');
const unitOf = (unit: string) => compact(unit.normalize('NFKC')).toLowerCase();

function readSize(match: RegExpMatchArray, ocr: boolean): Dims | null {
  const [raw, w, d, h, u] = match;
  if (!w || !d || !h || !u) return null;
  if (![w, d, h].every((v) => /^\d{1,4}(?:[.,]\d{1,2})?$/.test(v) && Number(v.replace(',', '.')) > 0)) return null;
  const unit = unitOf(u);
  if (unit !== 'mm' && unit !== 'cm') return null;
  return {
    rawText: `${ocr ? '[image-OCR] ' : ''}${raw}`.slice(0, 120),
    width: w.replace(',', '.'), depth: d.replace(',', '.'), height: h.replace(',', '.'), unit, confidence: 'low',
  };
}

/** Unlabelled triples in Daiso names/option labels are W x D x H (listing order). */
export function dimsFromPageText(name: string, pageText: string): { dims: Dims; how: string } | null {
  const named = [...name.matchAll(TRIPLE)];
  if (named[0]) {
    if (named.length > 1 || INNER.test(compact(name)) || name.search(LABELLED) >= 0 ||
        /\d\s+$/.test(name.slice(0, named[0].index)) ||
        /^\s*[xX×*✕]\s*\d/.test(name.slice(named[0].index! + named[0][0].length))) return null;
    const dims = readSize(named[0], false);
    return dims ? { dims, how: 'name' } : null;
  }
  const product = compact(name);
  if (!product) return null;
  let option: Dims | null = null;
  for (const line of pageText.split(/\n+/)) {
    if (line.length > 60 || REVIEW.test(line) || INNER.test(compact(line))) continue;
    const matches = [...line.matchAll(TRIPLE)];
    if (!matches[0]) continue;
    // Keep the entire identifier, including model, option number and capacity.
    const prefix = compact(line.slice(0, matches[0].index)).replace(/약$/, '');
    if (prefix !== product) continue;
    if (option || matches.length !== 1 || compact(line.slice(matches[0].index! + matches[0][0].length))) return null;
    option = readSize(matches[0], false);
    if (!option) return null;
  }
  return option ? { dims: option, how: 'option' } : null;
}

/** Require one source line, including its label, even if the model quotes only its numbers. */
function ocrEvidence(text: string, name: string) {
  let hit: { dims: Dims; line: string; raw: string; labelled: boolean } | null = null;
  const lines = text.split(/\n+/).map((s) => s.trim()).filter((s) => s && !TILE_MARKER.test(s));
  for (const [i, line] of lines.entries()) {
    if (INNER.test(compact(line))) continue;
    const triples = [...line.matchAll(TRIPLE)];
    const labelled = [...line.matchAll(LABELLED)];
    const match = triples[0] ?? labelled[0];
    if (!match) continue;
    if (hit || triples.length + labelled.length > 1) return null;
    const label = compact(line.replace(match[0], '')).replace(/약$/, '');
    const product = label.replace(OUTER, '');
    if (product && product !== compact(name)) return null;
    let heading = i - 1;
    while (heading >= 0) {
      const title = compact(lines[heading]!).replace(/약$/, '');
      if (!title || title.replace(OUTER, '')) break;
      heading--;
    }
    const previous = lines[heading] ?? '';
    // A separate heading may qualify the next line. OCR tile separators are
    // bookkeeping, whereas a model number or an option must match this item.
    if (INNER.test(compact(previous))) {
      if (!OUTER.test(label) || previous.search(TRIPLE) < 0) return null;
    } else if (!IMAGE_MARKER.test(previous) && /\d|옵션|모델|[대중소]형|^[A-Z]$/.test(previous) && compact(previous) !== compact(name)) {
      return null;
    }
    let dims: Dims | null;
    if (labelled.length) {
      const [raw, w, wu, d, du, h, hu] = match;
      if (!w || !d || !h || !wu || !du || !hu || unitOf(wu) !== unitOf(du) || unitOf(wu) !== unitOf(hu)) return null;
      dims = readSize([raw, w, d, h, hu], true);
    } else {
      dims = readSize(match, true);
    }
    if (!dims) return null;
    hit = { dims, line, raw: match[0], labelled: !!labelled.length };
  }
  return hit;
}

/** Only send an independently checkable, labelled-axis line for model confirmation. */
export function dimsFromOcrText(text: string, name = ''): { dims: Dims | null; ambiguous: boolean; snippet: string } {
  const hit = ocrEvidence(text, name);
  if (!hit || hit.labelled) return { dims: null, ambiguous: true, snippet: hit?.line.slice(0, 3000) ?? '' };
  return { dims: hit.dims, ambiguous: false, snippet: '' };
}

export function acceptLlmDims(text: string, p: Record<string, unknown> | null, name = ''): Dims | null {
  if (!p || p.abstain || typeof p.evidence !== 'string') return null;
  const hit = ocrEvidence(text, name);
  if (!hit || !hit.line.includes(p.evidence) || !p.evidence.includes(hit.raw) || hit.dims.unit !== p.unit) return null;
  for (const axis of ['width', 'depth', 'height'] as const) {
    const value = p[axis];
    if ((typeof value !== 'string' && typeof value !== 'number') || String(value) !== hit.dims[axis]) return null;
  }
  return hit.dims;
}

/** Only explicit pack counts in the name or product composition are evidence. */
export function packFromText(name: string, snips: string[], detail: string): Pack | null {
  const counts = [...name.matchAll(/(?<![a-z\d.,-])(\d{1,3})\s*(?:P|매|개입|입)(?![a-z\d가-힣])/gi)];
  if (counts.length > 1) return null;
  let pack: Pack | null = counts[0] ? { value: Number(counts[0][1]), basis: 'confirmed', evidence: `이름 "${counts[0][0]}"` } : null;
  for (const line of [...snips, ...detail.split(/\n+/)]) {
    const m = /^(?:구성|상품\s*구성|입수)\s*[:：]?\s*[가-힣 ]{0,12}(\d{1,3})\s*(?:P|개입|개|입|매)$/i.exec(line.trim());
    if (!m) continue;
    const value = Number(m[1]);
    if (pack && pack.value !== value) return null;
    pack ??= { value, basis: 'confirmed', evidence: `상세 "${m[0].slice(0, 40)}"` };
  }
  return pack?.value ? pack : null;
}

/** This exact evidence was generated by the old purchase-UI fallback. */
export function isLegacyPurchasePack(pack: unknown): boolean {
  return !!pack && typeof pack === 'object' && 'evidence' in pack && pack.evidence === '페이지 "1개씩 구매" 기본가';
}

export interface PrevItem { id: string; dimensions?: Dims | Record<string, unknown>; packQuantity?: Pack | null; categoryHint?: string; [k: string]: unknown }

const hasDims = (d: unknown): d is Dims => !!d && typeof d === 'object' && ['width', 'depth', 'height'].every((k) => typeof (d as Record<string, unknown>)[k] === 'string' && (d as Record<string, string>)[k] !== '');

/**
 * Merge a freshly crawled item with the previously published one. Previously
 * published dimensions win (they may carry manual visual corrections); for pack
 * quantity a confirmed published value wins, else fresh evidence, else the previous value.
 */
export function mergeItem(crawled: Record<string, unknown>, prev: PrevItem | undefined, fresh: { dims: Dims | null; pack: Pack | null; categoryHint: string }, onConflict?: (published: Dims, candidate: Dims) => void): Record<string, unknown> | null {
  const published = prev?.dimensions;
  const d = hasDims(published) ? published : fresh.dims;
  if (hasDims(published) && fresh.dims) {
    const candidate = fresh.dims;
    // Compare in hundredths of a millimetre (the parser accepts two decimals).
    const size = (v: Dims, axis: 'width' | 'depth' | 'height') =>
      Math.round(Number(v[axis]) * 100) * (v.unit === 'cm' ? 10 : 1);
    if ((['width', 'depth', 'height'] as const).some((axis) => size(published, axis) !== size(candidate, axis))) {
      onConflict?.(published, candidate);
    }
  }
  if (!hasDims(d)) return null;
  const out: Record<string, unknown> = { ...crawled, dimensions: d, status: 'unconfirmed', categoryHint: prev?.categoryHint ?? fresh.categoryHint };
  // A previously published confirmed pack value stays (it may carry a manual check);
  // fresh page evidence fills gaps and upgrades reference-only values.
  const prevPack = isLegacyPurchasePack(prev?.packQuantity) ? null : prev?.packQuantity ?? null;
  const pack = prevPack?.basis === 'confirmed' ? prevPack : (fresh.pack ?? prevPack);
  if (pack) out.packQuantity = pack; else delete out.packQuantity;
  return out;
}

/** Canonical item list for "did anything change" comparison (order and key order free). */
export function canonicalItems(items: Record<string, unknown>[]): string {
  const sortKeys = (v: unknown): unknown => Array.isArray(v) ? v.map(sortKeys) : v && typeof v === 'object'
    ? Object.fromEntries(Object.keys(v as object).sort().map((k) => [k, sortKeys((v as Record<string, unknown>)[k])])) : v;
  return JSON.stringify([...items].map((i) => { const rest = { ...i }; delete rest.fetchedAt; return sortKeys(rest); }).sort((a, b) => String((a as PrevItem).id).localeCompare(String((b as PrevItem).id))));
}

export interface Gate { ok: boolean; reasons: string[] }

/** Publish gates: validator clean, no item loss beyond maxDropRatio, crawl not blocked or error-heavy. */
export function publishGate(input: { liveCount: number; newCount: number; reviewCodes: string[]; quarantined: boolean; rejected: number; blocked: string[]; pages: number; errors: number; maxDropRatio: number }): Gate {
  const reasons: string[] = [];
  if (input.blocked.length) reasons.push(`blocked:${[...new Set(input.blocked)].join(',')}`);
  if (input.errors >= 3 && input.errors > input.pages * 0.2) reasons.push(`error_spike:${input.errors}/${input.pages}`);
  if (input.quarantined || input.reviewCodes.length) reasons.push(`validator:${input.reviewCodes.join(',') || 'quarantined'}`);
  if (input.rejected > 0) reasons.push(`rejected_items:${input.rejected}`);
  if (input.newCount === 0) reasons.push('empty_bundle');
  if (input.liveCount > 0 && input.newCount < input.liveCount * (1 - input.maxDropRatio)) reasons.push(`item_drop:${input.liveCount}->${input.newCount}`);
  return { ok: reasons.length === 0, reasons };
}
