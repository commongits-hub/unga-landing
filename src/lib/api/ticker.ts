import { siteConfig } from '@/config/site';
import { api, apiMode, getJson } from './client';

export interface TickerItem {
  symbol: string;
  /** 24h change in percent, signed */
  change: number;
}

export const MOCK_TICKER: TickerItem[] = [
  { symbol: 'BTC', change: -2.1 },
  { symbol: 'ETH', change: -3.4 },
  { symbol: '$ROCK', change: 0 },
  { symbol: 'PEPE', change: 6.9 },
  { symbol: 'SOL', change: -1.2 },
  { symbol: 'GRUGCOIN', change: -99 },
];

type CoinGeckoSimple = Record<string, { usd?: number; usd_24h_change?: number }>;
interface DexPair {
  liquidity?: { usd?: number };
  priceChange?: { h24?: number };
}

/** Same `next` cache hint on the server (ISR data cache); ignored by browsers. */
const CACHE = { next: { revalidate: 60 } };

async function coingecko(ids: string[]): Promise<CoinGeckoSimple> {
  if (!ids.length) return {};
  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${ids.join(',')}&vs_currencies=usd&include_24hr_change=true`;
  return getJson<CoinGeckoSimple>(url, CACHE);
}

/** 24h change of this token's most liquid pair. null = no pool yet (pre-launch) → shown as 0%. */
async function tokenChange(): Promise<number | null> {
  const { chain, contractAddress } = siteConfig.token;
  const chainId = chain.toLowerCase(); // DexScreener ids: solana / base / ethereum
  const pairs = await getJson<DexPair[]>(`https://api.dexscreener.com/tokens/v1/${chainId}/${contractAddress}`, CACHE);
  const best = [...pairs].sort((a, b) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0))[0];
  return best?.priceChange?.h24 ?? null;
}

/**
 * Reads the public price APIs directly. Runs on the server (live mode, behind /api/ticker)
 * or in the browser (static mode). Each source fails on its own: a dead source keeps its mock value.
 */
export async function fetchTickerFromSources(): Promise<TickerItem[]> {
  const sources = siteConfig.ticker;
  const ids = sources.flatMap((s) => ('coingecko' in s ? [s.coingecko] : []));
  const [cg, token] = await Promise.allSettled([coingecko(ids), tokenChange()]);
  const fallback = (symbol: string) => MOCK_TICKER.find((m) => m.symbol === symbol)?.change ?? 0;

  return sources.map((s): TickerItem => {
    if ('fixed' in s) return { symbol: s.symbol, change: s.fixed };
    if ('token' in s) return { symbol: s.symbol, change: token.status === 'fulfilled' ? (token.value ?? 0) : fallback(s.symbol) };
    const v = cg.status === 'fulfilled' ? cg.value[s.coingecko]?.usd_24h_change : undefined;
    return { symbol: s.symbol, change: typeof v === 'number' ? v : fallback(s.symbol) };
  });
}

/** Used by the page on first render. */
export async function getTicker(): Promise<TickerItem[]> {
  if (apiMode === 'live') return fetchTickerFromSources().catch(() => MOCK_TICKER);
  return MOCK_TICKER; // static mode refreshes in the browser after load
}

/** Browser refresh (polled by the Ticker). */
export async function refreshTicker(): Promise<TickerItem[]> {
  if (apiMode === 'live') return api<TickerItem[]>('/ticker');
  if (apiMode === 'static') return fetchTickerFromSources();
  return MOCK_TICKER;
}
