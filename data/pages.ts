import { facilities } from './home';
import sizes from './photos.json';

// Every sentence here is copied word for word from https://www.multi-techengineers.in/, spelling included.
// Do not "correct" the text without the owner's approval.

export interface Photo {
  src: string;
  width: number;
  height: number;
  /** Name shown under the photo. */
  name?: string;
}

const photo = (key: keyof typeof sizes, name?: string): Photo => {
  const [width, height] = sizes[key];
  return { src: `/images/${key}.jpg`, width, height, name };
};
const series = (prefix: string): Photo[] =>
  (Object.keys(sizes) as Array<keyof typeof sizes>).filter((key) => new RegExp(`^${prefix}\\d+$`).test(key)).map((key) => photo(key));

export const services = {
  title: 'SERVICES',
  text: "At Multi-Tech Engineers, we offer a comprehensive range of precision machining services tailored to meet the diverse needs of various industries. Our expertise lies in manufacturing high-quality components for windmills, automobiles, special-purpose machines, and custom jigs and fixtures. With our advanced CNC machines, including Vertical Machining Centers (VMCs) and heavy-duty CNC lathes, we are capable of handling intricate machining tasks with unmatched accuracy. Our facilities are equipped with state-of-the-art inspection tools, such as coordinate measuring machines and digital microscopes, ensuring every part we produce meets the highest quality standards. Whether it's producing complex machinery components or delivering large-scale orders with precision, our team of skilled engineers and cutting-edge technology are dedicated to providing solutions that drive excellence in every project.",
  items: [
    {
      name: 'Precision Machining',
      text: 'Delivering high-precision CNC machining services for intricate components, ensuring accuracy and quality across various industries.',
    },
    {
      name: 'Windmill Component Manufacturing',
      text: 'Specializing in the production of robust and reliable parts designed to enhance the efficiency and durability of wind energy systems.',
    },
    {
      name: 'Automobile Parts Manufacturing',
      text: 'Crafting high-quality automotive components that meet stringent industry standards, supporting the performance and safety of vehicles.',
    },
    {
      name: 'Custom Jigs & Fixtures',
      text: 'Designing and fabricating tailored jigs and fixtures to streamline manufacturing processes, improving efficiency and precision in production.',
    },
  ],
} as const;

export const servicePhotos: Photo[] = [
  photo('s0', services.items[0].name),
  photo('s1', services.items[1].name),
  photo('s2', services.items[2].name),
  photo('s3', services.items[3].name),
];
export const serviceProducts = series('p');
export const gallery = series('g');

const [vmc, lathe, grinder, cmm] = facilities.machines;

/** All nine, in the order of the current site and of the models in FacilitiesScene. */
export const machines = [
  vmc,
  {
    name: 'CNC',
    text: 'Our CNC services offer precise, automated machining for a wide range of components, ensuring exact specifications with high efficiency. Perfect for both small and large production runs, we deliver consistent quality. Rely on Multi Tech Engineers for precision and reliability in every project.',
  },
  lathe,
  {
    name: 'M1TR',
    text: 'The M1TR machine is designed for high-precision machining, offering advanced capabilities in milling, drilling, and turning. Ideal for handling complex tasks, it ensures superior accuracy and efficiency across a variety of materials and applications.',
  },
  {
    name: 'vertical milling machine',
    text: 'Our vertical milling machines provide precise machining with versatility, ideal for cutting, drilling, and shaping materials in both small and large-scale projects. Equipped with advanced controls, they ensure high accuracy and efficiency for complex designs and parts.',
  },
  grinder,
  {
    name: 'Planing',
    text: 'We provide expert planing machine solutions that deliver precise, flat surfaces and intricate grooves for various metalworking needs. Our advanced technology ensures high efficiency and exceptional finish quality.',
  },
  {
    name: 'Additional supplies',
    text: 'Our offerings include the SEW 1” Capacity Drilling Machine with 1 HP for robust drilling tasks, a 225mm Band Saw Cutting Machine with 1 HP for precision cuts, a MIG Welding Set for reliable welding, and a Laser Marking Machine for high-accuracy engraving and marking.',
  },
  cmm,
] as const;

export const machinePhotos: Photo[] = [
  photo('f_124a2ce', machines[0].name),
  photo('f_125ded2', machines[1].name),
  photo('f_e3c9c58', machines[2].name),
  photo('f_1ea2b2f', machines[3].name),
  photo('f_6f648fb', machines[4].name),
  photo('f_84b9bd0', machines[5].name),
  photo('f_479ea3f', machines[6].name),
  photo('f_3fd0ea0', machines[7].name),
  photo('f_c3cc6c1', machines[8].name),
  photo('arm', machines[8].name),
];

export const trusted = {
  title: 'TRUSTED BY',
  text: 'Trusted by industry giants for our unwavering commitment to precision and quality, we deliver reliable engineering solutions that consistently exceed expectations. Our reputation is built on long-term partnerships with leading global companies.',
} as const;

export const connect = {
  title: 'GET IN TOUCH',
  contact: 'Contact',
  people: [
    { name: 'Mr. V. Mohan', role: 'Designation: Proprietor', mobile: 'Mobile: +91-9381063104', href: 'tel:+919381063104' },
    { name: 'Mr. Suriya', role: 'Designation: Production Engineer', mobile: 'Mobile: +91 89250 88990', href: 'tel:+918925088990' },
    { name: 'Mr. M.S. Sanjay', role: 'Designation: Sales and marketing', mobile: 'Mobile: +91 70107 33858', href: 'tel:+917010733858' },
  ],
  visit: 'Visit Us',
  plants: [
    { name: 'Multi-tech Engineers,(Plant 1)', lines: ['32, Avvai St,Mathiyazhagan Nagar,', 'T.M.P Nagar, Padi,Chennai - 600050,'] },
    { name: 'Multi-tech Engineers,(Plant 2)', lines: ["T-172, SIDCO Women's industrial Park,", 'Thirumullaivoyal, Chennai-600062.'] },
  ],
  /** Same live Google map as the current site, centred on Plant 1. */
  map: 'https://www.google.com/maps?q=Multi-Tech+Engineers,+32,+Avvai+St,+Mathiyazhagan+Nagar,+Padi,+Chennai+600050&z=15&output=embed',
  mail: 'Mail',
  email: 'multitech1996@gmail.com',
  hours: 'Operation Hours',
  days: [['Monday - Saturday', '24hrs'], ['Sunday', 'Holiday']],
} as const;

export const quote = {
  title: 'Get a Price Quote',
  fields: [
    { name: 'given-name', label: 'First name', type: 'text', placeholder: 'e.g., Emily', half: true },
    { name: 'family-name', label: 'Last name', type: 'text', placeholder: 'e.g., Smith', half: true },
    { name: 'email', label: 'Email', type: 'email', placeholder: 'e.g., name@example.com', half: false },
    { name: 'tel', label: 'Phone', type: 'tel', placeholder: 'e.g., 555-555-555', half: false },
  ],
  service: 'Select a Service',
  choose: 'Choose an option',
  options: [
    'Windmill Components',
    'Integrated Gear box Components',
    'Aerospace Components',
    'Tunnel Boring Machine (TBM) components',
    'Plastic injection molding Machine Components',
    'Automobile Components',
    'controlled-volume metering pumps and equipment Components',
    'Oil and Refinery Components',
    'Special purpose machinery Components',
    'Heavy Vehicle components',
  ],
  details: 'Give us more details',
  button: 'Request a Quote',
} as const;
