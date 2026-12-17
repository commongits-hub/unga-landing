'use client';

import { siteConfig } from '@/config/site';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import ui from '@/styles/ui.module.css';
import styles from './ContractBar.module.css';

export function ContractBar({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const { contractAddress: ca, chain } = siteConfig.token;
  const { copied, copy } = useCopyToClipboard();
  const short = `${ca.slice(0, 6)}…${ca.slice(-6)}`;

  return (
    <div className={`${styles.bar} ${tone === 'dark' ? styles.dark : ''}`}>
      <div className={styles.text}>
        <span className={styles.label}>
          <span>CONTRACT ADDRESS</span>
          <span className={styles.dot} />
          <span>{chain.toUpperCase()}</span>
        </span>
        {/* Always shortened for looks; the full address is in the tooltip, screen-reader label and COPY. */}
        <span className={styles.addr} title={ca} aria-label={ca}>
          {short}
        </span>
      </div>
      <button
        type="button"
        className={`${ui.lift} ${styles.copy} ${copied ? styles.copied : ''}`}
        onClick={() => copy(ca)}
        aria-live="polite"
      >
        {copied ? 'COPIED' : 'COPY'}
      </button>
    </div>
  );
}
