import { chainPreset, siteConfig } from '@/config/site';

/** Static marketing copy. Final per the handoff — edit wording here only. */

const { chain } = siteConfig.token;
const dex = chainPreset.dex.toUpperCase();

export const NAV = [
  { href: '#grug', label: 'Grug Mode' },
  { href: '#buy', label: 'How to Buy' },
  { href: '#rock', label: '$ROCK' },
  { href: '#smart', label: 'Smart Grugs' },
  { href: '#map', label: 'Cave Map' },
].map((n, i) => ({ ...n, no: `0${i + 1}` }));

export const BUY_LINKS = [
  { label: `BUY ON ${dex}`, href: siteConfig.links.buy, variant: 'dark' as const },
  { label: 'DEXSCREENER', href: siteConfig.links.dexscreener, variant: 'light' as const },
  { label: 'DEXTOOLS', href: siteConfig.links.dextools, variant: 'light' as const },
];

export const STEPS = [
  {
    n: '1',
    title: 'Get a wallet',
    body: `Download ${chainPreset.wallet} for mobile or as a browser extension. Write the seed phrase on a rock.`,
  },
  {
    n: '2',
    title: `Get some ${chainPreset.native}`,
    body: `Buy ${chainPreset.native} on an exchange and send it to your wallet address.`,
  },
  {
    n: '3',
    title: `Go to ${dex}`,
    body: 'Connect your wallet and paste the $ROCK contract address. Check it matches the one on this page.',
  },
  {
    n: '4',
    title: 'Swap for $ROCK',
    body: 'Set slippage around 1–3%, confirm the swap, and you hold rocks.',
  },
];

export const FACTS = [
  { k: 'CHAIN', v: chain },
  { k: 'TAX', v: '0 / 0' },
  { k: 'LP', v: 'Burned' },
  { k: 'MINT', v: 'Revoked' },
];

export const TOKENOMICS = [
  { k: 'TOTAL ROCKS', v: '1,000,000,000' },
  { k: 'TO THE TRIBE', v: '69%' },
  { k: 'TEAM (LOCKED IN CAVE)', v: '10%' },
  { k: 'UTILITY', v: 'None' },
];

export const RULES = [
  { n: '01', title: 'Line go up = good.', body: 'Grug buy. Grug happy. Grug tell whole tribe.', bg: 'var(--cream)', rot: '-1.5deg' },
  { n: '02', title: 'Line go down = discount.', body: 'Grug buy more. Grug call it strategy.', bg: 'var(--yellow)', rot: '1deg' },
  { n: '03', title: 'Never read whitepaper.', body: 'Paper is for fire. Fire is for warmth. Warmth is for HODL.', bg: 'var(--cream)', rot: '-.5deg' },
  { n: '04', title: 'Max leverage only.', body: 'Grug have one life. Grug use it.', bg: 'var(--salmon)', rot: '1.5deg' },
];

export const PHASES = [
  { ph: 'PHASE 1', title: 'FIRE', status: 'DONE', bg: 'var(--ink)', fg: 'var(--cream)', items: [`Token launch on ${chain}`, 'LP burned, mint revoked', 'Grug Mode testnet'] },
  { ph: 'PHASE 2', title: 'WHEEL', status: 'NOW', bg: 'var(--orange)', fg: 'var(--ink)', items: ['Weekly Smart Grugs leaderboard', 'Rock points for stakers', 'CoinGecko and CMC listings'] },
  { ph: 'PHASE 3', title: 'MAMMOTH', status: 'NEXT', bg: 'var(--cream)', fg: 'var(--ink)', items: ['Season 1: Mammoth Hunt', 'Tribe vs tribe rounds', 'Grug Mode on mainnet'] },
  { ph: 'PHASE 4', title: 'MOON ROCK', status: 'LATER', bg: 'var(--cream)', fg: 'var(--ink)', items: ['Cave NFT badges for top grugs', 'Mobile app', 'Grug decide rest later'] },
];

export const SOCIAL_CTAS = [
  { label: 'FOLLOW ON X', href: siteConfig.socials.x, filled: true },
  { label: 'JOIN DISCORD', href: siteConfig.socials.discord, filled: false },
  { label: 'TELEGRAM', href: siteConfig.socials.telegram, filled: false },
];

export const FOOTER_LINKS = [
  { label: 'X', href: siteConfig.socials.x },
  { label: 'Discord', href: siteConfig.socials.discord },
  { label: 'Telegram', href: siteConfig.socials.telegram },
  { label: 'DexScreener', href: siteConfig.links.dexscreener },
  { label: 'Cave Docs', href: siteConfig.links.docs },
];

export const GRUG_LINES = {
  idle: 'Pick one. Grug believe in you.',
  waitUp: 'GRUG SAY UP. GRUG WAIT…',
  waitDown: 'GRUG SAY DOWN. GRUG WAIT…',
  win: ['GRUG WIN 10 ROCK. GRUG GENIUS.', 'LINE AGREE WITH GRUG. +10 ROCK.', 'BIG BRAIN MOVE. +10 ROCK.'],
  loss: ['GRUG LOSE 10 ROCK. GRUG BUY MORE.', 'LINE BETRAY GRUG. −10 ROCK.', 'ROCK GONE. GRUG STILL BULLISH.'],
  offline: 'CAVE SERVER ASLEEP. ROCKS SAFE. TRY AGAIN.',
  broke: 'NO ROCKS LEFT. NEW ROCKS NEXT WEEK.',
};
