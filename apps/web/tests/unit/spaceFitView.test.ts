import { describe, expect, it } from 'vitest';
import type { SpaceFitBlock, SpaceFitCandidate, SpaceFitPrice } from '../../src/contracts/generated/dto';
import {
  DEFAULT_VIEW,
  candidateTotalPrice,
  emptyReason,
  facetOptions,
  filterCandidates,
  isMixed,
  combinationBatch,
  parseViewState,
  resultSummary,
  serializeViewState,
  sortCandidates,
} from '../../src/features/space-fit/view';
import {
  CLEARANCE_OPTIONS_MM,
  DEFAULT_CLEARANCE_MM,
  clearanceLabel,
  formatClearanceCm,
  parseClearance,
} from '../../src/features/space-fit/clearance';

function makeBlock(overrides: Partial<SpaceFitBlock> = {}): SpaceFitBlock {
  return {
    variantId: 'crawl:muji:1:o00000001',
    name: '합성 수납함 o00000001',
    orientation: 'upright0',
    unitMm: [200, 150, 100],
    grid: [1, 1, 1],
    originMm: [0, 0, 0],
    quantity: '1',
    urls: ['https://mujikorea.co.kr/products/1'],
    source: 'muji',
    sellerId: overrides.source === undefined ? 'seller-muji' : overrides.source && `seller-${overrides.source}`,
    category: { hint: 'bin', label: null },
    price: { state: 'unknown' },
    dimensions: { provenance: 'reference', basis: 'high', origin: 'pageText' },
    ...overrides,
  };
}

function makeCandidate(overrides: Partial<SpaceFitCandidate> = {}): SpaceFitCandidate {
  return {
    id: 'sf-0',
    blocks: [makeBlock()],
    remainingMm: [100, 100, 100],
    occupiedVolumeMm3: '1000',
    unconfirmed: true,
    dimensionProvenance: 'reference',
    checks: {
      outer: 'unknown',
      inner: 'not_applicable',
      installation: 'unknown',
      opening: 'unknown',
      access: 'unknown',
      supportLoad: 'unknown',
      orientation: 'unknown',
      quantity: 'pass',
      tolerance: 'unknown',
    },
    ...overrides,
  };
}

const knownPrice = (overrides: Partial<Extract<SpaceFitPrice, { state: 'known' }>> = {}): SpaceFitPrice => ({
  state: 'known',
  packPriceKrw: '10000',
  packQuantity: '2',
  unitPriceKrw: '5000',
  basis: 'confirmed',
  ...overrides,
});

describe('space-fit view state', () => {
  it('defaults without a query and serializes the default view as the path alone', () => {
    expect(parseViewState('#/space-fit')).toEqual(DEFAULT_VIEW);
    expect(parseViewState('#/')).toEqual(DEFAULT_VIEW);
    expect(serializeViewState('#/space-fit', DEFAULT_VIEW)).toBe('#/space-fit');
  });

  it('round-trips sort and sellers in canonical key order', () => {
    const view = { sellers: ['muji', 'daiso'], sort: 'price' as const };
    const hash = serializeViewState('#/', view);
    expect(hash).toBe('#/?sort=price&seller=muji,daiso');
    expect(parseViewState(hash)).toEqual(view);
  });

  it('omits defaults and ignores unknown or duplicate values', () => {
    expect(parseViewState('#/?sort=bogus&seller=muji,ikea,muji&type=수납함,,수납함')).toEqual({
      sellers: ['muji'],
      sort: 'leftover',
    });
    const view = { sellers: ['daiso'], sort: 'count' as const };
    const hash = serializeViewState('#/space-fit', view);
    expect(hash).toBe('#/space-fit?sort=count&seller=daiso');
    expect(parseViewState(hash)).toEqual(view);
  });
});

