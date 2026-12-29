'use client';

import type { ComponentType } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { facilities, hero, products, quoteLink, windmill } from '@/data/home';
import { copy, Pinned, swap } from './Pinned';
import type { SceneProps } from './three/Stage';

const HeroScene = dynamic(() => import('./three/HeroScene'), { ssr: false });
const ProductsScene = dynamic(() => import('./three/ProductsScene'), { ssr: false });
const AssemblyScene = dynamic(() => import('./three/AssemblyScene'), { ssr: false });
const WorkshopScene = dynamic(() => import('./three/WorkshopScene'), { ssr: false });

export function HeroSection() {
  return (
    <Pinned id="top" screens={2} scene={HeroScene} tone="bg-night text-white">
      {(step) => (
        <div className={`${copy} top-28 bottom-auto lg:max-w-[33vw] xl:max-w-[38vw] ${swap(step < 1)}`}>
          <h1 className="title text-[clamp(2.4rem,4.7vw,5.2rem)]">{hero.welcome}</h1>
          <p className="mt-5 max-w-lg text-lg text-leaf lg:mt-7 lg:text-2xl">{hero.line}</p>
          <Link href={quoteLink.href} className={`btn mt-6 lg:mt-9 ${step < 1 ? 'pointer-events-auto' : ''}`}>{quoteLink.label}</Link>
        </div>
      )}
    </Pinned>
  );
}

export function ProductsSection() {
  return (
    <Pinned id="products" screens={7} scene={ProductsScene} tone="bg-night text-white">
      {(step) => (
        <div className={`${copy} lg:max-w-[36vw]`}>
          <h2 className="title text-[clamp(2.2rem,5vw,4.75rem)]">{products.title}</h2>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-mint lg:mt-7 lg:text-lg">{products.text}</p>
          <div aria-hidden="true" className="mt-5 flex gap-2 lg:mt-9">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i === step ? 'w-12 bg-flame' : 'w-6 bg-leaf/35'}`} />
            ))}
          </div>
        </div>
      )}
    </Pinned>
  );
}

export function AssemblySection() {
  return (
    <Pinned id="services" screens={6} scene={AssemblyScene} tone="bg-night text-ink">
      {(step) => (
        <div className={`${copy} lg:max-w-[40vw] ${swap(step >= 8)}`}>
          <h2 className="title text-[clamp(2rem,4.4vw,4.4rem)]">{windmill.title}</h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed lg:mt-7 lg:text-2xl">{windmill.text}</p>
        </div>
      )}
    </Pinned>
  );
}

interface WorkshopProps {
  scene?: ComponentType<SceneProps>;
  machines?: ReadonlyArray<{ name: string; text: string }>;
  /** The Facilities page opens with this section, so its title is the page heading there. */
  heading?: 'h1' | 'h2';
}

export function WorkshopSection({ scene = WorkshopScene, machines = facilities.machines, heading: Heading = 'h2' }: WorkshopProps) {
  return (
    <Pinned id="facilities" screens={machines.length + 2} scene={scene} tone="bg-[#cfeadb] text-ink">
      {(step) => (
        <>
          <div className={`absolute inset-x-6 top-24 lg:inset-x-18 lg:top-32 lg:grid lg:grid-cols-2 lg:gap-14 ${swap(step === 0)}`}>
            <Heading className="title text-[clamp(2rem,4.2vw,4.2rem)]">{facilities.title}</Heading>
            <p className="mt-4 text-base leading-relaxed lg:mt-2 lg:text-lg">{facilities.text}</p>
          </div>
          {machines.map((machine, i) => (
            <div key={machine.name} className={`${copy} lg:max-w-[34vw] ${swap(step === i + 1)}`}>
              <h3 className="title text-[clamp(2rem,4.4vw,4.4rem)]">{machine.name}</h3>
              <p className="mt-4 text-[0.95rem] leading-relaxed lg:mt-6 lg:text-xl lg:leading-relaxed">{machine.text}</p>
            </div>
          ))}
        </>
      )}
    </Pinned>
  );
}
