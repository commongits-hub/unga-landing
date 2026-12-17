import { FOOTER_LINKS } from '@/content/landing';
import styles from './SiteFooter.module.css';

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.legal}>
        <span>© 10,000 BC Unga Labs. Grug not responsible for Grug decisions.</span>
        <span className={styles.disclaimer}>
          $ROCK is a meme token with no intrinsic value or expectation of financial return. Grug Mode runs on testnet rocks only.
        </span>
      </div>
      <nav className={styles.links} aria-label="Footer">
        {FOOTER_LINKS.map((l) => (
          <a key={l.label} href={l.href}>
            {l.label}
          </a>
        ))}
      </nav>
    </footer>
  );
}
