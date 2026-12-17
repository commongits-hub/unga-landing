import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Rubik, Rubik_Dirt } from 'next/font/google';
import { siteConfig } from '@/config/site';
import { WalletProvider } from '@/lib/wallet/WalletProvider';
import './globals.css';

// adjustFontFallback off: glyphs Rubik Dirt lacks (▲ ▼ …) must fall back to plain sans-serif, as in the design reference.
const dirt = Rubik_Dirt({ weight: '400', subsets: ['latin'], variable: '--font-dirt', display: 'swap', adjustFontFallback: false, fallback: ['sans-serif'] });
const rubik = Rubik({ weight: ['400', '500', '700', '900'], subsets: ['latin'], variable: '--font-rubik', display: 'swap' });
const mono = JetBrains_Mono({ weight: '500', subsets: ['latin'], variable: '--font-jetbrains', display: 'swap' });

export const metadata: Metadata = {
  title: siteConfig.name,
  description: `${siteConfig.symbol} — buy high, sell low, repeat. A caveman meme token.`,
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#e2d1b0',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dirt.variable} ${rubik.variable} ${mono.variable}`}>
      <body>
        <WalletProvider>{children}</WalletProvider>
      </body>
    </html>
  );
}
