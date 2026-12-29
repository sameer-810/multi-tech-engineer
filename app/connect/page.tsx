import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { connect } from '@/data/pages';

export const metadata: Metadata = { title: 'Connect | Multi-Tech Engineers' };

const heading = 'title text-[clamp(2rem,3.8vw,3.4rem)] text-ink';
const link = 'underline decoration-leaf decoration-2 underline-offset-4 hover:decoration-flame';

export default function ConnectPage() {
  return (
    <main>
      <PageHead title={connect.title} model="engineer" />

      <section className="px-6 pt-16 lg:px-18 lg:pt-24">
        <h2 className={heading}>{connect.contact}</h2>
        <ul className="mt-10 grid gap-10 md:grid-cols-3">
          {connect.people.map((person) => (
            <li key={person.name} className="border-t-4 border-leaf pt-6 text-lg leading-relaxed">
              <h3 className="mb-3 text-2xl font-bold font-stretch-[112%] text-ink lg:text-3xl">{person.name}</h3>
              <p>{person.role}</p>
              <p><a href={person.href} className={link}>{person.mobile}</a></p>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-10 px-6 py-20 lg:grid-cols-[1.2fr_1fr] lg:gap-16 lg:px-18 lg:py-28">
        <iframe src={connect.map} title={connect.visit} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-80 w-full bg-mint lg:h-[30rem]" />
        <div className="max-lg:order-first">
          <h2 className={heading}>{connect.visit}</h2>
          {connect.plants.map((plant) => (
            <address key={plant.name} className="mt-8 text-lg leading-relaxed not-italic lg:text-xl lg:leading-relaxed">
              <b className="font-bold text-ink">{plant.name}</b>
              {plant.lines.map((line) => <span key={line} className="block">{line}</span>)}
            </address>
          ))}
        </div>
      </section>

      <section className="grid lg:grid-cols-2">
        <div className="bg-ink px-6 py-16 text-white lg:px-18 lg:py-20">
          <h2 className="title text-[clamp(2rem,3.8vw,3.4rem)] text-leaf">{connect.mail}</h2>
          <a href={`mailto:${connect.email}`} className={`mt-8 inline-block text-[clamp(1.2rem,2.4vw,2.2rem)] font-semibold ${link}`}>{connect.email}</a>
        </div>
        <div className="bg-mint px-6 py-16 lg:px-18 lg:py-20">
          <h2 className={heading}>{connect.hours}</h2>
          <dl className="mt-6 text-xl font-semibold text-ink lg:text-2xl">
            {connect.days.map(([day, hours]) => (
              <div key={day} className="flex justify-between gap-6 border-b border-line py-4"><dt>{day}</dt><dd>{hours}</dd></div>
            ))}
          </dl>
        </div>
      </section>
    </main>
  );
}