describe('space-fit filtering', () => {
  const muji = makeCandidate({
    id: 'muji',
    blocks: [makeBlock({ variantId: 'v-muji', source: 'muji', category: { hint: 'bin', label: '수납함' } })],
  });
  const daiso = makeCandidate({
    id: 'daiso',
    blocks: [makeBlock({ variantId: 'v-daiso', source: 'daiso', category: { hint: 'bin', label: '정리함' } })],
  });
  const both = makeCandidate({
    id: 'both',
    blocks: [
      makeBlock({ variantId: 'v-muji', source: 'muji', category: { hint: 'bin', label: '수납함' } }),
      makeBlock({ variantId: 'v-daiso', source: 'daiso', category: { hint: 'bin', label: '정리함' } }),
    ],
  });
  const unrelated = makeCandidate({
    id: 'unrelated',
    blocks: [makeBlock({ variantId: 'v-ikea', source: 'ikea', category: { hint: 'bin', label: null } })],
  });
  const all = [muji, daiso, both, unrelated];

  it('treats an empty group as unfiltered', () => {
    expect(filterCandidates(all, DEFAULT_VIEW)).toEqual(all);
  });

  it('matches either seller in a mix and ignores legacy type filters', () => {
    const view = parseViewState('#/space-fit?type=없는분류&seller=muji');
    expect(filterCandidates(all, view)).toEqual([muji, both]);
    expect(serializeViewState('#/space-fit', view)).toBe('#/space-fit?seller=muji');
    expect(filterCandidates(all, parseViewState('#/space-fit?type=없는분류'))).toEqual(all);
    expect(filterCandidates(all, { sellers: ['daiso'], sort: 'leftover' })).toEqual([daiso, both]);
  });
});

