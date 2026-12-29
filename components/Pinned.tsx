'use client';

import { useRef, useState, useSyncExternalStore, type ComponentType, type ReactNode } from 'react';
import type { SceneProps } from './three/Stage';

const QUERY = '(prefers-reduced-motion: reduce)';
const watchMotion = (notify: () => void): (() => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
};

/** True when the visitor's device asks for less motion. */
export const useStill = (): boolean => useSyncExternalStore(watchMotion, () => window.matchMedia(QUERY).matches, () => false);

interface PinnedProps {
  id?: string;
  /** Section height in screens; the scene stays pinned while it scrolls past. */
  screens: number;
  scene: ComponentType<SceneProps>;
  tone: string;
  children: (step: number) => ReactNode;
}

export function Pinned({ id, screens, scene: Scene, tone, children }: PinnedProps) {
  const section = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const still = useStill();
  return (
    <section id={id} ref={section} className={tone} style={{ height: `${screens * 100}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden">
        <Scene section={section} still={still} onStep={setStep} />
        {children(step)}
      </div>
    </section>
  );
}

/** Text block: foot of the screen on phones, left middle on wide screens. */
export const copy = 'pointer-events-none absolute inset-x-6 bottom-8 lg:inset-x-auto lg:bottom-auto lg:top-1/2 lg:left-18 lg:-translate-y-1/2';
export const swap = (on: boolean): string => `transition-[opacity,translate] duration-500 motion-reduce:transition-none ${on ? 'opacity-100' : 'translate-y-4 opacity-0'}`;
