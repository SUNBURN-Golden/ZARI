import { describe, expect, it } from 'vitest';
import { acceptLlmDims, canonicalItems, dimsFromOcrText, dimsFromPageText, mergeItem, packFromText, publishGate } from '../lib.ts';
import { normalize } from '../config.ts';

describe('dimension text rules', () => {
  it('reads the official name triple as W x D x H', () => {
    expect(dimsFromPageText('직사각 바구니 2호 8 X 32 X 12 cm', '')?.dims).toMatchObject({ width: '8', depth: '32', height: '12', unit: 'cm', confidence: 'low' });
  });
  it('reads an option line only when it names this product, never reviews', () => {
    const text = '직사각바구니4호(약24x32x12 cm)\n좋아요 10x10x10cm 샀어요!';
    expect(dimsFromPageText('직사각바구니 4호', text)?.how).toBe('option');
    expect(dimsFromPageText('다른 상품', text)).toBeNull();
  });
  it('requires one full product name including option, capacity and model', () => {
    const sibling = '수납바구니 1호 10x20x30cm';
    const target = '수납바구니 2호';
    expect(dimsFromPageText(target, sibling)).toBeNull();
    expect(dimsFromPageText(target, '수납바구니 10x20x30cm')).toBeNull();
    expect(dimsFromPageText('수납바구니 2L', '수납바구니 12L 10x20x30cm')).toBeNull();
    expect(dimsFromPageText('수납바구니 AB-12', '수납바구니 AB-123 10x20x30cm')).toBeNull();
    expect(dimsFromPageText('수납바구니 AB-12', '수납바구니 AB-12 10x20x30cm')?.dims.width).toBe('10');
    const exact = '수납바구니 2호 12x21x35cm';
    expect(dimsFromPageText(target, sibling + '\n' + exact)?.dims.width).toBe('12');
    expect(dimsFromPageText(target, exact + '\n수납바구니 2호 13x22x36cm')).toBeNull();
    expect(dimsFromPageText(target, exact + ' / 13x22x36cm')).toBeNull();
    expect(dimsFromPageText(target, exact + '\n' + exact + ' / 13x22x36cm')).toBeNull();
    expect(dimsFromPageText('수납바구니 2호', '수납바구니 10x20x30cm 2호')).toBeNull();
    expect(dimsFromPageText(exact + ' / 13x22x36cm', '')).toBeNull();
    expect(dimsFromOcrText(sibling, target).dims).toBeNull();
  });
  it('checks separate inner, packaging and option headings without mistaking tile metadata for options', () => {
    const name = '수납바구니 2호';
    const answer = { evidence: '10x20x30cm', width: '10', depth: '20', height: '30', unit: 'cm' };
    for (const heading of ['수납바구니 1호', '3L', '모델 A-25', '내경', '포장', '내 경\n--- tile 1 y=1000', '1호\n제품 크기']) {
      const text = heading + '\n크기 ' + answer.evidence;
      expect(dimsFromOcrText(text, name).dims).toBeNull();
      expect(acceptLlmDims(text, answer, name)).toBeNull();
    }
    expect(dimsFromOcrText(name + '\n' + answer.evidence, name).dims?.width).toBe('10');
    expect(dimsFromOcrText('=== img 0\n--- tile 3 y=3000\n' + answer.evidence, name).dims?.width).toBe('10');
  });
  it('rejects malformed or conflicting measurements in a product name', () => {
    for (const name of ['함 10x20x30cm x 40cm', '함 내 경 10x20x30cm', '함 10x20x30cm 가로 15cm 깊이 25cm 높이 35cm']) {
      expect(dimsFromPageText(name, '')).toBeNull();
    }
  });
  it('preserves four-digit millimetres and normalizes explicit OCR units', () => {
    expect(dimsFromOcrText('외경 1200x300x400mm').dims).toMatchObject({ width: '1200', unit: 'mm' });
    expect(dimsFromOcrText('제품 크기 22,5×30×10㎝').dims).toMatchObject({ width: '22.5', unit: 'cm' });
    expect(dimsFromOcrText('크기 200 x 300 x 400 m m').dims?.unit).toBe('mm');
  });
  it.each(['20x30x40', '12000x300x400mm', '10x20x30000cm', '1,200x300x400mm', '1 200x300x400mm', 'I200x300x400mm', '20x30x40cmm', '10x20x30x40cm'])('refuses missing units and malformed numbers in %s', (triple) => {
    expect(dimsFromOcrText('크기 ' + triple)).toMatchObject({ dims: null, ambiguous: true });
    expect(dimsFromPageText('정리함 ' + triple, '')).toBeNull();
  });
  it('prefers a labelled outer size and skips inner sizes in OCR text', () => {
    const r = dimsFromOcrText('서랍 크기 20 x 30 x 8 cm\n제품 크기 : 22 x 31 x 10 cm');
    expect(r.dims).toMatchObject({ width: '22', depth: '31', height: '10' });
    expect(r.dims?.rawText.startsWith('[image-OCR]')).toBe(true);
  });
  it.each([' / ', '\n'])('never retains or accepts the first of several sizes separated by %j', (separator) => {
    const text = '크기 10x20x30cm' + separator + '20x30x40cm';
    expect(dimsFromOcrText(text)).toEqual({ dims: null, ambiguous: true, snippet: '' });
    expect(acceptLlmDims(text, { evidence: '10x20x30cm', width: '10', depth: '20', height: '30', unit: 'cm' })).toBeNull();
    expect(acceptLlmDims(text, null)).toBeNull();
    expect(acceptLlmDims(text, { abstain: true })).toBeNull();
  });
  it('keeps an LLM answer only with verbatim evidence holding every number', () => {
    const text = '규격 약 45 x 24 x 0.4cm';
    expect(acceptLlmDims(text, { evidence: '45 x 24 x 0.4cm', width: '45', depth: '24', height: '0.4', unit: 'cm' })).toMatchObject({ height: '0.4' });
    expect(acceptLlmDims(text, { evidence: '45 x 24 x 0.4cm', width: '45', depth: '24', height: '5', unit: 'cm' })).toBeNull();
    expect(acceptLlmDims(text, { evidence: '46 x 24', width: '46', depth: '24', height: '1', unit: 'cm' })).toBeNull();
    expect(acceptLlmDims(text, { abstain: true })).toBeNull();
  });
  it('checks the complete source line, unit, axis order and multiplicity', () => {
    const answer = { evidence: '10x20x30cm', width: '10', depth: '20', height: '30', unit: 'cm' };
    for (const prefix of ['내경 ', '포장 크기 ', '안쪽\n', '서랍 크기 ']) {
      const text = prefix + answer.evidence;
      expect(acceptLlmDims(text, answer)).toBeNull();
      expect(acceptLlmDims(text, { ...answer, evidence: text })).toBeNull();
    }
    expect(acceptLlmDims('외경 10x20x30cm', { ...answer, unit: 'mm' })).toBeNull();
    expect(acceptLlmDims(answer.evidence, { ...answer, depth: '10', height: '10' })).toBeNull();
    expect(acceptLlmDims(answer.evidence, { ...answer, depth: '30', height: '20' })).toBeNull();
    expect(acceptLlmDims('110x20x30cm', answer)).toBeNull();
    expect(acceptLlmDims('수납함 1호 10x20x30cm', answer, '수납함 2호')).toBeNull();
    const repeated = { ...answer, width: '20', evidence: '20x20x30cm' };
    expect(acceptLlmDims(repeated.evidence, repeated)?.width).toBe('20');
  });
  it('allows model confirmation of a single size with explicit axis units', () => {
    const evidence = '가로 10cm 깊이 20cm 높이 30cm';
    const answer = { evidence, width: '10', depth: '20', height: '30', unit: 'cm' };
    expect(dimsFromOcrText(evidence)).toEqual({ dims: null, ambiguous: true, snippet: evidence });
    expect(acceptLlmDims(evidence, answer)).toMatchObject({ width: '10', depth: '20', height: '30' });
    const mixed = evidence.replace('20cm', '20mm');
    expect(acceptLlmDims(mixed, { ...answer, evidence: mixed })).toBeNull();
    expect(dimsFromOcrText('가로 10 깊이 20 높이 30\n20x30x40cm').dims).toBeNull();
    expect(acceptLlmDims(evidence + '\n20x30x40cm', answer)).toBeNull();
  });
});

