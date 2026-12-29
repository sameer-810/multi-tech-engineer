import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import AutoScroll from '@/components/AutoScroll';
import { Footer, Header } from '@/components/SiteChrome';
import { about } from '@/data/home';
import './globals.css';

const archivo = localFont({
  src: './fonts/archivo.woff2',
  variable: '--font-archivo',
  weight: '100 900',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
});

export const metadata: Metadata = {
  title: 'Multi-Tech Engineers',
  description: about.lead.split('. ')[0] + '.',
  icons: '/images/logo.png',
};

export const viewport: Viewport = { themeColor: '#ffffff' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={archivo.variable}>
      <body className="bg-white font-sans text-body antialiased">
        <Header />
        {children}
        <Footer />
        <AutoScroll />
      </body>
    </html>
  );
}
