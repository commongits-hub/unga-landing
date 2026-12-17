import { BUY_LINKS, STEPS } from '@/content/landing';
import ui from '@/styles/ui.module.css';
import { GrugFace } from '../GrugFace/GrugFace';
import styles from './HowToBuy.module.css';

export function HowToBuy() {
  return (
    <section id="buy" className={`${ui.section} ${ui.stack}`}>
      <div className={styles.head}>
        <h2 className={ui.h2}>HOW TO GET ROCK</h2>
        <div className={styles.links}>
          <GrugFace kind="huh" seed={7} className={styles.huh} />
          {BUY_LINKS.map((l) => (
            <a key={l.label} href={l.href} className={`${ui.lift} ${styles.link} ${l.variant === 'dark' ? styles.dark : styles.light}`}>
              {l.label}
            </a>
          ))}
        </div>
      </div>
      <div className={`${ui.grid4} ${styles.steps}`}>
        {STEPS.map((s) => (
          <div key={s.n} className={styles.step}>
            <span className={styles.num}>{s.n}</span>
            <span className={styles.stepTitle}>{s.title}</span>
            <span className={styles.stepBody}>{s.body}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