describe('pack quantity evidence', () => {
  it('accepts explicit pack counts from the name or product composition', () => {
    expect(packFromText('논슬립 스틸 고리 옷걸이 5P 블루', [], '')).toMatchObject({ value: 5, basis: 'confirmed' });
    expect(packFromText('테이블 캐리어', [], '구성 : 1P')).toMatchObject({ value: 1 });
    expect(packFromText('브릭스 멀티 바스켓 1호', ['상품구성 바구니 1개'], '')).toMatchObject({ value: 1 });
    expect(packFromText('클리어 정리함 2개입', ['1개씩 구매'], '')).toMatchObject({ value: 2 });
    expect(packFromText('클리어 정리함 3P', [], '')).toMatchObject({ value: 3 });
  });
  it('leaves the pack count unknown for purchase controls and mixed options', () => {
    expect(packFromText('클리어 정리함 1호', ['1개씩 구매'], '')).toBeNull();
    expect(packFromText('정리함 세트', [], '구성 : 1개씩 구매')).toBeNull();
    expect(packFromText('정리함 A3P', [], '')).toBeNull();
    expect(packFromText('정리함', [], '구성: A3P')).toBeNull();
    expect(packFromText('정리함 2개입 / 3P', [], '')).toBeNull();
    expect(packFromText('정리함', ['구성: 1개', '구성: 2개'], '')).toBeNull();
    expect(packFromText('정리함', [], '구성: 바구니 1개 + 뚜껑 1개')).toBeNull();
    expect(packFromText('투명 수납함 대', [], '')).toBeNull();
    expect(packFromText('3단 서랍장', [], '')).toBeNull();
  });
});

