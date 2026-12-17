import { SOCIAL_CTAS } from '@/content/landing';
import ui from '@/styles/ui.module.css';
import styles from './JoinTribe.module.css';

export function JoinTribe() {
  return (
    <section className={styles.section}>
      <div className={styles.card}>
        <h2 className={styles.title}>JOIN TRIBE</h2>
        <p className={styles.body}>
          Season 1 rewards, testnet rocks and new Grug Mode rounds are announced on X and Discord first.
        </p>
        <div className={styles.ctas}>
          {SOCIAL_CTAS.map((c) => (
            <a key={c.label} href={c.href} className={`${ui.lift} ${ui.onDark} ${styles.cta} ${c.filled ? styles.filled : styles.ghost}`}>
              {c.label}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
