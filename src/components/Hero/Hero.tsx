import ui from '@/styles/ui.module.css';
import { ContractBar } from '../ContractBar/ContractBar';
import { Caveman } from './Caveman';
import styles from './Hero.module.css';

export function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.copy}>
        <span className={styles.badge}>ROCK SOLID SINCE 10,000 BC</span>
        <h1 className={styles.title}>
          BUY HIGH.
          <br />
          SELL LOW.
          <br />
          <span className={styles.accent}>REPEAT.</span>
        </h1>
        <p className={styles.lede}>
          Trade like it&apos;s 10,000 BC. Pick up or down, wait five heartbeats, and keep the rock if you guessed right.
        </p>
        <div className={styles.ctas}>
          <a href="#grug" className={`${ui.lift} ${styles.cta} ${styles.ctaDark}`}>
            TRY GRUG MODE
          </a>
          <a href="#buy" className={`${ui.lift} ${styles.cta} ${styles.ctaOutline}`}>
            BUY $ROCK
          </a>
        </div>
        <ContractBar />
      </div>

      <div className={styles.art}>
        <div className={styles.blob}>
          <Caveman className={styles.man} />
        </div>
        <div className={styles.quote}>
          &quot;me see red candle. me buy more.&quot; <span className={styles.quoteBy}>— Grug, down 94%</span>
        </div>
      </div>
    </section>
  );
}
