import type { NextConfig } from 'next'

const config: NextConfig = {
  serverExternalPackages: ['pg', '@electric-sql/pglite'],
  outputFileTracingExcludes: { '*': ['node_modules/@electric-sql/**'] },
  experimental: { serverActions: { bodySizeLimit: '4.4mb' } },
  images: { formats: ['image/avif', 'image/webp'], minimumCacheTTL: 2678400 },
  poweredByHeader: false,
  turbopack: { root: process.cwd() },
  async redirects() {
    return [
      { source: '/quienes', destination: '/nosotros', permanent: true },
      { source: '/preguntas', destination: '/preguntas-frecuentes', permanent: true },
    ]
  },
  async headers() {
    return [
      {
        source: '/:ruta*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      // La vista previa va en un marco adentro del panel; el resto del sitio no se puede poner en ninguno.
      { source: '/panel/vista', headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }, { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" }] },
      { source: '/panel/:ruta*', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }, { key: 'Referrer-Policy', value: 'no-referrer' }] },
      { source: '/oauth/:ruta*', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }, { key: 'Referrer-Policy', value: 'no-referrer' }] },
    ]
  },
}

export default config
