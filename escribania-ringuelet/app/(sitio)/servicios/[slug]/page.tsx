import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { DatosEstructurados } from '@/componentes/DatosEstructurados'
import { Portadilla } from '@/componentes/Portadilla'
import { Preguntas } from '@/componentes/Preguntas'
import { Texto } from '@/componentes/Texto'
import { leerContenido } from '@/lib/contenido'
import { fichaPreguntas, metadatos, migas, refEscribania } from '@/lib/seo'
import { direccionCompleta, enlaceTelefono, enlaceWhatsApp, SITIO } from '@/lib/sitio'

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

export default async function PaginaServicio({ params }: Props) {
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
      <Portadilla camino={[['Servicios', '/servicios']]} titulo={s.titulo}><p>{s.resumen}</p></Portadilla>
      <div className="ancho grid gap-12 py-12 lg:grid-cols-[1fr_20rem] md:py-16">
        <div className="max-w-3xl space-y-10">
          {s.texto && <Texto>{s.texto}</Texto>}
          {s.documentos.length > 0 && (
            <section>
              <h2 className="mb-4 text-xl font-semibold">Qué documentos traer</h2>
              <ul className="list-disc space-y-2 pl-5">{s.documentos.map((x) => <li key={x}>{x}</li>)}</ul>
              <p className="mt-4 text-sm text-muted-foreground">Según el caso puede hacer falta algo más. Te lo confirmamos en la consulta.</p>
            </section>
          )}
          {s.preguntas.length > 0 && (
            <section><h2 className="mb-4 text-xl font-semibold">Preguntas frecuentes</h2><Preguntas lista={s.preguntas} /></section>
          )}
        </div>
        <aside className="space-y-8">
          <div className="tarjeta space-y-4">
            <h2 className="text-lg font-semibold">Consultá por tu caso</h2>
            <p className="text-sm">{d.nombre}<br />{direccionCompleta(d)}<br />{d.diasAtencion} de {d.horaAbre} a {d.horaCierra}</p>
            <a href={enlaceWhatsApp(d)} className="boton w-full">Escribir por WhatsApp</a>
            <a href={enlaceTelefono(d.telefonos[0])} className="boton-borde w-full">Llamar al {d.telefonos[0]}</a>
          </div>
          <nav aria-label="Otros servicios">
            <h2 className="mb-3 font-semibold">Otros servicios</h2>
            <ul className="space-y-2 text-sm">
              {c.servicios.filter((x) => x.slug !== s.slug).map((x) => <li key={x.slug}><Link href={`/servicios/${x.slug}`} className="hover:underline">{x.titulo}</Link></li>)}
            </ul>
          </nav>
        </aside>
      </div>
    </>
  )
}
