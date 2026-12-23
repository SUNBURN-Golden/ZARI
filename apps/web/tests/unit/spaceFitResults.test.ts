import { describe, expect, it } from 'vitest';
import type { Offer, Provenance, SpaceFitBlock, SpaceFitCandidate, SpaceFitPrice } from '../../src/contracts/generated/dto';
import {
  candidateTitle,
  displayName,
  dimensionLabel,
  quantityLine,
  sellerSite,
  sellerUrl,
  compareCandidates,
  distinctMeta,
  isReferencePrice,
  mergeCandidates,
  placementText,
  priceLine,
  productGroups,
  remainingParts,
  remainingText,
  rowTitle,
  sellerLabel,
  SPACE_FIT_COPY,
  REFERENCE_NOTICE,
  UNMEASURED_PREVIEW_CAP,
  totalQuantityText,
} from '../../src/features/space-fit/results';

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
    sellerId: 'seller-muji',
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

describe('space-fit result ordering', () => {
  it('orders by occupied volume descending as BigInt, then confirmed, then id', () => {
    // These two volumes both exceed Number.MAX_SAFE_INTEGER only in a different
    // setup; here they prove the comparison never rounds through Number.
    const referenceLarge = makeCandidate({ id: 'sf-2', occupiedVolumeMm3: '9007199254740993', dimensionProvenance: 'reference' });
    const confirmedLarge = makeCandidate({ id: 'sf-1', occupiedVolumeMm3: '9007199254740993', dimensionProvenance: 'confirmed' });
    const confirmedFirst = makeCandidate({ id: 'sf-0', occupiedVolumeMm3: '9007199254740993', dimensionProvenance: 'confirmed' });
    const smaller = makeCandidate({ id: 'sf-9', occupiedVolumeMm3: '9007199254740992', dimensionProvenance: 'confirmed' });
    const merged = mergeCandidates([referenceLarge, smaller], [confirmedLarge, confirmedFirst]);
    expect(merged.map((candidate) => candidate.id)).toEqual(['sf-0', 'sf-1', 'sf-2', 'sf-9']);
  });

  it('compares without coercing the volume text through Number', () => {
    expect(compareCandidates(
      makeCandidate({ occupiedVolumeMm3: '18446744073709551616' }),
      makeCandidate({ occupiedVolumeMm3: '18446744073709551615' }),
    )).toBe(-1);
  });
});

describe('space-fit counts and titles', () => {
  it('sums block quantities without losing precision', () => {
    const candidate = makeCandidate({
      blocks: [makeBlock({ quantity: '9007199254740993' }), makeBlock({ quantity: '1', variantId: 'other' })],
    });
    expect(totalQuantityText(candidate)).toBe('9007199254740994');
  });

  it('strips the option token and joins combo blocks', () => {
    const candidate = makeCandidate({
      blocks: [
        makeBlock({ name: '합성 수납함 (소형) o1aa33fda', quantity: '2' }),
        makeBlock({ name: '합성 수납함 (대형) oe920d1be', quantity: '1', variantId: 'other' }),
      ],
    });
    expect(candidateTitle(candidate)).toBe('합성 수납함 (소형) 2개 + 합성 수납함 (대형) 1개');
    expect(rowTitle(candidate)).toBe('합성 수납함 (소형) 2개 + 합성 수납함 (대형) 1개');
  });

  it('combines repeated variants without losing either grid or mutating the blocks', () => {
    const a = makeBlock({ name: '바구니', quantity: '2', grid: [2, 1, 1] });
    const b = makeBlock({ name: '상자', variantId: 'other', quantity: '1' });
    const rotated = makeBlock({ name: '바구니', quantity: '3', grid: [1, 3, 1], orientation: 'upright90' });
    const candidate = makeCandidate({ blocks: [a, b, rotated] });
    expect(rowTitle(candidate)).toBe('바구니 5개 + 상자 1개');
    expect(productGroups(candidate)[0]?.blocks).toEqual([a, rotated]);
    expect(a.quantity).toBe('2');
  });

  it('drops the quantity from a single product title because the count line says it', () => {
    const candidate = makeCandidate({ blocks: [makeBlock({ name: '접이식 패브릭 수납함 26 L 기본', quantity: '3' })] });
    expect(rowTitle(candidate)).toBe('접이식 패브릭 수납함 26 L');
  });
});

