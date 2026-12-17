'use client';

import { useEffect, useState } from 'react';
import { siteConfig } from '@/config/site';
import { NAV } from '@/content/landing';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { GrugFace } from '../GrugFace/GrugFace';
import { WalletButton } from './WalletButton';
import styles from './SiteHeader.module.css';

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoHover, setLogoHover] = useState(false);
  const wide = useMediaQuery('(min-width: 960px)', true);

  // The dropdown only exists below 960px.
  useEffect(() => {
    if (wide) setMenuOpen(false);
  }, [wide]);

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <a href="#" className={styles.brand} onMouseEnter={() => setLogoHover(true)} onMouseLeave={() => setLogoHover(false)}>
          <GrugFace kind="logo" seed={2} shocked={logoHover} className={styles.logo} />
          <span className={styles.wordmark}>{siteConfig.name}</span>
        </a>

        <nav className={styles.pills} aria-label="Sections">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className={styles.pill}>
              <span className={styles.no}>{n.no}</span>
              {n.label}
            </a>
          ))}
        </nav>

        <div className={styles.actions}>
          <WalletButton />
          <button
            type="button"
            className={styles.toggle}
            aria-label="Menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className={styles.menu} aria-label="Sections">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className={styles.menuItem} onClick={() => setMenuOpen(false)}>
              <span className={styles.menuNo}>{n.no}</span>
              {n.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
