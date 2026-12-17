'use client';

import { useCallback, useMemo, type ReactNode } from 'react';
import type { WalletError } from '@solana/wallet-adapter-base';
import { ConnectionProvider, WalletProvider, useWallet as useSolanaWallet } from '@solana/wallet-adapter-react';
import { WalletModalProvider, useWalletModal } from '@solana/wallet-adapter-react-ui';
import { PhantomWalletAdapter } from '@solana/wallet-adapter-phantom';
import { clusterApiUrl } from '@solana/web3.js';
import '@solana/wallet-adapter-react-ui/styles.css';
import '@/styles/wallet-modal.css';
import { siteConfig } from '@/config/site';
import { WalletContext, type WalletStatus } from './context';

const endpoint = siteConfig.wallet.solanaRpcUrl || clusterApiUrl('mainnet-beta');

function Bridge({ children }: { children: ReactNode }) {
  const { publicKey, connected, connecting, disconnecting, wallet, disconnect } = useSolanaWallet();
  const { setVisible } = useWalletModal();

  const connect = useCallback(() => setVisible(true), [setVisible]);
  const onDisconnect = useCallback(() => {
    disconnect().catch(() => {});
  }, [disconnect]);

  const status: WalletStatus = connected && publicKey ? 'connected' : connecting || disconnecting ? 'connecting' : 'disconnected';

  const value = useMemo(
    () => ({
      chain: siteConfig.token.chain,
      status,
      address: publicKey?.toBase58() ?? null,
      walletName: wallet?.adapter.name ?? null,
      connect,
      disconnect: onDisconnect,
    }),
    [status, publicKey, wallet, connect, onDisconnect],
  );
  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

/**
 * Solana Wallet Adapter. Wallet Standard auto-detects installed wallets (Phantom, Solflare, Backpack…).
 * Phantom is also listed explicitly so people with no wallet get an install link instead of an empty picker;
 * when Phantom is installed the adapter dedupes it with the Standard one.
 */
export function SolanaWalletBridge({ children }: { children: ReactNode }) {
  const wallets = useMemo(() => [new PhantomWalletAdapter()], []);
  const onError = useCallback((e: WalletError) => {
    // User closed the popup / rejected: nothing to show beyond returning to "CONNECT CLUB".
    console.warn('[wallet]', e.name, e.message);
  }, []);

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect onError={onError}>
        <WalletModalProvider>
          <Bridge>{children}</Bridge>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}
