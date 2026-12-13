export default function manifest() {
  return {
    name: '6outer — Self-hosted AI gateway',
    short_name: '6outer',
    description: 'Route AI requests through one endpoint. Connect providers, configure fallbacks, and monitor usage with 6outer.',
    id: '/',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#121210',
    theme_color: '#121210',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/icons/icon-192.svg',
        sizes: '192x192',
        type: 'image/svg+xml',
      },
      {
        src: '/icons/icon-512.svg',
        sizes: '512x512',
        type: 'image/svg+xml',
      },
      {
        src: '/icons/icon-512.svg',
        sizes: '512x512',
        type: 'image/svg+xml',
        purpose: 'maskable',
      },
    ],
  }
}
