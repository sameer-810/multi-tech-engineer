import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { QuoteForm } from '@/components/QuoteForm';
import { quote } from '@/data/pages';

export const metadata: Metadata = { title: 'Get a Quote | Multi-Tech Engineers' };

export default function QuotePage() {
  return (
    <main>
      <PageHead title={quote.title} model="unit" />
      <section className="px-6 py-16 lg:px-18 lg:py-24"><QuoteForm /></section>
    </main>
  );
}
