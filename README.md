# UNGA ($ROCK) landing

**Live site:** https://commongits-hub.github.io/unga-landing/

Next.js (App Router) + React + TypeScript + CSS Modules. Hand-drawn graphics use rough.js 4.6.6.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build
npm run icons      # re-export favicon / apple icon / PNGs from the rough.js face
```

## Where things live

| What | File |
| --- | --- |
| Contract address, chain, DEX/chart links, socials, effect toggles, API base | `src/config/site.ts` (the only per-deploy file) |
| Chain → DEX / wallet / native coin presets | `CHAIN_PRESETS` in `src/config/site.ts` |
| Marketing copy (steps, rules, roadmap, tokenomics, Grug lines) | `src/content/landing.ts` |
| Design tokens (colors, fonts, spacing) | `src/app/globals.css` `:root` |
| Shared button lift / section / 4-col grid | `src/styles/ui.module.css` |
| rough.js drawings (caveman, faces, peek, cave art) | `src/draw/*` |
| Animation + effects logic (ex-`ugaman.js` / `cave-fx.js`) | `src/hooks/useUgamanAnimation.ts`, `useCursorTrail.ts`, `useGrugGame.ts`, `useSelectionGuard.ts`; `src/components/effects/*` |

## Data / API

Three modes, set with `NEXT_PUBLIC_API_MODE` (see `.env.example`):

| Mode | Ticker | Grug Mode line | Bets settled by | Leaderboard |
| --- | --- | --- | --- | --- |
| `live` (default) | server → CoinGecko + DexScreener, cached 60s; browser polls `/api/ticker` | Coinbase BTC-USD WebSocket | **server** (`/api/grug/*`) at the server's price | real weekly board from the store |
| `static` (`npm run export`) | browser → CoinGecko + DexScreener directly | Coinbase WebSocket, mock line if blocked | browser | seed board |
| `mock` | fixed values | random walk | browser | seed board |

Routes (`src/app/api`, logic in `src/server`):

- `GET /api/ticker` → `TickerItem[]`. Symbols and sources are in `siteConfig.ticker`. `$ROCK` reads the contract's most liquid DexScreener pool and shows 0% until a pool exists. A failed source keeps its mock value.
- `GET /api/leaderboard?limit=5` → `LeaderboardRow[]` for this ISO week (UTC), ranked by rocks. Returns `[]` until someone plays, and the page then shows the seed board.
- `GET /api/grug/me?player=` → `{ stats, openBet }`.
- `POST /api/grug/bets {player, dir}` → `{ bet, stats }`. The entry is the server's Coinbase price at that moment.
- `POST /api/grug/bets/:id/settle {player}` → `{ won, entry, exit, stats }`. Calling early gets `425` with `retryAfterMs`. A per-player lock stops double settles. A bet left open (tab closed) settles when the next bet is placed.
- Players: the connected wallet address, or an anonymous id kept in localStorage. Everyone restarts at 100 rocks every Monday (UTC).
- Storage: in-memory by default, which resets on restart and works on one instance only. Set `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` for Redis, which serverless deploys need.
- Line source: `siteConfig.grug.product` (any Coinbase Exchange product). The chart and settlement use the same source.

Known gaps:

- Wallet ownership isn't verified. Anyone can submit someone else's address, so a sign-message check is needed before the board means anything.
- The exit price is read when the settle call arrives (≈5.0–5.3s), not at exactly 5.000s.
- `static` mode can't hold a shared board, since there is no server. The `export` build drops `route.ts` files via `pageExtensions`.

## Wallet connection

"CONNECT CLUB" is wired to a real wallet stack picked from `siteConfig.token.chain`:

| Chain | Stack | Notes |
| --- | --- | --- |
| Solana | Solana Wallet Adapter (`SolanaWalletBridge.tsx`) | Wallet Standard auto-detects Phantom, Solflare, Backpack…; Phantom is always listed so people without a wallet get an install link. RPC: `NEXT_PUBLIC_SOLANA_RPC_URL` (defaults to public mainnet-beta). |
| Base / Ethereum | wagmi 2 + RainbowKit 2 (`EvmWalletBridge.tsx`) | Without `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` only extension wallets (injected, Coinbase) are offered; add a Reown project id to enable MetaMask mobile / QR. |
| any | Mock (`MockWalletBridge.tsx`) | `NEXT_PUBLIC_WALLET_MODE=mock` — fake address, no extension needed. |

- UI only talks to `useWallet()` from `src/lib/wallet/context.ts` (`status`, `address`, `walletName`, `connect`, `disconnect`), never to an SDK.
- Only the configured chain's SDK is downloaded (`next/dynamic` per bridge).
- Connected state shows the short address; clicking it opens an account menu (copy address / LEAVE CLUB).
- Both pickers are themed to the cave palette (`src/styles/wallet-modal.css`, `caveTheme` in `EvmWalletBridge.tsx`).
- `@base-org/account` is aliased to a stub in `next.config.ts`: RainbowKit's connector bundle imports it, and its SDK pulls optional x402 packages that don't resolve. Remove the alias if you ever want the Base Account smart-wallet connector.
- Versions: wagmi is pinned to v2 (RainbowKit 2 doesn't support wagmi 3 yet); Solana adapter pins `@solana/web3.js` to v1.

## Notes vs. the HTML prototype

- Section order follows the handoff README (Grug Mode → How to Buy → $ROCK → Rules → Smart Grugs → Cave Map), which also matches the nav. The prototype HTML had Rules and Smart Grugs before How to Buy.
- Responsive rules are pure CSS media queries (no JS width state), so there's no layout flash on load.
- Contract address is always shown shortened (`first6…last6`), not only below 520px; the full address is in the tooltip, aria-label and COPY.
- Ticker repeats the list 4× per half so wide screens never show a gap; duration scales to 120s so the scroll speed matches the handoff's 30s per list. Its `@keyframes` live in `Ticker.module.css` (CSS Modules renames the animation name, so a global keyframe never matched).
- Logo uses the README crop `128 72 172 176`.
- Cave-wall parallax uses the README factor `scrollY × 0.06` (prototype code had 0.05).
- Button hover lift is wrapped in `@media (hover: hover)` so it doesn't stick after a tap on touch screens, and disabled Grug buttons don't lift.
- Rubik Dirt is loaded with `adjustFontFallback: false` so glyphs it lacks (▲ ▼) fall back to plain sans-serif, same as the reference.

## GitHub Pages

`.github/workflows/pages.yml` builds the static export (`npm run export`: mock wallet, `static` API mode) on every push to `main` and deploys it to GitHub Pages under `/<repo-name>` (`PAGES_BASE_PATH`). Server routes (`/api/*`) don't exist there; deploy to a Node host (e.g. Vercel) for live-mode bets and the shared leaderboard.
