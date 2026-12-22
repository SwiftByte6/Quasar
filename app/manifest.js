export default function manifest() {
  return {
    name: 'VPPCOE&VA Smart Campus Navigator',
    short_name: 'VPP Campus',
    description:
      'Voice-guided campus navigation, live 2D route map, 7 architectural floor plans, QR scanner, and 3D explorer for VPPCOE&VA, Sion, Mumbai.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#e7eefb',
    theme_color: '#14161b',
    categories: ['education', 'navigation', 'utilities'],
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    shortcuts: [
      {
        name: 'Guided Navigation',
        short_name: 'Guide',
        description: 'Open voice & live 2D campus route guidance',
        url: '/navigate',
        icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'Scan Location QR',
        short_name: 'Scan QR',
        description: 'Scan a physical campus QR plaque',
        url: '/scan',
        icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'Campus Floor Plans',
        short_name: 'Plans',
        description: 'Browse Ground through Floor 6 architectural plans',
        url: '/plans',
        icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: '3D Campus Twin',
        short_name: '3D View',
        description: 'Walk inside the 3D VPPCOE&VA building',
        url: '/campus',
        icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
      },
    ],
  };
}
