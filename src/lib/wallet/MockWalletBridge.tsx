'use client';

import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { siteConfig } from '@/config/site';
import { WalletContext, type WalletStatus } from './context';

const MOCK_ADDRESS = 'GRuG1111mockWa11etAddre55xxxxxxxxxxxxxxxROCK';

/** No SDK: pretends to connect after 600ms. Enable with NEXT_PUBLIC_WALLET_MODE=mock. */
export function MockWalletBridge({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<WalletStatus>('disconnected');

  const connect = useCallback(() => {
    setStatus('connecting');
    setTimeout(() => setStatus('connected'), 600);
  }, []);
  const disconnect = useCallback(() => setStatus('disconnected'), []);

  const value = useMemo(
    () => ({
      chain: siteConfig.token.chain,
      status,
      address: status === 'connected' ? MOCK_ADDRESS : null,
      walletName: status === 'connected' ? 'Mock Wallet' : null,
      connect,
      disconnect,
    }),
    [status, connect, disconnect],
  );
  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}
