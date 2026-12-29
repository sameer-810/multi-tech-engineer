import type { Metadata } from 'next';
import { FacilitiesShow } from '@/components/PageScenes';
import { Photos } from '@/components/Photos';
import { Stripes } from '@/components/SiteChrome';
import { facilities } from '@/data/home';
import { machinePhotos } from '@/data/pages';

export const metadata: Metadata = { title: 'Facilities | Multi-Tech Engineers', description: facilities.text.split('. ')[0] + '.' };

export default function FacilitiesPage() {
  return (
    <main>
      <FacilitiesShow />
      <Stripes className="text-[#cfeadb]" />
      <section className="px-6 py-16 lg:px-18 lg:py-24"><Photos photos={machinePhotos} title={facilities.title} row={15} /></section>
    </main>
  );
}
