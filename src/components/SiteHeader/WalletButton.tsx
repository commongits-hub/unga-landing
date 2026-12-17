'use client';

import { useEffect, useRef, useState } from 'react';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { shortAddress, useWallet } from '@/lib/wallet/WalletProvider';
import ui from '@/styles/ui.module.css';
import styles from './SiteHeader.module.css';

/**
 * "CONNECT CLUB" → opens the chain's wallet picker.
 * Once connected it shows the short address and opens a small account menu (copy / disconnect).
 */
export function WalletButton() {
  const wallet = useWallet();
  const [open, setOpen] = useState(false);
  const { copied, copy } = useCopyToClipboard();
  const wrap = useRef<HTMLDivElement>(null);
  const connected = wallet.status === 'connected' && !!wallet.address;

  // Close on outside click / Escape, and whenever the wallet drops.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  useEffect(() => {
    if (!connected) setOpen(false);
  }, [connected]);

  const label = connected ? shortAddress(wallet.address!) : wallet.status === 'connecting' ? 'CONNECTING…' : 'CONNECT CLUB';

  return (
    <div ref={wrap} className={styles.walletWrap}>
      <button
        type="button"
        className={`${ui.lift} ${styles.connect} ${connected ? styles.connected : ''}`}
        onClick={connected ? () => setOpen((v) => !v) : wallet.connect}
        disabled={wallet.status === 'connecting'}
        aria-haspopup={connected ? 'menu' : undefined}
        aria-expanded={connected ? open : undefined}
      >
        {connected && <span className={styles.liveDot} aria-hidden="true" />}
        {label}
      </button>

      {open && connected && (
        <div className={styles.account} role="menu">
          <span className={styles.accountLabel}>
            {wallet.walletName ?? 'WALLET'} · {wallet.chain.toUpperCase()}
          </span>
          <span className={styles.accountAddr} title={wallet.address!}>
            {shortAddress(wallet.address!, 6, 6)}
          </span>
          <button type="button" role="menuitem" className={styles.accountItem} onClick={() => copy(wallet.address!)}>
            {copied ? 'COPIED' : 'COPY ADDRESS'}
          </button>
          <button
            type="button"
            role="menuitem"
            className={`${styles.accountItem} ${styles.accountDanger}`}
            onClick={() => {
              setOpen(false);
              wallet.disconnect();
            }}
          >
            LEAVE CLUB
          </button>
        </div>
      )}
    </div>
  );
}
