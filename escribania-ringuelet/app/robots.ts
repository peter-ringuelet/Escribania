import type { MetadataRoute } from 'next'
import { SITIO } from '@/lib/sitio'

/** Abierto a buscadores y asistentes de IA; afuera, solo lo privado. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/panel', '/oauth', '/api'] },
    sitemap: `${SITIO}/sitemap.xml`,
  }
}
