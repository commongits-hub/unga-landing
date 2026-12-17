'use client';

import { createContext, useContext } from 'react';
import type { ChainName } from '@/config/site';

export type WalletStatus = 'disconnected' | 'connecting' | 'connected';

/**
 * The one shape the UI talks to. Each bridge (Solana / EVM / mock) maps its library onto this,
 * so components never import a wallet SDK directly.
 */
export interface WalletState {
  chain: ChainName;
  status: WalletStatus;
  address: string | null;
  /** e.g. "Phantom", "MetaMask" */
  walletName: string | null;
  /** Opens the wallet picker */
  connect: () => void;
  disconnect: () => void;
}

export const WalletContext = createContext<WalletState | null>(null);

export function useWallet(): WalletState {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used inside <WalletProvider>');
  return ctx;
}

export { shortAddress } from '@/lib/format';
