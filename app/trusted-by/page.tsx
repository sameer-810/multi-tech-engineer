import type { Metadata } from 'next';
import { ClientLogos } from '@/components/ClientLogos';
import { PageHead } from '@/components/PageHead';
import { trusted } from '@/data/pages';

export const metadata: Metadata = { title: 'Trusted by | Multi-Tech Engineers', description: trusted.text.split('. ')[0] + '.' };

export default function TrustedByPage() {
  return (
    <main>
      <PageHead title={trusted.title} text={trusted.text} model="logos" />
      <section className="px-6 py-16 lg:px-18 lg:py-24"><ClientLogos large /></section>
    </main>
  );
}