describe('space-fit price line', () => {
  it('rounds up to whole packs and formats each amount', () => {
    const line = priceLine(makeBlock({ quantity: '3', price: knownPrice() }));
    expect(line).toEqual({ kind: 'priced', text: '한 개 5,000원 · 다 해서 20,000원' });
  });

  it('uses the contract pack price for a single unit', () => {
    const line = priceLine(makeBlock({ quantity: '1', price: knownPrice({ packQuantity: '1', packPriceKrw: '19900', unitPriceKrw: '19900' }) }));
    expect(line.text).toBe('한 개 19,900원 · 다 해서 19,900원');
  });

  it('shows the listing price, never a per-unit price, when pack quantity is unknown', () => {
    const line = priceLine(makeBlock({ quantity: '4', price: knownPrice({ packQuantity: null, unitPriceKrw: null, packPriceKrw: '19900' }) }));
    expect(line).toEqual({ kind: 'listing', text: '판매처 표시 가격 19,900원' });
    expect(line.text).not.toMatch(/한 개|다 해서/);
    expect(SPACE_FIT_COPY.listingPrice('1,000')).toBe('판매처 표시 가격 1,000원');
  });

  it('keeps the fallback for unknown prices and rejects invalid pack counts', () => {
    const unknown = '가격은 파는 곳에서 봐 주세요';
    expect(priceLine(makeBlock({ price: { state: 'unknown' } }))).toEqual({ kind: 'unknown', text: unknown });
    expect(priceLine(makeBlock({ price: knownPrice({ packQuantity: '0', unitPriceKrw: null }) }))).toEqual({ kind: 'unknown', text: unknown });
  });

  it.each(['4', '6'])('quotes whole packs without inventing a unit price for %s items', (quantity) => {
    const price = knownPrice({ packQuantity: '3', packPriceKrw: '1000', unitPriceKrw: null });
    expect(priceLine(makeBlock({ quantity, price }))).toEqual({ kind: 'priced', text: '다 해서 2,000원' });
  });

  it('holds the Argon-approved copy verbatim', () => {
    expect(SPACE_FIT_COPY.noFit).toBe('이 자리에 맞는 수납함이 없어요. 크기를 조금 넓히거나 여유 틈을 줄여 보세요');
    expect(SPACE_FIT_COPY.filteredEmpty).toBe('고르신 내용에 맞는 수납함이 아직 없어요');
    expect(SPACE_FIT_COPY.unmeasuredCapNote).toBe('너무 많아서 200개까지만 먼저 보여드려요');
    // The cap in the copy and the Rust preview cap must move together.
    expect(SPACE_FIT_COPY.unmeasuredCapNote).toContain(`${UNMEASURED_PREVIEW_CAP}개`);
  });

  it('flags only known reference prices', () => {
    expect(isReferencePrice(makeBlock({ price: knownPrice({ basis: 'reference' }) }))).toBe(true);
    expect(isReferencePrice(makeBlock({ price: knownPrice({ basis: 'confirmed' }) }))).toBe(false);
    expect(isReferencePrice(makeBlock({ price: { state: 'unknown' } }))).toBe(false);
  });
});

describe('space-fit display helpers', () => {
  it('maps only the approved seller names', () => {
    expect(sellerLabel('muji')).toBe('무인양품');
    expect(sellerLabel('daiso')).toBe('다이소');
    expect(sellerLabel('ikea')).toBeNull();
    expect(sellerLabel(null)).toBeNull();
  });

  it('lists one meta entry per distinct seller and category', () => {
    const candidate = makeCandidate({
      blocks: [
        makeBlock({ category: { hint: 'bin', label: '수납함' } }),
        makeBlock({ category: { hint: 'bin', label: '수납함' }, variantId: 'same' }),
        makeBlock({ source: 'daiso', sellerId: 'seller-daiso', category: { hint: 'bin', label: '정리함' }, variantId: 'other' }),
      ],
    });
    expect(distinctMeta(candidate)).toEqual([
      { seller: '무인양품', category: '수납함' },
      { seller: '다이소', category: '정리함' },
    ]);
  });

  it('formats remaining space and the placement text from the existing copy', () => {
    expect(remainingParts(makeCandidate({ remainingMm: [100, 0, 25] }))).toEqual(['가로로 10cm 남아요', '깊이로 0cm 남아요', '높이로 2.5cm 남아요']);
    expect(remainingText(makeCandidate({ remainingMm: [100, 0, 25] }))).toBe('가로로 10cm 남아요 · 깊이로 0cm 남아요 · 높이로 2.5cm 남아요');
    expect(placementText(makeBlock({ grid: [2, 3, 1], orientation: 'upright90' }))).toBe('옆으로 2개, 앞뒤로 3줄 · 옆으로 돌려 놓아요 · 20 × 15 × 10cm');
    expect(placementText(makeBlock({ grid: [1, 1, 2] }))).toBe('옆으로 1개, 앞뒤로 1줄, 2단으로 쌓기 · 그대로 놓아요 · 20 × 15 × 10cm');
  });
});

