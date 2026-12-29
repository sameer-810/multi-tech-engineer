// Every sentence here is copied word for word from https://www.multi-techengineers.in/.
// The owner approved four corrections: types, Ideal, "setting up an efficient", and the company name in place of "Microne".
// Do not change any other wording without the owner's approval.

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services' },
  { label: 'Facilities', href: '/facilities' },
  { label: 'Products', href: '/products' },
  { label: 'Trusted by', href: '/trusted-by' },
  { label: 'Connect', href: '/connect' },
] as const;

export const quoteLink = { label: 'Get a Quote', href: '/get-a-quote' } as const;

export const hero = {
  welcome: 'Welcome to Multi-Tech Engineers',
  line: 'Precision in Every Part, Excellence in Every Process!',
} as const;

export const products = {
  title: 'PRODUCTS',
  text: 'Multi-Tech Engineers produces high-quality machined components for industries such as wind energy, injection molding, and steel mills. Our product range includes precision parts, special-purpose machine components, and jigs & fixtures made from alloys like Duplex, Inconel, stainless steel, and carbon steel. We adhere to international standards, ensuring durable and reliable solutions for diverse applications.',
} as const;

export const windmill = {
  title: 'Windmill Component Manufacturing',
  text: 'Specializing in the production of robust and reliable parts designed to enhance the efficiency and durability of wind energy systems.',
} as const;

export const facilities = {
  title: 'EXPLORE OUR FACILITIES',
  text: 'At Multi Tech Engineers, we provide precision machining services, including VMC, CNC, turning lathe, and vertical milling. Our advanced facilities also offer grinding, planing, and CMM for exact measurements and quality control. We ensure all necessary supplies for seamless project execution.',
  machines: [
    {
      name: 'VMC',
      text: 'Our VMC services provide high-precision machining for complex parts, ensuring accurate cuts and superior surface finishes. Ideal for high-volume production, we deliver consistent quality every time. Trust Multi Tech Engineers for precision-engineered results.',
    },
    {
      name: 'Turning Lathe',
      text: 'Our turning lathe services offer precise machining for complex components, ensuring accuracy and smooth finishes. With advanced CNC lathes, we handle a wide range of materials and dimensions to meet diverse industry needs.',
    },
    {
      name: 'Grinder',
      text: 'Our grinding machines deliver precision surface finishing, ensuring smooth and accurate results for complex components. Designed for high efficiency, they are ideal for achieving fine tolerances and flawless finishes in various materials.',
    },
    {
      name: 'CMM 6-AXIS',
      text: 'The CMM 6-Axis machine offers cutting-edge precision measurement, capable of inspecting complex components with unmatched accuracy. Its six-axis flexibility allows for comprehensive dimensional analysis, ensuring every part meets stringent quality and specification standards.',
    },
  ],
} as const;

export const about = {
  lead: 'MULTI-TECH ENGINEERS is a leading manufacturer and exporter of high-quality Wind Parts, Machined Components, Special Purpose Machine Components, Automobile Parts, Machinery Parts, and Jigs & Fixtures. Combining advanced machining technology with a skilled team, we deliver precision-engineered solutions tailored to your needs. Committed to quality, reliability, and long-term partnerships, we aim to exceed your expectations. Explore our website to learn how we can support your business and drive success together.',
  paragraphs: [
    'Multi-Tech Engineers is an ISO 9001:2015, ISO 14001:2015 and produces products on par with the international quality standards. Multi-Tech Engineers Signature product range comprises of all machined parts used in Wind Mill, Injection Moulding Machine and Steel Mills.',
    'The Company is founded in 1996 and ably managed by Mr.V.Mohan. serving as Managing director of the company. They lend strategic direction and drive the company towards achieving manufacturing excellence by setting up an efficient process mechanism. They remain to be great source of inspiration to all the people across the organization handling various responsibilities.',
    'Multi-Tech Engineers has state of the art manufacturing facility with large storage space which ensures there is no Mix up or other chaos. The company adopts a robust process mechanism where even the bulk orders are processed efficiently without any time delay or other hassles. Multi-Tech Engineers offers customized packing options to clients to ensure Zero damage and total satisfaction to every customer.',
  ],
} as const;

export const statements = [
  {
    title: 'Our Vision',
    lines: [
      'To achieve pre-eminent position in the manufacturing of all types of machined components.',
      'To remain customer - centric organization and strive to work towards total customer satisfaction in all our endeavors.',
    ],
  },
  {
    title: 'Our mission',
    lines: [
      'To make consistent initiatives to widen our capabilities and infrastructure.',
      'To make total quality management as the driving force of the organization.',
      'To commit ourselves to total customer satisfaction by producing world class products and delightful services at all times.',
      'To achieve our business objectives through ethical ways, fair trade practices and transparent dealings.',
      'To maintain a work atmosphere that allows creativity, encourages collaborative learning and open communication.',
    ],
  },
  {
    title: 'Specialization',
    lines: [
      'Multi-Tech Engineers is specialized in manufacturing parts in high quality alloys like Duplex, Inconel N06625, N07718, N08825 in addition to stainless steel, carbon steel and alloy steel.',
    ],
  },
] as const;

export const policy = {
  title: 'Quality Policy',
  text: '"Multi-Tech Engineers is committed to manufacture and supply of quality products on time, every time, to utmost satisfaction of the customer on continual improvement basis."',
} as const;

// Pixel sizes of public/images files, in the order they appear on the current site.
export const credentials = [
  [752, 900], [900, 832], [898, 900], [875, 900], [700, 900], [676, 900], [673, 900],
].map(([width, height], i) => ({ src: `/images/c${i}.jpg`, width, height }));

export const clients = (
  [
    ['Siemens Gamesa', 520, 84], ['Flender', 520, 124], ['Shibaura Machine', 520, 189], ['Herrenknecht', 520, 353],
    ['Sinto', 425, 520], ['ZF', 520, 520], ['Accudyne', 520, 115], ['Danieli', 520, 78],
    ['Milton Roy', 520, 96], ['Laulagun', 520, 266], ['Boson', 520, 68], ['TEL Turbo Energy', 449, 520],
  ] as const
).map(([name, width, height], i) => ({ name, src: `/images/l${i}.jpg`, width, height }));

export const footer = {
  title: 'FOR MORE DETAILS',
  text: 'Please go through Company profile for additional details',
  button: 'Company Profile',
  whatsapp: 'CHAT WITH US ON WHATSAPP',
  whatsappHref: 'https://me-qr.com/VOqLftOE',
} as const;
