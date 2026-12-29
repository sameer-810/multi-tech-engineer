import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { ServicesShow } from '@/components/PageScenes';
import { Photos } from '@/components/Photos';
import { Stripes } from '@/components/SiteChrome';
import { products } from '@/data/home';
import { servicePhotos, serviceProducts, services } from '@/data/pages';

export const metadata: Metadata = { title: 'Services | Multi-Tech Engineers', description: services.text.split('. ')[0] + '.' };

export default function ServicesPage() {
  return (
    <main>
      <PageHead title={services.title} text={services.text} model="gears" />
      <div className="h-12" />
      <ServicesShow />
      <Stripes className="text-night" />
      <section className="px-6 pt-16 lg:px-18 lg:pt-24"><Photos photos={servicePhotos} title={services.title} row={12.5} /></section>
      <section className="px-6 py-20 lg:px-18 lg:py-26">
        <h2 className="title mb-10 text-[clamp(2rem,3.8vw,3.4rem)] text-ink">{products.title}</h2>
        <Photos photos={serviceProducts} title={products.title} row={12.5} />
      </section>
    </main>
  );
}
