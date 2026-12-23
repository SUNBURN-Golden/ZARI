import type { CrawlSite, Offer, SpaceFitBlock, SpaceFitCandidate } from '../../contracts/generated/dto';

export const UNKNOWN_PRICE_COPY = '가격은 파는 곳에서 봐 주세요';

/**
 * Argon-approved copy (2026-11-11, docs/evidence/space-fit-pr-f). Every new
 * Korean string for prices, no-fit and the unmeasured cap lives here so a
 * wording change is one edit.
 */
export const SPACE_FIT_COPY = {
  /** Shown when the search itself found nothing (not when filters hide all). */
  noFit: '이 자리에 맞는 수납함이 없어요. 크기를 조금 넓히거나 여유 틈을 줄여 보세요',
  /** Filters hide every result: the earlier approved summary. */
  filteredEmpty: '고르신 내용에 맞는 수납함이 아직 없어요',
  /** Listing price whose pack quantity is unknown: the price of the listing, never per unit. */
  listingPrice: (priceText: string) => `판매처 표시 가격 ${priceText}원`,
  /** Under the unmeasured heading when more than the preview cap exist. */
  unmeasuredCapNote: '너무 많아서 200개까지만 먼저 보여드려요',
} as const;

/**
 * One short 참고치 honesty line shown above the results list.
 * Argon-approved copy (2026-11-11).
 */
export const REFERENCE_NOTICE = '사기 전에 판매 페이지에서 실제 크기와 가격을 꼭 확인해 주세요.';

/** Rust sends at most this many unmeasured previews (first page only). */
export const UNMEASURED_PREVIEW_CAP = 200;
export const REFERENCE_BADGE_COPY = '참고치';
export const REFERENCE_NOTE_COPY =
  '참고치는 사진이나 이름에서 찾은 크기라 사기 전에 파는 곳에서 한 번 더 봐 주세요';

const AXIS_LABELS = ['가로', '깊이', '높이'] as const;
const OPTION_SUFFIX = /\s+o[0-9a-f]{8}$/;
// catalog_bundle names an option-less crawled item's option '기본'; it is a
// placeholder, not part of the product name.
const DEFAULT_OPTION_SUFFIX = /\s+기본$/;
const KRW = new Intl.NumberFormat('ko-KR');

/** Strip the crawler's option token from the display name. */
export function displayName(name: string): string {
  return name.replace(OPTION_SUFFIX, '').replace(DEFAULT_OPTION_SUFFIX, '');
}

/** Keep each Rust grid, but buy whole packs once per variant. */
export function productGroups(candidate: SpaceFitCandidate) {
  const groups = new Map<string, { product: SpaceFitBlock; blocks: SpaceFitBlock[] }>();
  for (const block of candidate.blocks) {
    const group = groups.get(block.variantId);
    if (!group) {
      groups.set(block.variantId, { product: { ...block }, blocks: [block] });
      continue;
    }
    group.blocks.push(block);
    const product = group.product;
    product.quantity = (BigInt(product.quantity) + BigInt(block.quantity)).toString();
    if (product.sellerId !== block.sellerId || product.price.state !== 'known' ||
        block.price.state !== 'known' || product.price.packQuantity !== block.price.packQuantity ||
        product.price.packPriceKrw !== block.price.packPriceKrw) {
      product.price = { state: 'unknown' };
    }
  }
  return [...groups.values()];
}

export function rowTitle(candidate: SpaceFitCandidate): string {
  const groups = productGroups(candidate);
  if (groups.length === 1) return displayName(groups[0]!.product.name);
  return candidateTitle(candidate);
}

export function candidateTitle(candidate: SpaceFitCandidate): string {
  return productGroups(candidate)
    .map(({ product }) => `${displayName(product.name)} ${product.quantity}개`)
    .join(' + ');
}

/** Sum the block quantities without leaving the contract's BigInt-safe text. */
export function totalQuantity(candidate: SpaceFitCandidate): bigint {
  return candidate.blocks.reduce((sum, block) => sum + BigInt(block.quantity), 0n);
}

export function totalQuantityText(candidate: SpaceFitCandidate): string {
  return totalQuantity(candidate).toString();
}

/** A quantity describes this placement, not a guaranteed fit or a maximum. */
export function quantityLine(candidate: SpaceFitCandidate): string {
  const count = totalQuantityText(candidate);
  const checks = Object.values(candidate.checks);
  if (checks.includes('fail')) return '배치 조건을 다시 확인해 주세요';
  if (candidate.unconfirmed || candidate.dimensionProvenance !== 'confirmed' ||
      candidate.blocks.some((block) => block.dimensions.provenance !== 'confirmed') ||
      candidate.checks.outer !== 'pass' || checks.includes('unknown')) {
    return `입력한 크기 기준으로 ${count}개가 예상돼요`;
  }
  return `외경 기준으로 ${count}개를 놓을 수 있어요`;
}

export function dimensionLabel(block: SpaceFitBlock): string {
  if (block.dimensions.provenance === 'confirmed') return '확인된 치수';
  return block.dimensions.origin === 'imageOcr' ? '사진에서 읽은 참고 치수' : '참고 치수';
}

/**
 * Least leftover space first: occupied volume descending (BigInt), then
 * confirmed dimensions before reference ones, then the stable candidate id.
 */
