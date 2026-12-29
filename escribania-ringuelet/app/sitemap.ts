import type { MetadataRoute } from 'next'
import { leerVersion } from '@/lib/contenido'
import { noticiasVisibles } from '@/lib/noticias'
import { SITIO } from '@/lib/sitio'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { contenido: c } = await leerVersion()
  return [
    ...['', '/servicios', '/nosotros', '/noticias', '/preguntas-frecuentes', '/contacto'].map((r) => ({ url: SITIO + r })),
    ...c.servicios.map((s) => ({ url: `${SITIO}/servicios/${s.slug}` })),
    ...noticiasVisibles(c.noticias).map((n) => ({ url: `${SITIO}/noticias/${n.slug}`, lastModified: n.fecha })),
  ]
}
