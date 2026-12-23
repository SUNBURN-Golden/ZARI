/** Only these scheduler exits allow detail collection and publication. */
export function normalCrawlEnd(reason: string): boolean {
  return reason === 'queue_empty' || reason === 'hosts_paused' || reason === 'run_cap';
}

interface CrawlResult {
  runId: string;
  stage: 'crawl';
  exitCode: 0;
  reason: string;
  pages: number;
  errors: number;
  blocked: string[];
  detail?: { stop: string };
}

const count = (n: unknown) => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;

export function isCrawlResult(value: unknown): value is CrawlResult {
  if (!value || typeof value !== 'object') return false;
  const result = value as Partial<CrawlResult>;
  return typeof result.runId === 'string' && !!result.runId && result.stage === 'crawl' && result.exitCode === 0
    && typeof result.reason === 'string' && count(result.pages) && count(result.errors)
    && Array.isArray(result.blocked) && result.blocked.every((host) => typeof host === 'string')
    && (result.detail === undefined || typeof result.detail?.stop === 'string');
}
