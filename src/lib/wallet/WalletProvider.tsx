'use client';

import dynamic from 'next/dynamic';
import type { ReactNode } from 'react';
import { siteConfig } from '@/config/site';
import { MockWalletBridge } from './MockWalletBridge';

// Only the bridge for the configured chain is downloaded; the other SDK never ships.
const SolanaWalletBridge = dynamic(() => import('./SolanaWalletBridge').then((m) => m.SolanaWalletBridge));
const EvmWalletBridge = dynamic(() => import('./EvmWalletBridge').then((m) => m.EvmWalletBridge));

/** Picks the wallet stack from siteConfig: mock, Solana Wallet Adapter, or wagmi + RainbowKit. */
export function WalletProvider({ children }: { children: ReactNode }) {
  if (siteConfig.wallet.mode === 'mock') return <MockWalletBridge>{children}</MockWalletBridge>;
  if (siteConfig.token.chain === 'Solana') return <SolanaWalletBridge>{children}</SolanaWalletBridge>;
  return <EvmWalletBridge>{children}</EvmWalletBridge>;
}

export { shortAddress, useWallet } from './context';