describe('space-fit ordering', () => {
  const priced = (id: string, priceKrw: string, quantity = '1', volume = '1000'): SpaceFitCandidate =>
    makeCandidate({
      id,
      occupiedVolumeMm3: volume,
      blocks: [makeBlock({
        variantId: `v-${id}`,
        quantity,
        price: knownPrice({ packQuantity: '1', packPriceKrw: priceKrw, unitPriceKrw: priceKrw }),
      })],
    });

  it('counts variants across all placements and only distinct-variant combos', () => {
    const a = makeBlock();
    const rotated = makeBlock({ orientation: 'upright90' });
    const b = makeBlock({ variantId: 'other', source: 'daiso' });
    const all = [[a], [rotated], [a, rotated], [a, b]].map((blocks) => makeCandidate({ blocks }));
    expect(resultSummary(all)).toBe('상품 2종 · 한 종류로 놓는 방법 3개 · 조합 1개');
    expect(resultSummary(filterCandidates(all, { sellers: ['daiso'], sort: 'price' })))
      .toBe('상품 2종 · 한 종류로 놓는 방법 0개 · 조합 1개');
  });

  it('pools packs before sorting and keeps listing-only prices out of total comparisons', () => {
    const a = makeBlock({ price: knownPrice() });
    const split = makeCandidate({ blocks: [a, { ...a, orientation: 'upright90' }] });
    const listing = makeCandidate({ blocks: [makeBlock({ price: knownPrice({ packQuantity: null, packPriceKrw: '1', unitPriceKrw: null }) })] });
    const other = priced('other', '15000');
    expect(candidateTotalPrice(split)).toBe(10000n);
    expect(candidateTotalPrice(listing)).toBeNull();
    expect(candidateTotalPrice(makeCandidate({ blocks: [a, makeBlock()] }))).toBeNull();
    expect(sortCandidates([listing, other, split], 'price')).toEqual([split, other, listing]);
  });

  it('keeps the default leftover order', () => {
    const big = makeCandidate({ id: 'big', occupiedVolumeMm3: '2000' });
    const small = makeCandidate({ id: 'small', occupiedVolumeMm3: '1000' });
    expect(sortCandidates([small, big], 'leftover').map((candidate) => candidate.id)).toEqual(['big', 'small']);
  });

  it('sorts by total price ascending with unknown prices last and old tie-breaks', () => {
    const cheap = priced('cheap', '5000');
    const pricey = priced('pricey', '20000');
    const unknown = makeCandidate({ id: 'unknown' });
    expect(sortCandidates([pricey, unknown, cheap], 'price').map((candidate) => candidate.id))
      .toEqual(['cheap', 'pricey', 'unknown']);

    const tieBig = priced('tie-big', '20000', '1', '3000');
    const tieSmall = priced('tie-small', '20000', '1', '1000');
    expect(sortCandidates([tieSmall, tieBig], 'price').map((candidate) => candidate.id))
      .toEqual(['tie-big', 'tie-small']);
  });

  it('sorts fractional unit prices by the whole-pack total', () => {
    const pack = makeCandidate({ blocks: [makeBlock({ quantity: '6',
      price: knownPrice({ packPriceKrw: '1000', packQuantity: '3', unitPriceKrw: null }) })] });
    const other = priced('other', '2001');
    expect(candidateTotalPrice(pack)).toBe(2000n);
    expect(sortCandidates([other, pack], 'price')).toEqual([pack, other]);
  });

  it('sorts by total quantity descending with the default tie-break', () => {
    const five = makeCandidate({ id: 'five', blocks: [makeBlock({ variantId: 'v-five', quantity: '5' })] });
    const three = makeCandidate({ id: 'three', blocks: [makeBlock({ variantId: 'v-three', quantity: '3' })] });
    const two = makeCandidate({ id: 'two', blocks: [makeBlock({ variantId: 'v-two', quantity: '2' })] });
    expect(sortCandidates([two, five, three], 'count').map((candidate) => candidate.id))
      .toEqual(['five', 'three', 'two']);

    const tieBig = makeCandidate({ id: 'tie-big', occupiedVolumeMm3: '2000', blocks: [makeBlock({ variantId: 'v-a', quantity: '2' })] });
    const tieSmall = makeCandidate({ id: 'tie-small', occupiedVolumeMm3: '1000', blocks: [makeBlock({ variantId: 'v-b', quantity: '2' })] });
    expect(sortCandidates([tieSmall, tieBig], 'count').map((candidate) => candidate.id))
      .toEqual(['tie-big', 'tie-small']);
  });

  it('never mutates the input array', () => {
    const input = [makeCandidate({ id: 'a' }), makeCandidate({ id: 'b', occupiedVolumeMm3: '2000' })];
    const before = input.map((candidate) => candidate.id);
    sortCandidates(input, 'leftover');
    expect(input.map((candidate) => candidate.id)).toEqual(before);
  });

  it('sums block prices with ceil packs and rejects any unknown block', () => {
    expect(candidateTotalPrice(makeCandidate({
      blocks: [makeBlock({ quantity: '3', price: knownPrice() })],
    }))).toBe(20000n);
    expect(candidateTotalPrice(makeCandidate({
      blocks: [makeBlock({ quantity: '3', price: knownPrice() }), makeBlock({ variantId: 'v-unknown', price: { state: 'unknown' } })],
    }))).toBeNull();
  });
});

describe('space-fit facets and mixed detection', () => {
  it('lists only the selected sellers in approved order', () => {
    const candidate = makeCandidate({
      blocks: [
        makeBlock({ variantId: 'v1', source: 'daiso', category: { hint: 'bin', label: '정리함' } }),
        makeBlock({ variantId: 'v2', source: 'muji', category: { hint: 'bin', label: ' 수납함 ' } }),
        makeBlock({ variantId: 'v3', source: 'ikea', category: { hint: 'bin', label: null } }),
        makeBlock({ variantId: 'v4', source: null, category: { hint: 'bin', label: null } }),
        makeBlock({ variantId: 'v5', source: 'daiso', category: { hint: 'bin', label: '정리함' } }),
      ],
    });
    expect(facetOptions([candidate])).toEqual({
      sellers: [
        { value: 'muji', label: '무인양품' },
        { value: 'daiso', label: '다이소' },
      ],
    });
  });

  it('detects mixed combos by distinct variant id', () => {
    expect(isMixed(makeCandidate({ blocks: [makeBlock({ variantId: 'same' }), makeBlock({ variantId: 'same' })] }))).toBe(false);
    expect(isMixed(makeCandidate({ blocks: [makeBlock({ variantId: 'a' }), makeBlock({ variantId: 'b' })] }))).toBe(true);
    expect(isMixed(makeCandidate({ blocks: [makeBlock()] }))).toBe(false);
  });
});