export function compareCandidates(a: SpaceFitCandidate, b: SpaceFitCandidate): number {
  const volumeA = BigInt(a.occupiedVolumeMm3);
  const volumeB = BigInt(b.occupiedVolumeMm3);
  if (volumeA !== volumeB) return volumeA > volumeB ? -1 : 1;
  const provenanceA = a.dimensionProvenance === 'confirmed' ? 0 : 1;
  const provenanceB = b.dimensionProvenance === 'confirmed' ? 0 : 1;
  if (provenanceA !== provenanceB) return provenanceA - provenanceB;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/** Singles and combinations share one list. */
export function mergeCandidates(
  singles: SpaceFitCandidate[],
  combinations: SpaceFitCandidate[],
): SpaceFitCandidate[] {
  return [...singles, ...combinations].sort(compareCandidates);
}

export interface PriceLine {
  /** priced: total with optional unit price; listing: quantity unknown. */
  kind: 'priced' | 'listing' | 'unknown';
  text: string;
}

export function formatKrw(value: bigint): string {
  return KRW.format(value);
}

/**
 * Total price for one block: ceil(quantity / packQuantity) packs. Null when
 * the pack price or pack quantity is unknown. A fractional unit price does
 * not affect the amount for whole packs.
 */
export function blockTotalKrw(block: SpaceFitBlock): bigint | null {
  const price = block.price;
  if (price.state !== 'known' || price.packQuantity === null) return null;
  const packQuantity = BigInt(price.packQuantity);
  if (packQuantity <= 0n) return null;
  const quantity = BigInt(block.quantity);
  const packs = (quantity + packQuantity - 1n) / packQuantity;
  return packs * BigInt(price.packPriceKrw);
}

export function priceLine(block: SpaceFitBlock): PriceLine {
  const total = blockTotalKrw(block);
  const price = block.price;
  if (total !== null && price.state === 'known') {
    const unit = price.unitPriceKrw === null ? '' : `한 개 ${formatKrw(BigInt(price.unitPriceKrw))}원 · `;
    return {
      kind: 'priced',
      text: `${unit}다 해서 ${formatKrw(total)}원`,
    };
  }
  if (price.state === 'known' && price.packQuantity === null) {
    return { kind: 'listing', text: SPACE_FIT_COPY.listingPrice(formatKrw(BigInt(price.packPriceKrw))) };
  }
  return { kind: 'unknown', text: UNKNOWN_PRICE_COPY };
}

/** True when the price came from crawled listing text (reference basis). */
export function isReferencePrice(block: SpaceFitBlock): boolean {
  return block.price.state === 'known' && block.price.basis === 'reference';
}

/** Only the two sellers with approved Korean names are shown. */
export function sellerLabel(source: CrawlSite | null): string | null {
  if (source === 'muji') return '무인양품';
  if (source === 'daiso') return '다이소';
  return null;
}

/** source describes the listing. sellerId identifies the offer selected by Rust. */
export function sellerSite(block: SpaceFitBlock): CrawlSite | null {
  if (block.sellerId === 'seller-muji') return 'muji';
  if (block.sellerId === 'seller-daiso') return 'daiso';
  return block.sellerId === null ? block.source : null;
}

/** The URL list is allowlisted but unordered. Never substitute another offer's URL. */
export function sellerUrl(block: SpaceFitBlock, offers: Offer[]): string | null {
  const available = offers.filter((offer) =>
    offer.variantId === block.variantId && offer.sellerId === block.sellerId &&
    !(offer.inventory.state === 'known' && offer.inventory.value === 'outOfStock'));
  const priced = available.filter((offer) => offer.packPrice.state === 'known');
  const matches = (priced.length ? priced : available).filter((offer) => {
    if (block.price.state === 'unknown') return offer.packPrice.state !== 'known';
    if (offer.packPrice.state === 'known') return offer.packPrice.value === block.price.packPriceKrw;
    return block.price.basis === 'reference' && block.source !== null && sellerSite(block) === block.source;
  });
  const url = matches.length === 1 ? matches[0]?.url : null;
  return url?.state === 'known' && block.urls.includes(url.value) ? url.value : null;
}

export interface DistinctMeta {
  seller: string | null;
  category: string | null;
}

/** One meta entry per distinct seller/category pair, in block order. */
export function distinctMeta(candidate: SpaceFitCandidate): DistinctMeta[] {
  const seen = new Set<string>();
  const entries: DistinctMeta[] = [];
  for (const block of candidate.blocks) {
    const seller = sellerLabel(sellerSite(block));
    const category = block.category.label?.trim() || null;
    if (seller === null && category === null) continue;
    const key = `${seller ?? ''}\u0000${category ?? ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    entries.push({ seller, category });
  }
  return entries;
}

/** One phrase per axis; the UI keeps each phrase unbroken. */
export function remainingParts(candidate: SpaceFitCandidate): string[] {
  return candidate.remainingMm.map((mm, index) => `${AXIS_LABELS[index] ?? ''}로 ${mm / 10}cm 남아요`);
}

export function remainingText(candidate: SpaceFitCandidate): string {
  return remainingParts(candidate).join(' · ');
}

export function placementText(block: SpaceFitBlock): string {
  const [across, deep, stacked] = block.grid;
  let text = `옆으로 ${across ?? 0}개, 앞뒤로 ${deep ?? 0}줄`;
  if ((stacked ?? 0) > 1) text += `, ${stacked}단으로 쌓기`;
  text += block.orientation === 'upright90' ? ' · 옆으로 돌려 놓아요' : ' · 그대로 놓아요';
  const size = block.unitMm.map((mm) => mm / 10).join(' × ');
  return `${text} · ${size}cm`;
}
