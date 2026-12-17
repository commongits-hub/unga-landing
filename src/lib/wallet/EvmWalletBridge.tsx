'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { connectorsForWallets, lightTheme, RainbowKitProvider, useConnectModal, type Theme } from '@rainbow-me/rainbowkit';
import { coinbaseWallet, injectedWallet, metaMaskWallet, rainbowWallet, walletConnectWallet } from '@rainbow-me/rainbowkit/wallets';
import '@rainbow-me/rainbowkit/styles.css';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createConfig, http, useAccount, useDisconnect, WagmiProvider } from 'wagmi';
import { base, mainnet } from 'wagmi/chains';
import { siteConfig } from '@/config/site';
import { WalletContext, type WalletStatus } from './context';

const { walletConnectProjectId: projectId } = siteConfig.wallet;

// Without a WalletConnect project id only extension wallets work, so only offer those.
const connectors = connectorsForWallets(
  projectId
    ? [{ groupName: 'Popular', wallets: [metaMaskWallet, coinbaseWallet, rainbowWallet, walletConnectWallet] }]
    : [{ groupName: 'Installed', wallets: [injectedWallet, coinbaseWallet] }],
  { appName: siteConfig.name, projectId: projectId || 'unset' },
);

const wagmiConfig =
  siteConfig.token.chain === 'Base'
    ? createConfig({ chains: [base], transports: { [base.id]: http() }, connectors, ssr: true })
    : createConfig({ chains: [mainnet], transports: { [mainnet.id]: http() }, connectors, ssr: true });

/** RainbowKit tokens mapped to the cave palette */
const base_ = lightTheme({ accentColor: '#c98a3e', accentColorForeground: '#2b211c', borderRadius: 'large', overlayBlur: 'small' });
const caveTheme: Theme = {
  ...base_,
  colors: {
    ...base_.colors,
    modalBackground: '#efe3c8',
    modalBorder: '#2b211c',
    modalText: '#2b211c',
    modalTextSecondary: '#6e5e4e',
    modalTextDim: '#a8977d',
    modalBackdrop: 'rgba(43,33,28,.55)',
    actionButtonBorder: '#2b211c',
    actionButtonSecondaryBackground: '#d8c4a0',
    closeButton: '#2b211c',
    closeButtonBackground: '#d8c4a0',
    generalBorder: '#2b211c',
    generalBorderDim: '#b9a98a',
    menuItemBackground: '#d8c4a0',
    profileForeground: '#efe3c8',
    selectedOptionBorder: '#2b211c',
    connectButtonBackground: '#c98a3e',
    connectButtonText: '#2b211c',
  },
  fonts: { body: 'var(--font-rubik), Rubik, system-ui, sans-serif' },
  shadows: { ...base_.shadows, dialog: '8px 8px 0 #2b211c', selectedOption: '3px 3px 0 #2b211c', selectedWallet: '3px 3px 0 #2b211c' },
};

function Bridge({ children }: { children: ReactNode }) {
  const { address, status: s, connector } = useAccount();
  const { openConnectModal } = useConnectModal();
  const { disconnect } = useDisconnect();

  const status: WalletStatus = s === 'connected' ? 'connected' : s === 'connecting' || s === 'reconnecting' ? 'connecting' : 'disconnected';

  const value = useMemo(
    () => ({
      chain: siteConfig.token.chain,
      status,
      address: address ?? null,
      walletName: connector?.name ?? null,
      connect: () => openConnectModal?.(),
      disconnect: () => disconnect(),
    }),
    [status, address, connector, openConnectModal, disconnect],
  );
  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

/** wagmi + RainbowKit for Base / Ethereum. */
export function EvmWalletBridge({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider theme={caveTheme} modalSize="compact" locale="en-US" appInfo={{ appName: siteConfig.name }}>
          <Bridge>{children}</Bridge>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
