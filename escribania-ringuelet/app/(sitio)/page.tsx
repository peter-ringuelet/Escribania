import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Aparece, RAPIDA } from '@/componentes/Aparece'
import { Bancos, Equipo, QuienesSomos, TarjetasServicios, Trayectoria } from '@/componentes/Bloques'
import { Carrusel } from '@/componentes/Carrusel'
import { Contacto } from '@/componentes/Contacto'
import { Icono } from '@/componentes/Icono'
import { leerContenido } from '@/lib/contenido'
import { noticiasVisibles } from '@/lib/noticias'
import { metadatos } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const { inicio } = await leerContenido()
  return metadatos('/', inicio.tituloSeo, inicio.descripcionSeo)
}

export default async function Inicio() {
  const c = await leerContenido()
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
