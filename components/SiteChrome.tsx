'use client';

import type { MouseEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { footer, nav, quoteLink } from '@/data/home';

/** Bars thin out as they leave the solid field, like the stripes in the logo. */
const BARS = ['h-5 mt-1.5', 'h-[15px] mt-[9px]', 'h-[11px] mt-2.5', 'h-[7px] mt-[9px]', 'h-1 mt-[9px]'];

export function Stripes({ up = false, className = 'text-leaf' }: { up?: boolean; className?: string }) {
  return (
    <div aria-hidden="true" className={`${up ? 'rotate-180' : ''} ${className}`}>
      {BARS.map((bar) => <i key={bar} className={`block bg-current ${bar}`} />)}
    </div>
  );
}

function NavLinks({ className }: { className: string }) {
  const path = usePathname();
  return nav.map((item) => <Link key={item.label} href={item.href} aria-current={path === item.href ? 'page' : undefined} className={className}>{item.label}</Link>);
}

/** Closes the phone menu once a link in it is chosen. */
function closeMenu(event: MouseEvent<HTMLElement>): void {
  if (event.target instanceof HTMLAnchorElement) event.currentTarget.closest('details')?.removeAttribute('open');
}

export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-white text-ink shadow-[0_1px_0_#cfe6da]">
      <div className="flex h-16 items-center px-6 lg:h-20 lg:px-18">
        <Link href="/" className="flex items-center gap-3 text-[0.95rem] leading-[1.08] font-extrabold font-stretch-[112%] lg:text-lg">
          <Image src="/images/logo.png" alt="" width={700} height={468} priority className="h-10 w-auto lg:h-13" />
          <span>MULTI-TECH<br />ENGINEERS</span>
        </Link>
        <nav className="ml-auto hidden items-center gap-8 font-semibold xl:flex">
          <NavLinks className="border-b-3 border-transparent py-1 transition-colors hover:border-flame aria-[current=page]:border-flame" />
          <Link href={quoteLink.href} className="btn">{quoteLink.label}</Link>
        </nav>
        <details className="group ml-auto xl:hidden">
          <summary aria-label="Menu" className="flex size-11 cursor-pointer list-none flex-col items-center justify-center gap-1.5 [&::-webkit-details-marker]:hidden">
            <i className="h-[3px] w-7 bg-ink transition group-open:translate-y-[4.5px] group-open:rotate-45" />
            <i className="h-[3px] w-7 bg-ink transition group-open:-translate-y-[4.5px] group-open:-rotate-45" />
          </summary>
          <nav onClick={closeMenu} className="absolute inset-x-0 top-16 grid bg-white lg:top-20 lg:px-18 px-6 pb-8 text-xl font-semibold shadow-xl">
            <NavLinks className="border-b border-line py-4 aria-[current=page]:text-[#c94a2a]" />
            <Link href={quoteLink.href} className="btn mt-6 text-center">{quoteLink.label}</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer id="contact">
      <Stripes up />
      <div className="grid items-center gap-12 bg-leaf px-6 py-14 text-ink lg:grid-cols-[1fr_auto] lg:px-18">
        <div>
          <h2 className="title text-[clamp(2.2rem,4.6vw,4rem)]">{footer.title}</h2>
          <p className="mt-4 mb-7 text-xl font-medium">{footer.text}</p>
          {/* The current site's button opens nothing; it stays inactive until the profile file is supplied. */}
          <button type="button" disabled className="btn">{footer.button}</button>
        </div>
        <a href={footer.whatsappHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-6">
          <Image src="/images/qr.png" alt="" width={800} height={800} className="size-36 bg-white p-2" />
          <b className="max-w-44 text-xl leading-tight font-bold font-stretch-[112%]">{footer.whatsapp}</b>
        </a>
      </div>
    </footer>
  );
}
