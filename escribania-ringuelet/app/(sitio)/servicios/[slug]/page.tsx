import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { DatosEstructurados } from '@/componentes/DatosEstructurados'
import { PaginaServicio } from '@/componentes/Paginas'
import { leerContenido } from '@/lib/contenido'
import { fichaPreguntas, metadatos, migas, refEscribania } from '@/lib/seo'
import { SITIO } from '@/lib/sitio'

type Props = { params: Promise<{ slug: string }> }

export const generateStaticParams = async () => (await leerContenido()).servicios.map(({ slug }) => ({ slug }))

async function buscar(params: Props['params']) {
  const { slug } = await params
  const c = await leerContenido()
  return { c, s: c.servicios.find((x) => x.slug === slug) ?? notFound() }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { c, s } = await buscar(params)
  return metadatos(`/servicios/${s.slug}`, s.tituloSeo || `${s.titulo} en ${c.datos.localidad}`, s.descripcionSeo || s.resumen)
}

export default async function UnServicio({ params }: Props) {
  const { c, s } = await buscar(params)
  const { datos: d } = c
  const ruta = `/servicios/${s.slug}`
  return (
    <>
      <DatosEstructurados fichas={[
        { '@type': 'Service', name: s.titulo, description: s.resumen, url: SITIO + ruta, provider: refEscribania, areaServed: d.zonas.map((name) => ({ '@type': 'Place', name })) },
        migas([['Servicios', '/servicios'], [s.titulo, ruta]]),
        ...(s.preguntas.length ? [fichaPreguntas(s.preguntas)] : []),
      ]} />
      <PaginaServicio c={c} s={s} />
    </>
  )
}