describe('displayName', () => {
  it('drops the crawler option token and the default-option placeholder only at the end', () => {
    expect(displayName('접이식 수납함 26 L 기본')).toBe('접이식 수납함 26 L');
    expect(displayName('수납함 o1a2b3c4d')).toBe('수납함');
    expect(displayName('기본 수납함 대')).toBe('기본 수납함 대');
  });
});

describe('reference notice', () => {
  it('uses the Argon-approved wording', () => {
    expect(REFERENCE_NOTICE).toBe('사기 전에 판매 페이지에서 실제 크기와 가격을 꼭 확인해 주세요.');
  });
});

describe('space-fit result certainty', () => {
  const measured = makeBlock({ dimensions: { provenance: 'confirmed', origin: 'unspecified', basis: 'unspecified' } });
  const confirmed = makeCandidate({
    unconfirmed: false, dimensionProvenance: 'confirmed', blocks: [measured],
    checks: { outer: 'pass', inner: 'not_applicable', installation: 'pass', opening: 'pass',
      access: 'pass', supportLoad: 'pass', orientation: 'pass', quantity: 'pass', tolerance: 'pass' },
  });

  it('distinguishes measured, reference and OCR sizes, even in one placement', () => {
    const ocr = makeBlock({ dimensions: { provenance: 'reference', origin: 'imageOcr', basis: 'low' } });
    expect(dimensionLabel(ocr)).toBe('사진에서 읽은 참고 치수');
    expect(dimensionLabel(makeBlock())).toBe('참고 치수');
    expect(dimensionLabel(measured)).toBe('확인된 치수');
    expect(quantityLine(confirmed)).toBe('외경 기준으로 1개를 놓을 수 있어요');
    expect(quantityLine({ ...confirmed, blocks: [measured, ocr] })).toContain('2개가 예상돼요');
    expect(quantityLine({ ...confirmed, unconfirmed: true })).toContain('예상돼요');
    expect(quantityLine({ ...confirmed, dimensionProvenance: 'reference' })).toContain('예상돼요');
  });

  it.each(['outer', 'installation', 'opening', 'access', 'supportLoad', 'tolerance'])('keeps unknown %s conditional', (key) => {
    expect(quantityLine({ ...confirmed, checks: { ...confirmed.checks, [key]: 'unknown' } })).toContain('예상돼요');
  });
});

describe('space-fit offer links', () => {
  const provenance: Provenance = { origin: 'userDeclared', verification: 'unverified', evidenceIds: [], ruleIds: [], inputRefs: [], observedAt: null };
  function offer(seller: string, url: string, out = false): Offer {
    return {
      id: seller, sellerId: seller, variantId: 'item', bundleComponents: [], observedAt: null,
      inventory: { state: 'known', value: out ? 'outOfStock' : 'inStock', provenance },
      url: { state: 'known', value: url, provenance },
      packPrice: { state: 'known', value: '10000', provenance },
      packQuantity: { state: 'known', value: 2, provenance },
      shipping: { state: 'unknown', reason: 'sourceMissing' },
    };
  }
  const first = 'https://mujikorea.co.kr/products/1';
  const selected = 'https://www.daisomall.co.kr/pd/p0001234567';
  const block = makeBlock({ variantId: 'item', sellerId: 'seller-daiso', urls: [first, selected], price: knownPrice() });

  it('uses the selected seller even when an out-of-stock listing is first', () => {
    const offers = [offer('seller-muji', first, true), offer('seller-daiso', selected)];
    expect(sellerSite(block)).toBe('daiso');
    expect(sellerUrl(block, offers)).toBe(selected);
    const unpriced: Offer = { ...offer('seller-daiso', first), packPrice: { state: 'unknown', reason: 'sourceMissing' } };
    const reference = { ...block, source: 'daiso' as const, price: knownPrice({ basis: 'reference' }) };
    expect(sellerUrl(reference, [unpriced, ...offers])).toBe(selected);
    expect(sellerUrl({ ...reference, price: knownPrice({ basis: 'reference', packPriceKrw: '999' }) }, [unpriced, ...offers])).toBeNull();
    expect(sellerUrl({ ...block, urls: [first] }, offers)).toBeNull();
    expect(sellerUrl(block, [offer('seller-daiso', selected, true)])).toBeNull();
    expect(sellerUrl(block, [offer('seller-daiso', first), ...offers])).toBeNull();
  });
});
