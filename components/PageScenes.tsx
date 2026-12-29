'use client';

import dynamic from 'next/dynamic';
import { machines, services } from '@/data/pages';
import { WorkshopSection } from './HomeScenes';
import { copy, Pinned, swap } from './Pinned';

const ServicesScene = dynamic(() => import('./three/ServicesScene'), { ssr: false });
const FacilitiesScene = dynamic(() => import('./three/FacilitiesScene'), { ssr: false });

export function ServicesShow() {
  return (
    <Pinned screens={5} scene={ServicesScene} tone="bg-night text-white">
      {(step) => services.items.map((item, i) => (
        <div key={item.name} className={`${copy} lg:max-w-[36vw] ${swap(step === i)}`}>
          <h2 className="title text-[clamp(2rem,4.2vw,4.2rem)]">{item.name}</h2>
          <p className="mt-4 text-lg leading-relaxed text-mint lg:mt-7 lg:text-2xl lg:leading-relaxed">{item.text}</p>
        </div>
      ))}
    </Pinned>
  );
}

export function FacilitiesShow() {
  return <WorkshopSection scene={FacilitiesScene} machines={machines} heading="h1" />;
}
