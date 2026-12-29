'use client';

import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import Image from 'next/image';
import type { Photo } from '@/data/pages';

const control = 'grid size-12 place-items-center rounded-full bg-white text-ink transition-colors hover:bg-leaf';
const Arrow = ({ d }: { d: string }) => <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5"><path d={d} /></svg>;

interface PhotosProps {
  photos: Photo[];
  /** Used in screen-reader names, for example "PRODUCTS 12". */
  title: string;
  /** Row height the layout aims for above phone size, in % of the window width, so rows break alike on every screen. */
  row: number;
  /** Keep a short last row at normal height instead of stretching it to full width. */
  loose?: boolean;
}

/** Uncropped photos in full-width rows; pressing one opens it large. */
export function Photos({ photos, title, row, loose = false }: PhotosProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const shown = open === null ? null : photos[open];
  const move = (by: number): void => setOpen((now) => (now === null ? now : (now + by + photos.length) % photos.length));
  const onKey = (event: KeyboardEvent): void => {
    if (event.key === 'ArrowRight') move(1);
    if (event.key === 'ArrowLeft') move(-1);
  };
  return (
    <>
      <ul className="flex flex-wrap gap-3 [--row:9rem] sm:gap-4 sm:[--row:var(--wide)]" style={{ '--wide': `${row}vw` } as CSSProperties}>
        {photos.map((photo, i) => {
          const ratio = photo.width / photo.height;
          return (
            <li key={photo.src} style={{ flex: `${ratio.toFixed(4)} 1 calc(var(--row) * ${ratio.toFixed(4)})` }}>
              <button
                type="button"
                aria-label={photo.name ?? `${title} ${i + 1}`}
                className="group block w-full cursor-zoom-in overflow-hidden bg-mint text-left"
                onClick={() => {
                  setOpen(i);
                  dialog.current?.showModal();
                }}
              >
                <Image src={photo.src} alt="" width={photo.width} height={photo.height} sizes={`(min-width: 640px) ${Math.round(row * ratio * 1.4)}vw, 60vw`} className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none" />
              </button>
              {photo.name && <p className="mt-3 text-lg font-semibold text-ink">{photo.name}</p>}
            </li>
          );
        })}
        {loose && <li aria-hidden="true" className="-ml-4 h-0 grow-[8]" />}
      </ul>
      <dialog
        ref={dialog}
        aria-label={title}
        onKeyDown={onKey}
        onClose={() => setOpen(null)}
        onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
        className="m-auto max-h-none max-w-none bg-transparent backdrop:bg-night/92"
      >
        {shown && (
          <>
            {/* key remounts the image so the previous photo never lingers */}
            <Image key={shown.src} src={shown.src} alt={shown.name ?? ''} width={shown.width} height={shown.height} sizes="92vw" className="mx-auto h-auto max-h-[80svh] w-auto max-w-[92vw]" />
            <div className="mt-4 flex justify-center gap-4">
              <button type="button" aria-label="Previous" className={control} onClick={() => move(-1)}><Arrow d="M15 5l-7 7 7 7" /></button>
              <button type="button" aria-label="Close" className={control} onClick={() => dialog.current?.close()}><Arrow d="M6 6l12 12M18 6L6 18" /></button>
              <button type="button" aria-label="Next" className={control} onClick={() => move(1)}><Arrow d="M9 5l7 7-7 7" /></button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
