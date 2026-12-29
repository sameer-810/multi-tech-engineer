'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/** Seconds without any activity before the page starts to move. */
const IDLE = 30;
/** Screen heights per second. */
const SPEED = 0.08;
const ACTIVITY = ['wheel', 'touchstart', 'touchmove', 'pointerdown', 'keydown', 'resize'] as const;

/** Typing, an open photo or the open phone menu: moving the page would get in the visitor's way. */
function busy(): boolean {
  return document.hidden || !!document.activeElement?.matches('input, textarea, select') || !!document.querySelector('dialog[open], details[open]');
}

/** Scrolls the page down slowly once the visitor has been inactive, and stops at the first sign of activity. */
export default function AutoScroll() {
  const path = usePathname();
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let timer = 0;
    let frame = 0;
    let mouse = '';

    const wait = (): void => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      timer = window.setTimeout(start, IDLE * 1000);
    };
    const start = (): void => {
      if (busy()) return wait();
      // Kept here because browsers round scrollY, which would swallow such small steps.
      let y = window.scrollY;
      let last = performance.now();
      const step = (now: number): void => {
        if (busy()) return wait();
        y += (Math.min(50, Math.max(0, now - last)) / 1000) * SPEED * window.innerHeight;
        last = now;
        window.scrollTo({ top: y, behavior: 'instant' });
        if (y < document.documentElement.scrollHeight - window.innerHeight) frame = requestAnimationFrame(step);
        return undefined;
      };
      frame = requestAnimationFrame(step);
      return undefined;
    };
    // Browsers also report a mouse move when the page moves under a resting mouse; only a new position counts.
    const moved = (event: PointerEvent): void => {
      const at = `${event.screenX},${event.screenY}`;
      if (at !== mouse) wait();
      mouse = at;
    };

    ACTIVITY.forEach((name) => window.addEventListener(name, wait, { passive: true }));
    window.addEventListener('pointermove', moved, { passive: true });
    wait();
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      ACTIVITY.forEach((name) => window.removeEventListener(name, wait));
      window.removeEventListener('pointermove', moved);
    };
  }, [path]);
  return null;
}
