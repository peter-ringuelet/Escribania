import { ArrowRight, FileDown } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import type { Contenido, Noticia, Servicio } from '@/contenido/esquema'
import { noticiasVisibles } from '@/lib/noticias'
import { direccionCompleta, enlaceTelefono, enlaceWhatsApp, fechaLarga } from '@/lib/sitio'
import { Aparece, RAPIDA } from './Aparece'
import { Bancos, Equipo, QuienesSomos, TarjetasNoticias, TarjetasServicios, Trayectoria } from './Bloques'
import { Carrusel } from './Carrusel'
import { Contacto } from './Contacto'
import { Icono } from './Icono'
import { Portadilla } from './Portadilla'
import { Preguntas } from './Preguntas'
import { Texto } from './Texto'

// Lo que se ve en cada página. Lo usan la web y la vista previa del panel, así son siempre iguales.

export function PaginaInicio({ c }: { c: Contenido }) {
  const { inicio, nosotros } = c
  const noticias = noticiasVisibles(c.noticias).slice(0, 6)
  return (
    <>
      <section id="inicio" className="relative flex min-h-[100dvh] items-center sm:min-h-[55vh] md:min-h-[60vh] lg:min-h-[65vh]">
        <Aparece ya desde="none" className="absolute inset-0">
          <Image src={inicio.imagen} alt="" fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-black/50" />
        </Aparece>
        <div className="ancho relative flex flex-col items-center py-12 text-center text-white sm:py-20 md:py-24">
          <Aparece como="h1" ya className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl">
            {inicio.titulo} {inicio.tituloDestacado && <Aparece como="span" ya demora={[0.1, 0.15]} className="inline-block text-primary">{inicio.tituloDestacado}</Aparece>}
          </Aparece>
          <Aparece como="p" ya demora={[0.2, 0.25]} className="mx-auto mt-6 max-w-[700px] md:text-xl">{inicio.bajada}</Aparece>
          <Aparece ya demora={[0.3, 0.35]} className="mt-8 flex flex-col gap-4 min-[400px]:flex-row">
            <Aparece ya demora={[0.4, 0.45]} className="flex"><Link href="#consulta" className="boton w-full">Solicitar Consulta <ArrowRight className="h-4 w-4" aria-hidden /></Link></Aparece>
            <Aparece ya demora={[0.5, 0.55]} className="flex"><Link href="#servicios" className="inline-flex w-full min-h-11 items-center justify-center rounded-md border border-white px-8 py-2 text-sm font-medium transition-colors hover:bg-secondary hover:text-secondary-foreground">Conocer Servicios</Link></Aparece>
          </Aparece>
        </div>
      </section>

      <section aria-label="Sobre la escribanía" className="border-t border-[#231f20] bg-white">
        <div className="ancho grid gap-8 py-12 md:grid-cols-4 md:py-16">
        {inicio.destacados.map((d, i) => (
          <Aparece key={d.titulo} desde="translateX(200px)" demora={[0.1 + i * 0.1, 0.15 + i * 0.2]} curva={RAPIDA} className="flex items-start gap-4">
            <Icono nombre={d.icono} className="h-6 w-6 shrink-0 text-secondary" />
            <div><h2 className="font-semibold">{d.titulo}</h2><p className="text-sm">{d.descripcion}</p></div>
          </Aparece>
        ))}
        </div>
      </section>

      <section id="servicios" className="ancho py-16 md:py-24">
        <Aparece como="h2" dura={[0.2, 0.5]} curva={RAPIDA} className="titulo mb-8">Nuestros Servicios</Aparece>
        <TarjetasServicios servicios={c.servicios} />
      </section>

      <section id="nosotros" className="ancho py-16 md:py-24">
        <Aparece como="h2" dura={[0.2, 0.5]} className="titulo mb-12">Quiénes Somos</Aparece>
        <QuienesSomos nosotros={nosotros} />
        <Aparece como="h2" dura={0.3} demora={0.3} className="mb-8 mt-16 text-center text-2xl font-semibold">Nuestro Equipo</Aparece>
        <Equipo nosotros={nosotros} breve />
      </section>

      <section id="trayectoria" className="ancho py-16 md:py-24">
        <Aparece como="h2" dura={0.3} className="titulo mb-12">Nuestra Trayectoria</Aparece>
        <Trayectoria nosotros={nosotros} />
      </section>

      <Bancos nosotros={nosotros} />

      {noticias.length > 0 && (
        <section id="noticias" className="bg-gray-50 py-16 md:py-24">
          <div className="ancho">
            <Aparece como="h2" curva={RAPIDA} className="titulo mb-8">Noticias</Aparece>
            <Carrusel noticias={noticias} />
          </div>
        </section>
      )}

      <section id="consulta" className="bg-gray-50 py-16 md:py-24">
        <div className="ancho">
          <Aparece como="h2" dura={0.3} className="titulo mb-8">Solicitar Consulta</Aparece>
          <Contacto contenido={c} />
        </div>
      </section>
    </>
  )
}

