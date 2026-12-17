import { PHASES } from '@/content/landing';
import ui from '@/styles/ui.module.css';
import styles from './CaveMap.module.css';

export function CaveMap() {
  return (
    <section id="map" className={`${ui.section} ${ui.stack}`}>
      <h2 className={ui.h2}>CAVE MAP</h2>
      <div className={`${ui.grid4} ${styles.grid}`}>
        {PHASES.map((p) => (
          <div key={p.ph} className={styles.card} style={{ background: p.bg, color: p.fg }}>
            <div className={styles.top}>
              <span className={styles.phase}>{p.ph}</span>
              <span className={styles.status}>{p.status}</span>
            </div>
            <span className={styles.title}>{p.title}</span>
            {p.items.map((it) => (
              <span key={it} className={styles.item}>
                — {it}
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
