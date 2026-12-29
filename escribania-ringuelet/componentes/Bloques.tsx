import Image from 'next/image'
import Link from 'next/link'
import type { Contenido, Noticia, Servicio } from '@/contenido/esquema'
import { Aparece, PAREJA, RAPIDA } from './Aparece'
import { TarjetaNoticia } from './Carrusel'
import { Icono } from './Icono'
import { Texto } from './Texto'

export function TarjetasServicios({ servicios, nivel: H = 'h3' }: { servicios: Servicio[]; nivel?: 'h2' | 'h3' }) {
  return (
    <Aparece como="ul" desde="none" dura={0.8} className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {servicios.map((s, i) => (
        <Aparece como="li" key={s.slug} desde="translateY(40px)" dura={[0.2, 0.5]} demora={[0.05 * (i % 3), 0.15 * (i % 3)]} curva={RAPIDA} margen="-100px">
          <Link href={`/servicios/${s.slug}`} className="tarjeta block h-full border-muted !shadow-sm transition-all duration-500 hover:scale-[1.03] hover:!shadow-md">
            <H className="mb-6 flex items-center gap-2 font-semibold leading-none tracking-tight"><Icono nombre={s.icono} className="h-5 w-5 shrink-0 text-secondary" />{s.titulo}</H>
            <p className="text-sm text-muted-foreground">{s.resumen}</p>
          </Link>
        </Aparece>
      ))}
    </Aparece>
  )
}

export function TarjetasNoticias({ noticias, nivel }: { noticias: Noticia[]; nivel?: 'h2' | 'h3' }) {
  return (
    <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {noticias.map((n, i) => <Aparece como="li" key={n.slug} desde="translateX(200px)" dura={0.8} demora={0.2 + (i % 3) * 0.2} curva={PAREJA}><TarjetaNoticia n={n} nivel={nivel} /></Aparece>)}
    </ul>
  )
}

export function Equipo({ nosotros, breve }: { nosotros: Contenido['nosotros']; breve?: boolean }) {
  return (
    <ul className="grid gap-8 md:grid-cols-3">
      {nosotros.equipo.map((p, i) => (
        <Aparece como="li" key={p.nombre} desde="translateX(100px)" dura={[0.2, 0.3]} demora={[0.3 + i * 0.05, 0.6 + i * 0.1]} className="tarjeta text-center">
          {p.foto ? (
            <Image src={p.foto} alt={`${p.nombre}, ${p.rol.toLowerCase()}`} width={128} height={128} className="mx-auto mb-6 h-32 w-32 rounded-full object-cover" />
          ) : null}
          <h3 className="text-xl font-semibold">{p.nombre}</h3>
          <p className="text-muted-foreground">{p.rol}</p>
          {!breve && p.descripcion && <p className="mt-3 text-sm text-muted-foreground">{p.descripcion}</p>}
        </Aparece>
      ))}
    </ul>
  )
}

export function Trayectoria({ nosotros }: { nosotros: Contenido['nosotros'] }) {
  return (
    <ol className="mx-auto max-w-3xl space-y-8">
      {nosotros.trayectoria.map((t, i) => (
        <Aparece como="li" key={t.anio + t.titulo} desde="translateX(200px)" dura={0.8} demora={0.2 + i * 0.1} curva={PAREJA} className="flex items-start gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary font-bold">{t.anio}</span>
          <div className="tarjeta flex-1"><h3 className="mb-6 font-semibold leading-none tracking-tight">{t.titulo}</h3><p className="text-muted-foreground">{t.descripcion}</p></div>
        </Aparece>
      ))}
    </ol>
  )
}

export function Bancos({ nosotros }: { nosotros: Contenido['nosotros'] }) {
  if (!nosotros.bancos.length) return null
  return (
    <section id="clientes" className="ancho py-16 md:py-24">
      <Aparece como="h2" dura={0.6} curva={PAREJA} className="titulo mb-12">Notarios de la Nómina de las siguientes entidades bancarias</Aparece>
      <ul className="grid grid-cols-1 items-center gap-8 md:grid-cols-3">
        {nosotros.bancos.map((b, i) => (
          <Aparece como="li" key={b.nombre} desde="translateX(200px)" demora={[0.1 + i * 0.1, 0.15 + i * 0.2]} curva={RAPIDA} className="flex justify-center"><Image src={b.logo} alt={b.nombre} loading="eager" width={200} height={100} className="h-auto max-h-24 w-[200px] object-contain grayscale transition-all duration-500 hover:grayscale-0" /></Aparece>
        ))}
      </ul>
    </section>
  )
}

export function QuienesSomos({ nosotros }: { nosotros: Contenido['nosotros'] }) {
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="space-y-4">
        {nosotros.texto.split(/\n\s*\n/).map((p, i) => <Aparece key={i} dura={0.3} demora={Math.min(0.1 * (i + 1), 0.5)}><Texto>{p}</Texto></Aparece>)}
      </div>
      <Aparece dura={0.3} demora={0.4} className="relative h-64 md:h-auto md:min-h-80"><Image src={nosotros.imagen} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="rounded-lg object-cover" /></Aparece>
    </div>
  )
}