export function PaginaServicios({ c: { servicios, datos } }: { c: Contenido }) {
  return (
    <>
      <Portadilla titulo={`Servicios notariales en ${datos.localidad} y ${datos.partido}`}>
        <p>En cada servicio explicamos de qué se trata, cómo es el proceso y qué documentos hacen falta.</p>
      </Portadilla>
      <div className="ancho py-12 md:py-16"><TarjetasServicios servicios={servicios} nivel="h2" /></div>
    </>
  )
}

export function PaginaServicio({ c, s }: { c: Contenido; s: Servicio }) {
  const { datos: d } = c
  return (
    <>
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

export function PaginaNosotros({ c: { nosotros, datos: d } }: { c: Contenido }) {
  return (
    <>
      <Portadilla titulo={`Escribanos en ${d.localidad} y ${d.partido} desde ${d.fundada}`}><p>{d.registro}</p></Portadilla>
      <div className="ancho py-12 md:py-16"><QuienesSomos nosotros={nosotros} /></div>
      <section className="ancho py-12"><h2 className="titulo mb-10">Nuestro equipo</h2><Equipo nosotros={nosotros} /></section>
      <section className="ancho py-12"><h2 className="titulo mb-10">Nuestra trayectoria</h2><Trayectoria nosotros={nosotros} /></section>
      <Bancos nosotros={nosotros} />
    </>
  )
}

export function PaginaNoticias({ c }: { c: Contenido }) {
  const noticias = noticiasVisibles(c.noticias)
  return (
    <>
      <Portadilla titulo="Noticias notariales"><p>Impuestos, escrituras y normativa en la provincia de Buenos Aires.</p></Portadilla>
      <div className="ancho py-12 md:py-16">
        {noticias.length ? <TarjetasNoticias noticias={noticias} nivel="h2" /> : <p>Todavía no hay noticias publicadas.</p>}
      </div>
    </>
  )
}

export function PaginaNoticia({ n }: { n: Noticia }) {
  const vieja = Date.now() - Date.parse(n.fecha) > 365 * 86400_000
  return (
    <>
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

export function PaginaPreguntas({ c: { preguntas, servicios } }: { c: Contenido }) {
  return (
    <>
      <Portadilla titulo="Preguntas frecuentes" />
      <div className="ancho max-w-4xl space-y-12 py-12 md:py-16">
        <section><h2 className="sr-only">Sobre la escribanía</h2><Preguntas lista={preguntas} /></section>
        {servicios.filter((s) => s.preguntas.length).map((s) => (
          <section key={s.slug}>
            <h2 className="mb-4 text-xl font-semibold"><Link href={`/servicios/${s.slug}`} className="hover:underline">{s.titulo}</Link></h2>
            <Preguntas lista={s.preguntas} />
          </section>
        ))}
      </div>
    </>
  )
}

export function PaginaContacto({ c }: { c: Contenido }) {
  return (
    <>
      <Portadilla titulo="Solicitar consulta"><p>Contanos qué necesitás y te respondemos por email o teléfono.</p></Portadilla>
      <div className="ancho py-12 md:py-16"><Contacto contenido={c} /></div>
    </>
  )
}