describe('space-fit clearance', () => {
  it('accepts only the approved millimetre choices and defaults the rest', () => {
    expect(CLEARANCE_OPTIONS_MM).toEqual([0, 5, 10, 20]);
    expect(DEFAULT_CLEARANCE_MM).toBe(5);
    for (const value of CLEARANCE_OPTIONS_MM) expect(parseClearance(String(value))).toBe(value);
    for (const broken of [null, undefined, '', '   ', '0.5', '7', 'abc', '{}', '-5']) {
      expect(parseClearance(broken)).toBe(DEFAULT_CLEARANCE_MM);
    }
  });

  it('formats centimetres without trailing zeros and labels chips', () => {
    expect(formatClearanceCm(0)).toBe('0');
    expect(formatClearanceCm(5)).toBe('0.5');
    expect(formatClearanceCm(10)).toBe('1');
    expect(formatClearanceCm(20)).toBe('2');
    expect(clearanceLabel(0)).toBe('0cm');
    expect(clearanceLabel(5)).toBe('0.5cm');
    expect(clearanceLabel(10)).toBe('1cm');
    expect(clearanceLabel(20)).toBe('2cm');
  });
});

describe('space-fit empty reasons', () => {
  const base = { hasPage: false, loadFailed: false, stopped: false, total: 0, shown: 0 };

  it('separates a catalog failure from a user stop before the first page', () => {
    expect(emptyReason({ ...base, loadFailed: true })).toBe('noData');
    expect(emptyReason({ ...base, stopped: true })).toBe('stopped');
    expect(emptyReason(base)).toBeNull();
  });

  it('separates filters hiding every row from a search that found none', () => {
    expect(emptyReason({ ...base, hasPage: true, total: 3, shown: 0 })).toBe('filters');
    expect(emptyReason({ ...base, hasPage: true, total: 0, shown: 0 })).toBe('noFit');
    expect(emptyReason({ ...base, hasPage: true, total: 3, shown: 2 })).toBeNull();
  });

  it('never turns a stop after a shown page into an empty block', () => {
    expect(emptyReason({ ...base, hasPage: true, stopped: true, total: 3, shown: 3 })).toBeNull();
    expect(emptyReason({ ...base, hasPage: true, stopped: true, total: 3, shown: 0 })).toBeNull();
  });
});

describe('space-fit combination batches', () => {
  const grid = makeCandidate();
  const mixed = makeCandidate({ blocks: [makeBlock(), makeBlock({ variantId: 'other' })] });

  it('keeps a separate mixed budget after more than 700 grids', () => {
    const more = combinationBatch();
    for (let i = 0; i < 19; i++) expect(more(Array(100).fill(grid))).toBe(true);
    expect(more(Array(19).fill(mixed))).toBe(true);
    expect(more([mixed])).toBe(false);
  });

  it('bounds both sparse mixed pages and grid-only searches', () => {
    const grids = combinationBatch();
    const mixedPages = combinationBatch();
    for (let i = 1; i <= 20; i++) expect(grids([grid])).toBe(i < 20);
    for (let i = 1; i <= 6; i++) expect(mixedPages([mixed])).toBe(i < 6);
  });
});
