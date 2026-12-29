'use client'

import { ArrowLeft, ExternalLink } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { accionSalir } from '@/app/panel/acciones'
import { SECCIONES } from '@/contenido/esquema'

/** En la compu, menú al costado. En el celular, una barra para volver al inicio, donde está todo. */
export function Navegacion({ nombre, admin }: { nombre: string; admin: boolean }) {
  const ruta = usePathname()
  const enInicio = ruta === '/panel'
  const extras: [string, string][] = [['/panel/historial', 'Historial'], ['/panel/claude', 'Usar con Claude'], ...(admin ? ([['/panel/usuarios', 'Usuarios']] as [string, string][]) : [])]
  const grupos: [string, string][][] = [[['/panel', 'Inicio']], Object.entries(SECCIONES).map(([s, t]) => [`/panel/${s}`, t]), extras]
  const verSitio = <a href="/" target="_blank" className="inline-flex min-h-11 items-center gap-2 hover:text-primary">Ver la web<ExternalLink className="h-4 w-4" aria-hidden /></a>
  const salir = <form action={accionSalir}><button className="min-h-11 text-white/70 hover:text-white">Salir</button></form>
  const enlace = ([href, texto]: [string, string]) => (
    <Link key={href} href={href} aria-current={ruta === href ? 'page' : undefined}
      className={`block rounded-md px-3 py-2 transition-colors ${ruta === href ? 'bg-primary font-medium text-black' : 'hover:bg-white/10'}`}>{texto}</Link>
  )
  return (
    <>
      <header className="sticky top-0 z-10 bg-[#1d1d1f] px-4 text-sm text-white md:hidden">
        <div className="flex min-h-14 items-center justify-between gap-4">
          {enInicio ? <span className="truncate font-semibold">{nombre}</span> : <Link href="/panel" className="-ml-2 inline-flex min-h-11 items-center gap-2 px-2 font-medium"><ArrowLeft className="h-5 w-5" aria-hidden />Inicio</Link>}
          {verSitio}
        </div>
        {enInicio && <nav aria-label="Más opciones" className="flex items-center gap-x-5 border-t border-white/15">{extras.map(([href, texto]) => <Link key={href} href={href} className="flex min-h-11 items-center">{texto}</Link>)}<span className="ml-auto">{salir}</span></nav>}
      </header>
      <aside className="hidden bg-[#1d1d1f] text-sm text-white md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col">
        <div className="p-5 pb-3"><p className="font-semibold leading-snug">{nombre}</p>{verSitio}</div>
        <nav aria-label="Panel" className="flex-1 overflow-y-auto px-3">{grupos.map((g, i) => <div key={i} className="mb-5 space-y-1">{g.map(enlace)}</div>)}</nav>
        <div className="border-t border-white/15 px-6 py-2">{salir}</div>
      </aside>
    </>
  )
}
