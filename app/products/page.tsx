import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { Photos } from '@/components/Photos';
import { products } from '@/data/home';
import { gallery } from '@/data/pages';

export const metadata: Metadata = { title: 'Products | Multi-Tech Engineers', description: products.text.split('. ')[0] + '.' };

export default function ProductsPage() {
  return (
    <main>
      <PageHead title={products.title} text={products.text} model="products" />
      <section className="px-6 py-16 lg:px-18 lg:py-24"><Photos photos={gallery} title={products.title} row={18} loose /></section>
    </main>
  );
}
