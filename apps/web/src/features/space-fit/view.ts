import type { SpaceFitCandidate } from '../../contracts/generated/dto';
import { blockTotalKrw, compareCandidates, productGroups, sellerLabel, sellerSite, totalQuantity } from './results';

/**
 * Client-side view over the candidates the Rust worker already returned.
 * Nothing here computes fit or geometry: filtering and ordering only reuse the
 * worker's candidates and their reported fields.
 */
export type SortKey = 'leftover' | 'price' | 'count';

export interface ViewState {
  /** CrawlSite values such as 'muji' and 'daiso'; empty means every seller. */
  sellers: string[];
  sort: SortKey;
}

export const DEFAULT_VIEW: ViewState = { sellers: [], sort: 'leftover' };

export type EmptyReason = 'noData' | 'filters' | 'stopped' | 'noFit';

export interface EmptyInput {
  hasPage: boolean;
  loadFailed: boolean;
  stopped: boolean;
  /** Every candidate the worker returned, before filters. */
  total: number;
  /** Candidates left after filters. */
  shown: number;
}

/**
 * Why the page has nothing to show. A stopped search after a page keeps the
 * page and only adds a status line, so it never becomes an empty block.
 */
export function emptyReason({ hasPage, loadFailed, stopped, total, shown }: EmptyInput): EmptyReason | null {
  if (loadFailed && !hasPage) return 'noData';
  if (stopped && !hasPage) return 'stopped';
  if (!hasPage) return null;
  if (shown > 0) return null;
  if (stopped) return null;
  return total > 0 ? 'filters' : 'noFit';
}

const SORT_KEYS: readonly SortKey[] = ['leftover', 'price', 'count'];
/** Approved seller order; facetOptions keeps only those present. */
const SELLER_ORDER = ['muji', 'daiso'] as const;

/** Ignore legacy type filters, which have no control on the simple screen. */
export function parseViewState(hash: string): ViewState {
  const index = hash.indexOf('?');
  if (index < 0) return DEFAULT_VIEW;
  const query = new URLSearchParams(hash.slice(index + 1));
  const rawSort = query.get('sort');
  const sellers = query.getAll('seller').flatMap((value) => value.split(',').map((item) => item.trim()));
  return {
    sellers: [...new Set(sellers.filter((item) => SELLER_ORDER.some((site) => site === item)))],
    sort: SORT_KEYS.find((key) => key === rawSort) ?? 'leftover',
  };
}

export function serializeViewState(path: string, view: ViewState): string {
  const query: string[] = [];
  if (view.sort !== 'leftover') query.push(`sort=${view.sort}`);
  if (view.sellers.length > 0) query.push(`seller=${view.sellers.join(',')}`);
  return query.length ? `${path}?${query.join('&')}` : path;
}

export interface SellerFacet {
  value: string;
  label: string;
}

export interface FacetOptions {
  sellers: SellerFacet[];
}

export function facetOptions(candidates: SpaceFitCandidate[]): FacetOptions {
  const sellers = new Set(candidates.flatMap((candidate) => candidate.blocks.map(sellerSite)));
  return {
    sellers: SELLER_ORDER.filter((seller) => sellers.has(seller)).map((seller) => ({
      value: seller,
      label: sellerLabel(seller)!,
    })),
  };
}

/** A mixed candidate matches when any of its sellers is selected. */
export function filterCandidates(candidates: SpaceFitCandidate[], view: ViewState): SpaceFitCandidate[] {
  if (!view.sellers.length) return candidates;
  return candidates.filter((candidate) => candidate.blocks.some((block) => {
    const site = sellerSite(block);
    return site !== null && view.sellers.includes(site);
  }));
}

/** Sum of product totals with the same rule as priceLine; null if any block is unknown. */
export function candidateTotalPrice(candidate: SpaceFitCandidate): bigint | null {
  let total = 0n;
  for (const { product } of productGroups(candidate)) {
    const blockTotal = blockTotalKrw(product);
    if (blockTotal === null) return null;
    total += blockTotal;
  }
  return total;
}

/** A combo mixes at least two distinct variants. */
export function isMixed(candidate: SpaceFitCandidate): boolean {
  return candidate.blocks.some((block) => block.variantId !== candidate.blocks[0]?.variantId);
}

export function resultSummary(candidates: SpaceFitCandidate[]): string {
  const products = new Set(candidates.flatMap((candidate) => candidate.blocks.map((block) => block.variantId)));
  const combos = candidates.filter(isMixed).length;
  return `상품 ${products.size}종 · 한 종류로 놓는 방법 ${candidates.length - combos}개 · 조합 ${combos}개`;
}

function comparePrice(priceA: bigint | null, priceB: bigint | null): number {
  if (priceA !== null && priceB !== null) {
    if (priceA !== priceB) return priceA < priceB ? -1 : 1;
  } else if (priceA !== null) return -1;
  else if (priceB !== null) return 1;
  return 0;
}

function compareCount(a: SpaceFitCandidate, b: SpaceFitCandidate): number {
  const countA = totalQuantity(a);
  const countB = totalQuantity(b);
  if (countA !== countB) return countA > countB ? -1 : 1;
  return compareCandidates(a, b);
}

/** Order a copy of the candidates; the input array is never mutated. */
export function sortCandidates(candidates: SpaceFitCandidate[], sort: SortKey): SpaceFitCandidate[] {
  if (sort === 'price') {
    return candidates.map((candidate) => ({ candidate, total: candidateTotalPrice(candidate) }))
      .sort((a, b) => comparePrice(a.total, b.total) || compareCandidates(a.candidate, b.candidate))
      .map(({ candidate }) => candidate);
  }
  return [...candidates].sort(sort === 'count' ? compareCount : compareCandidates);
}

// Rust emits grids first (up to 100 per page). Count mixed pages separately
// so a long grid phase never consumes their whole automatic search budget.
// A manual continuation gets a fresh bounded batch on the same search.
export function combinationBatch() {
  let gridPages = 0;
  let mixedPages = 0;
  let mixedCount = 0;
  return (combinations: SpaceFitCandidate[]): boolean => {
    mixedCount += combinations.filter(isMixed).length;
    if (mixedCount === 0) return ++gridPages < 20;
    return ++mixedPages < 6 && mixedCount < 20;
  };
}