describe('carry-over and gates', () => {
  const crawled = { id: 'crawl:daiso:1', name: 'x', priceText: '1000 KRW', dimensions: { width: null } };
  const prevDims = { rawText: '[image-OCR] 22 x 31 x 80', width: '22', depth: '31', height: '80', unit: 'cm' as const, confidence: 'low' as const };
  it('keeps published dimensions and a confirmed pack value', () => {
    const out = mergeItem(crawled, { id: 'crawl:daiso:1', dimensions: prevDims, packQuantity: { value: 2, basis: 'confirmed', evidence: 'e' }, categoryHint: 'bin' },
      { dims: { ...prevDims, width: '99' }, pack: { value: 1, basis: 'confirmed', evidence: 'n' }, categoryHint: 'other' });
    expect(out).toMatchObject({ dimensions: { width: '22' }, packQuantity: { value: 2 }, categoryHint: 'bin', status: 'unconfirmed' });
  });
  it('does not carry forward a purchase-control count or let it override fresh evidence', () => {
    const prev = { id: crawled.id, dimensions: prevDims, packQuantity: { value: 1, basis: 'confirmed' as const, evidence: '페이지 "1개씩 구매" 기본가' } };
    const fresh = { dims: null, pack: null, categoryHint: 'bin' };
    expect(mergeItem(crawled, prev, fresh)?.packQuantity).toBeUndefined();
    expect(mergeItem(crawled, prev, { ...fresh, pack: packFromText('정리함 2개입', [], '') })?.packQuantity).toMatchObject({ value: 2 });
  });
  it('fills a missing or reference pack value from fresh evidence; drops items without size', () => {
    const out = mergeItem(crawled, { id: 'crawl:daiso:1', dimensions: prevDims, packQuantity: { value: 1, basis: 'reference', evidence: 'r' } }, { dims: null, pack: { value: 3, basis: 'confirmed', evidence: 'n' }, categoryHint: 'bin' });
    expect(out?.packQuantity).toMatchObject({ value: 3 });
    expect(mergeItem(crawled, undefined, { dims: null, pack: null, categoryHint: 'bin' })).toBeNull();
  });
  it('compares bundles ignoring order and fetch time', () => {
    expect(canonicalItems([{ id: 'b', fetchedAt: '1' }, { id: 'a', x: 1 }])).toBe(canonicalItems([{ x: 1, id: 'a' }, { id: 'b', fetchedAt: '2' }]));
  });
  it('refuses to publish on block, error spike, validator codes or >20% drop', () => {
    const base = { liveCount: 38, newCount: 38, reviewCodes: [], quarantined: false, rejected: 0, blocked: [], pages: 10, errors: 0, maxDropRatio: 0.2 };
    expect(publishGate(base).ok).toBe(true);
    expect(publishGate({ ...base, blocked: ['www.daisomall.co.kr'] }).ok).toBe(false);
    expect(publishGate({ ...base, errors: 4 }).ok).toBe(false);
    expect(publishGate({ ...base, reviewCodes: ['x'] }).ok).toBe(false);
    expect(publishGate({ ...base, newCount: 30 }).ok).toBe(false);
    expect(publishGate({ ...base, newCount: 31 }).ok).toBe(true);
  });
  it('never lets the config go below the 30 s delay or past the caps', () => {
    const c = normalize({ minIntervalMs: 1000, pagesPerRun: 999, categories: ['https://evil.example/ds/'] });
    expect(c.minIntervalMs).toBe(30000);
    expect(c.pagesPerRun).toBe(100);
    expect(c.categories[0]).toContain('daisomall.co.kr/ds/');
  });
});
