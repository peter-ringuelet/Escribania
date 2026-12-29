import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { DatosEstructurados } from '@/componentes/DatosEstructurados'
import { PaginaNoticia } from '@/componentes/Paginas'
import { leerContenido } from '@/lib/contenido'
import { noticiasVisibles } from '@/lib/noticias'
import { metadatos, migas, refEscribania } from '@/lib/seo'
import { SITIO } from '@/lib/sitio'

type Props = { params: Promise<{ slug: string }> }

export const generateStaticParams = async () => noticiasVisibles((await leerContenido()).noticias).map(({ slug }) => ({ slug }))

async function buscar(params: Props['params']) {
  const { slug } = await params
  return noticiasVisibles((await leerContenido()).noticias).find((n) => n.slug === slug) ?? notFound()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const n = await buscar(params)
  const descripcion = n.resumen.length > 160 ? `${n.resumen.slice(0, 157).replace(/\s+\S*$/, '')}…` : n.resumen
  return metadatos(`/noticias/${n.slug}`, n.titulo, descripcion)
}

export default async function UnaNoticia({ params }: Props) {
  const n = await buscar(params)
  const ruta = `/noticias/${n.slug}`
  return (
    <>
      <DatosEstructurados fichas={[
        { '@type': 'Article', headline: n.titulo, description: n.resumen, datePublished: n.fecha, url: SITIO + ruta, inLanguage: 'es-AR', author: refEscribania, publisher: refEscribania, ...(n.imagen && { image: SITIO + n.imagen }) },
        migas([['Noticias', '/noticias'], [n.titulo, ruta]]),
      ]} />
      <PaginaNoticia n={n} />
    </>
  )
}
