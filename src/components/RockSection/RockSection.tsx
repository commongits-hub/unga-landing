import { FACTS, TOKENOMICS } from '@/content/landing';
import ui from '@/styles/ui.module.css';
import { ContractBar } from '../ContractBar/ContractBar';
import styles from './RockSection.module.css';

export function RockSection() {
  return (
    <section id="rock" className={ui.section}>
      <div className={styles.card}>
        <div className={styles.left}>
          <h2 className={ui.h2}>$ROCK</h2>
          <p className={styles.body}>
            It is a rock. It does nothing. That is why it cannot rug. Stake rocks to get points. Points become more rocks.
          </p>
          <ContractBar tone="dark" />
          <div className={styles.facts}>
            {FACTS.map((f) => (
              <div key={f.k} className={styles.fact}>
                <span className={styles.factKey}>{f.k}</span>
                <span className={styles.factValue}>{f.v}</span>
              </div>
            ))}
          </div>
        </div>
        <div className={styles.tokenomics}>
          {TOKENOMICS.map((t) => (
            <div key={t.k} className={styles.tile}>
              <span className={styles.tileKey}>{t.k}</span>
              <span className={styles.tileValue}>{t.v}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
