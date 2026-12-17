/**
 * Single source of truth for everything that changes per deployment:
 * token, chain, outbound links, socials, effects and API wiring.
 *
 * All URLs are placeholders ('#') until real data exists.
 */

export type ChainName = 'Solana' | 'Base' | 'Ethereum';

export interface ChainPreset {
  /** DEX shown in "BUY ON {DEX}" and step 3 */
  dex: string;
  /** Wallet suggested in step 1 */
  wallet: string;
  /** Native coin used in step 2 */
  native: string;
}

export const CHAIN_PRESETS: Record<ChainName, ChainPreset> = {
  Solana: { dex: 'Jupiter', wallet: 'Phantom', native: 'SOL' },
  Base: { dex: 'Uniswap', wallet: 'Coinbase Wallet', native: 'ETH' },
  Ethereum: { dex: 'Uniswap', wallet: 'MetaMask', native: 'ETH' },
};

export const siteConfig = {
  name: 'UNGA',
  symbol: '$ROCK',

  token: {
    contractAddress: 'RoCK8bq3VnZ4mJt1Wd9eYfHk2LpQsXuN7cGa5TzEpump',
    chain: 'Solana' as ChainName,
  },

  /** Trading / chart links */
  links: {
    buy: '#', // e.g. https://jup.ag/swap/SOL-<CA>
    dexscreener: '#', // e.g. https://dexscreener.com/solana/<CA>
    dextools: '#',
    docs: '#',
  },

  socials: {
    x: '#',
    discord: '#',
    telegram: '#',
  },

  effects: {
    cursorTrail: true,
    caveWall: true,
  },

  wallet: {
    /**
     * 'live' → Solana Wallet Adapter (Solana) or wagmi + RainbowKit (Base / Ethereum), picked from token.chain.
     * 'mock' → fake address after 600ms, no wallet needed (demos, screenshots).
     */
    mode: (process.env.NEXT_PUBLIC_WALLET_MODE === 'mock' ? 'mock' : 'live') as 'live' | 'mock',
    /** Solana RPC. Empty → public mainnet-beta endpoint (rate-limited; fine for connect-only). */
    solanaRpcUrl: process.env.NEXT_PUBLIC_SOLANA_RPC_URL ?? '',
    /**
     * WalletConnect / Reown project id (cloud.reown.com) for EVM.
     * Empty → only browser-extension wallets (injected, Coinbase) are offered; mobile QR wallets need it.
     */
    walletConnectProjectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ?? '',
  },

  api: {
    /**
     * 'live'   → this app's own routes (src/app/api/*): server-side prices, server-settled Grug bets, real leaderboard.
     * 'static' → no server (static export / report link): the browser reads public price APIs directly,
     *            Grug bets settle in the browser, leaderboard shows the seed board.
     * 'mock'   → no network at all.
     */
    mode: apiMode(process.env.NEXT_PUBLIC_API_MODE),
    /** Where the browser sends API calls in 'live' mode. Same-origin routes by default; point at another origin to split the backend out. */
    baseUrl: process.env.NEXT_PUBLIC_API_BASE || '/api',
    tickerRefreshMs: 60_000,
    leaderboardRefreshMs: 60_000,
  },

  /** Header ticker, in display order. `coingecko` = CoinGecko id, `token` = this token via DexScreener, `fixed` = joke row. */
  ticker: [
    { symbol: 'BTC', coingecko: 'bitcoin' },
    { symbol: 'ETH', coingecko: 'ethereum' },
    { symbol: '$ROCK', token: true },
    { symbol: 'PEPE', coingecko: 'pepe' },
    { symbol: 'SOL', coingecko: 'solana' },
    { symbol: 'GRUGCOIN', fixed: -99 },
  ] as TickerSource[],

  grug: {
    /** Coinbase Exchange product the UP/DOWN line follows (chart stream + server settlement). */
    product: 'BTC-USD',
    /** Label in front of the price on the chart */
    label: 'BTC',
  },
} as const;

export type TickerSource = { symbol: string } & ({ coingecko: string } | { token: true } | { fixed: number });

function apiMode(v: string | undefined): 'live' | 'static' | 'mock' {
  return v === 'static' || v === 'mock' ? v : 'live';
}

export const chainPreset: ChainPreset = CHAIN_PRESETS[siteConfig.token.chain];
