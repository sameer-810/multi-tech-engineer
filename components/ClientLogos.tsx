import Image from 'next/image';
import { clients } from '@/data/home';

/** Logos get equal optical area so wide wordmarks and square badges carry the same weight. */
function logoWidth(width: number, height: number, scale: number): number {
  return Math.round(Math.min(Math.sqrt((120 * 66) / (width * height)), 162 / width, 112 / height) * width * scale);
}

export function ClientLogos({ large = false }: { large?: boolean }) {
  return (
    <ul className={`grid grid-cols-2 gap-px bg-line p-px sm:grid-cols-3 ${large ? 'lg:grid-cols-4' : 'lg:grid-cols-6'}`}>
      {clients.map((client) => (
        <li key={client.name} className={`grid place-items-center bg-white ${large ? 'h-40 lg:h-64' : 'h-32 lg:h-42'}`}>
          <Image src={client.src} alt={client.name} width={client.width} height={client.height} style={{ width: logoWidth(client.width, client.height, large ? 1.35 : 1), height: 'auto', maxWidth: '84%' }} />
        </li>
      ))}
    </ul>
  );
}
