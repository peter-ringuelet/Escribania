import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FileDown } from 'lucide-react'
import { DatosEstructurados } from '@/componentes/DatosEstructurados'
import { Portadilla } from '@/componentes/Portadilla'
import { Texto } from '@/componentes/Texto'
import { leerContenido } from '@/lib/contenido'
import { noticiasVisibles } from '@/lib/noticias'
import { metadatos, migas, refEscribania } from '@/lib/seo'
import { fechaLarga, SITIO } from '@/lib/sitio'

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

export default async function PaginaNoticia({ params }: Props) {
  const n = await buscar(params)
  const ruta = `/noticias/${n.slug}`
  const vieja = Date.now() - Date.parse(n.fecha) > 365 * 86400_000
  return (
    <>
      <DatosEstructurados fichas={[
        { '@type': 'Article', headline: n.titulo, description: n.resumen, datePublished: n.fecha, url: SITIO + ruta, inLanguage: 'es-AR', author: refEscribania, publisher: refEscribania, ...(n.imagen && { image: SITIO + n.imagen }) },
        migas([['Noticias', '/noticias'], [n.titulo, ruta]]),
      ]} />
      <Portadilla camino={[['Noticias', '/noticias']]} titulo={n.titulo}><time dateTime={n.fecha} className="text-base">{fechaLarga(n.fecha)}</time></Portadilla>
      <article className="ancho max-w-4xl space-y-8 py-12">
        {vieja && <p className="rounded-lg border border-primary bg-primary/15 p-4 text-sm">Esta publicación es del {fechaLarga(n.fecha)}. Los montos y las normas pueden haber cambiado: <Link href="/contacto" className="underline underline-offset-4">consultanos</Link> antes de usarlos.</p>}
        {n.imagen && <Image src={n.imagen} alt="" width={896} height={504} sizes="(max-width: 896px) 100vw, 896px" className="aspect-video w-full rounded-lg object-cover" />}
        <p className="text-lg">{n.resumen}</p>
        {n.texto && <Texto>{n.texto}</Texto>}
        {n.pdf && <a href={n.pdf} target="_blank" className="boton"><FileDown className="h-4 w-4" aria-hidden />Descargar el PDF</a>}
      </article>
    </>
  )
}
