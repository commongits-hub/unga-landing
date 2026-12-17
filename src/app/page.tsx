import { CaveMap } from '@/components/CaveMap/CaveMap';
import { PageEffects } from '@/components/effects/PageEffects';
import { GrugMode } from '@/components/GrugMode/GrugMode';
import { Hero } from '@/components/Hero/Hero';
import { HowToBuy } from '@/components/HowToBuy/HowToBuy';
import { JoinTribe } from '@/components/JoinTribe/JoinTribe';
import { RockRules } from '@/components/RockRules/RockRules';
import { RockSection } from '@/components/RockSection/RockSection';
import { SiteFooter } from '@/components/SiteFooter/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader/SiteHeader';
import { SmartGrugs } from '@/components/SmartGrugs/SmartGrugs';
import { Ticker } from '@/components/Ticker/Ticker';
import { getLeaderboard, getTicker } from '@/server/landing';
import styles from './page.module.css';

/** Live mode: re-render at most once a minute with fresh ticker + leaderboard (the browser also polls both). */
export const revalidate = 60;

export default async function Page() {
  const [ticker, leaderboard] = await Promise.all([getTicker(), getLeaderboard()]);

  return (
    <>
      <PageEffects />
      <div className={styles.shell}>
        <SiteHeader />
        <Ticker items={ticker} />
        <main>
          <Hero />
          <GrugMode />
          <HowToBuy />
          <RockSection />
          <RockRules />
          <SmartGrugs rows={leaderboard} />
          <CaveMap />
          <JoinTribe />
        </main>
        <SiteFooter />
      </div>
    </>
  );
}
