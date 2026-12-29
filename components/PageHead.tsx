'use client';

import { useRef } from 'react';
import dynamic from 'next/dynamic';
import { useStill } from './Pinned';
import { Stripes } from './SiteChrome';
import type { HeadModel } from './three/HeadScene';

const HeadScene = dynamic(() => import('./three/HeadScene'), { ssr: false });

/** Opening of every inner page: title and text beside a live 3D model. */
export function PageHead({ title, text, model }: { title: string; text?: string; model: HeadModel }) {
  const section = useRef<HTMLElement>(null);
  const still = useStill();
  return (
    <>
      <section ref={section} className="grid bg-night pt-16 text-white lg:min-h-[88svh] lg:grid-cols-[1fr_1.1fr] lg:pt-20">
        <div className="px-6 pt-10 lg:self-center lg:py-16 lg:pr-0 lg:pl-18">
          <h1 className="title text-[clamp(2.4rem,5vw,5.2rem)]">{title}</h1>
          {text && <p className="mt-5 text-[0.95rem] leading-relaxed text-mint lg:mt-8 lg:text-lg lg:leading-relaxed">{text}</p>}
        </div>
        <div className="relative h-[46svh] lg:h-auto"><HeadScene section={section} still={still} model={model} /></div>
      </section>
      <Stripes className="text-night" />
    </>
  );
}
