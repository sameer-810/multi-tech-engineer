import type { NextConfig } from 'next';

const config: NextConfig = {
  // Addresses used by the current site, so existing links and search results keep working.
  redirects: async () => [
    { source: '/copy-of-facilities', destination: '/facilities', permanent: true },
    { source: '/projects-7', destination: '/products', permanent: true },
  ],
};

export default config;
