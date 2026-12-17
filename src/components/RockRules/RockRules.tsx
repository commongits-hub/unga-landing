import { RULES } from '@/content/landing';
import ui from '@/styles/ui.module.css';
import styles from './RockRules.module.css';

export function RockRules() {
  return (
    <section id="rules" className={`${ui.section} ${ui.stack}`}>
      <h2 className={ui.h2}>ROCK RULES</h2>
      <div className={`${ui.grid4} ${styles.grid}`}>
        {RULES.map((r) => (
          <div key={r.n} className={styles.card} style={{ background: r.bg, transform: `rotate(${r.rot})` }}>
            <span className={styles.n}>{r.n}</span>
            <span className={styles.title}>{r.title}</span>
            <span className={styles.body}>{r.body}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
