import Image from 'next/image';
import { AssemblySection, HeroSection, ProductsSection, WorkshopSection } from '@/components/HomeScenes';
import { ClientLogos } from '@/components/ClientLogos';
import { Stripes } from '@/components/SiteChrome';
import { about, credentials, policy, statements } from '@/data/home';

const row = 'grid gap-3 sm:gap-4';

export default function Home() {
  return (
    <main>
      <HeroSection />
      <ProductsSection />
      <AssemblySection />
      <WorkshopSection />
      <Stripes className="text-[#cfeadb]" />

      <section className="px-6 pt-20 lg:px-18 lg:pt-26">
        <p className="max-w-6xl text-xl leading-normal text-ink lg:text-[1.95rem] lg:leading-[1.42]">{about.lead}</p>
        <div className="mt-14 grid gap-8 text-lg leading-relaxed lg:mt-20 lg:grid-cols-3 lg:gap-12">
          {about.paragraphs.map((text) => <p key={text.slice(0, 40)}>{text}</p>)}
        </div>
      </section>

      <section className="mt-20 bg-mint px-6 py-20 lg:mt-26 lg:px-18 lg:py-26">
        <h2 className="title mb-10 text-[clamp(2rem,3.8vw,3.4rem)] text-ink">CREDENTIALS</h2>
        <div className="space-y-3 sm:space-y-4">
          {[credentials.slice(0, 4), credentials.slice(4)].map((group) => (
            <div key={group[0].src} className={`${row} max-sm:!grid-cols-2`} style={{ gridTemplateColumns: group.map((c) => `${(c.width / c.height).toFixed(4)}fr`).join(' ') }}>
              {group.map((c) => <Image key={c.src} src={c.src} alt="" width={c.width} height={c.height} sizes="(min-width: 1024px) 32vw, 40vw" className="h-auto w-full" />)}
            </div>
          ))}
        </div>
      </section>

      <section className="px-6 lg:px-18">
        {statements.map((item) => (
          <div key={item.title} className="grid gap-6 border-b border-line py-14 last:border-0 lg:grid-cols-[1fr_1.6fr] lg:gap-14 lg:py-20">
            <h2 className="title text-[clamp(2rem,3.8vw,3.4rem)] text-ink">{item.title}</h2>
            <div className="space-y-4 text-lg leading-relaxed lg:text-xl lg:leading-relaxed">
              {item.lines.map((line) => <p key={line}>{line}</p>)}
            </div>
          </div>
        ))}
      </section>

      <section className="bg-ink px-6 py-20 text-white lg:px-18 lg:py-28">
        <h2 className="title text-[clamp(2rem,3.8vw,3.4rem)] text-leaf">{policy.title}</h2>
        <p className="mt-8 max-w-5xl text-2xl leading-snug font-semibold lg:text-[2.6rem]">{policy.text}</p>
      </section>

      <section id="trusted-by" className="px-6 pt-20 lg:px-18 lg:pt-26">
        <h2 className="title mb-10 text-[clamp(2rem,3.8vw,3.4rem)] text-ink">TRUSTED BY</h2>
        <ClientLogos />
      </section>
      <div className="h-24" />
    </main>
  );
}
