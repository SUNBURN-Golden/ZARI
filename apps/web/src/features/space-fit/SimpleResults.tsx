import { useEffect, useRef, useState } from 'react';
import type { Offer, SpaceFitBlock, SpaceFitCandidate } from '../../contracts/generated/dto';
import { dimensionLabel, displayName, formatKrw, placementText, priceLine, productGroups, quantityLine, rowTitle, sellerLabel, sellerSite, sellerUrl } from './results';
import { candidateTotalPrice, isMixed } from './view';
import { sketchFor } from './sketches';

/** First page sizes; later pages use the same step (existing 더 보기 pattern). */
export const FIRST_SINGLES = 6;
export const FIRST_COMBOS = 3;

function Picture({ block }: { block: SpaceFitBlock }) {
  const src = sketchFor(block.variantId);
  // Decorative: the card title names the product.
  if (src) return <img className="sf-pic" src={src} alt="" width={120} height={120} loading="lazy" decoding="async" />;
  return <svg className="sf-pic sf-pic-empty" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
    <path d="M24 46 L60 30 L96 46 L96 86 L60 100 L24 86 Z M24 46 L60 62 L96 46 M60 62 L60 100" />
  </svg>;
}

function Card({ candidate, offers }: { candidate: SpaceFitCandidate; offers: Offer[] }) {
  const groups = productGroups(candidate);
  const distinct = groups.map(({ product }) => product);
  const total = candidateTotalPrice(candidate);
  const prices = distinct.map(priceLine);
  const allUnknown = prices.every((line) => line.kind === 'unknown');
  return <li className="sf-card" data-card-id={candidate.id} tabIndex={-1}>
    <div className="sf-pics">{distinct.slice(0, 2).map((block) => <Picture key={block.variantId} block={block} />)}</div>
    <div className="sf-body">
      <h3 className="sf-name">{rowTitle(candidate)}</h3>
      <p className="sf-count">{quantityLine(candidate)}</p>
      {groups.map(({ product: block, blocks }, index) => <div className="sf-item" key={block.variantId}>
        {distinct.length > 1 && <p className="sf-item-name">{displayName(block.name)} {block.quantity}개</p>}
        {blocks.map((part, i) => <p className="sf-size" key={i}>
          {dimensionLabel(part)} · {placementText(part)}
        </p>)}
        {(!allUnknown || index === 0) && <p className="sf-price">{prices[index]!.text}</p>}
      </div>)}
      {total === null
        ? <p className="sf-price-note">총 구매액을 비교할 수 없어요</p>
        : distinct.length > 1 && <p className="sf-price">총 구매액 {formatKrw(total)}원</p>}
      <div className="sf-links">{distinct.map((block) => {
        const url = sellerUrl(block, offers);
        if (!url) return null;
        const seller = sellerLabel(sellerSite(block));
        const name = distinct.length > 1 ? `${displayName(block.name)} ` : '';
        return <a key={`${block.variantId}|${url}`} className="sf-link" href={url} target="_blank" rel="noopener noreferrer">
          {seller && <span className="sf-seller">{seller}</span>}
          <span>{name}판매처에서 보기 (새 탭)</span>
        </a>;
      })}</div>
    </div>
  </li>;
}

function focusCard(id: string) {
  const node = document.querySelector<HTMLElement>(`[data-card-id="${CSS.escape(id)}"]`);
  node?.focus();
}

/**
 * Every placement stays a card (no collapse by product). Singles and two-product
 * combinations keep separate lists and 더 보기 controls, with distinct accessible names.
 */
export function SimpleResults({ candidates, offers }: { candidates: SpaceFitCandidate[]; offers: Offer[] }) {
  const [singleLimit, setSingleLimit] = useState(FIRST_SINGLES);
  const [comboLimit, setComboLimit] = useState(FIRST_COMBOS);
  const pendingFocus = useRef<string | null>(null);
  const singles = candidates.filter((candidate) => !isMixed(candidate));
  const combos = candidates.filter(isMixed);

  useEffect(() => {
    const id = pendingFocus.current;
    if (!id) return;
    pendingFocus.current = null;
    focusCard(id);
  }, [singleLimit, comboLimit]);

  const showMoreSingles = () => {
    pendingFocus.current = singles[singleLimit]?.id ?? null;
    setSingleLimit((n) => n + FIRST_SINGLES);
  };
  const showMoreCombos = () => {
    pendingFocus.current = combos[comboLimit]?.id ?? null;
    setComboLimit((n) => n + FIRST_COMBOS);
  };

  return <>
    {singles.length > 0 && <ul className="sf-cards" aria-label="찾은 수납함">{singles.slice(0, singleLimit).map((candidate) => <Card key={candidate.id} candidate={candidate} offers={offers} />)}</ul>}
    {singles.length > singleLimit && <button type="button" className="sf-more" aria-label="수납함 더 보기" onClick={showMoreSingles}>더 보기</button>}
    {combos.length > 0 && <section className="sf-combos" aria-labelledby="sf-combos-title">
      <h2 id="sf-combos-title" className="sf-section-title">조합</h2>
      <ul className="sf-cards">{combos.slice(0, comboLimit).map((candidate) => <Card key={candidate.id} candidate={candidate} offers={offers} />)}</ul>
      {combos.length > comboLimit && <button type="button" className="sf-more" aria-label="조합 더 보기" onClick={showMoreCombos}>더 보기</button>}
    </section>}
  </>;
}
