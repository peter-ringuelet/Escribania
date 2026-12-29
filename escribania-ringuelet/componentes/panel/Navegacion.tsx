'use client'

import { ArrowLeft, ExternalLink, History, Home, KeyRound, LogOut, Sparkles, type LucideIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { accionSalir } from '@/app/panel/acciones'
import { SECCIONES, type Seccion } from '@/contenido/esquema'
import { DIBUJOS } from './dibujos'

type Item = [href: string, texto: string, Dibujo: LucideIcon]

/** En la compu, menú al costado. En el celular, una barra para volver al inicio, donde está todo. */
export function Navegacion({ nombre, admin }: { nombre: string; admin: boolean }) {
  const ruta = usePathname()
  const enInicio = ruta === '/panel'
  const secciones = Object.entries(SECCIONES).map(([s, t]): Item => [`/panel/${s}`, t, DIBUJOS[s as Seccion]])
  const extras: Item[] = [['/panel/historial', 'Historial', History], ['/panel/claude', 'Usar con Claude', Sparkles], ...(admin ? [['/panel/usuarios', 'Usuarios', KeyRound] as Item] : [])]
  const logo = <Image src="/logoR.png" alt="Escribanía Ringuelet Scatolini" width={150} height={62} className="h-auto w-[150px]" priority />
  const fila = 'flex min-h-10 w-full items-center gap-3 rounded-md px-3 text-left transition-colors'
  const enlace = ([href, texto, Dibujo]: Item) => {
    const aca = ruta === href
    return (
      <li key={href}>
        <Link href={href} aria-current={aca ? 'page' : undefined} className={`${fila} ${aca ? 'bg-white/10 font-medium text-white' : 'text-white/75 hover:bg-white/5 hover:text-white'}`}>
          <Dibujo className={`h-[18px] w-[18px] shrink-0 ${aca ? 'text-primary' : ''}`} aria-hidden />{texto}
        </Link>
      </li>
    )
  }
  const grupo = (titulo: string, items: Item[]) => (
    <div className="mt-6"><p className="mb-2 px-3 text-xs text-white/50">{titulo}</p><ul className="space-y-0.5">{items.map(enlace)}</ul></div>
  )
  return (
    <>
      <header className="sticky top-0 z-20 bg-[#1d1d1f] px-4 text-sm text-white md:hidden">
        <div className="flex min-h-16 items-center justify-between gap-4">
          {enInicio ? logo : <Link href="/panel" className="-ml-2 inline-flex min-h-11 items-center gap-2 px-2 font-medium"><ArrowLeft className="h-5 w-5" aria-hidden />Inicio</Link>}
          <form action={accionSalir}><button className="inline-flex min-h-11 items-center gap-2 text-white/75"><LogOut className="h-4 w-4" aria-hidden />Salir</button></form>
        </div>
      </header>
      <aside className="hidden bg-[#1d1d1f] text-sm text-white md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col">
        <Link href="/panel" aria-label="Inicio del panel" className="block px-6 pb-2 pt-6">{logo}</Link>
        <nav aria-label="Panel" className="flex-1 overflow-y-auto px-3 pb-4">
          <ul className="mt-4">{enlace(['/panel', 'Inicio', Home])}</ul>
          {grupo('Tu web', secciones)}
          {grupo('Más', extras)}
        </nav>
        <div className="border-t border-white/10 p-3">
          <a href="/" target="_blank" className={`${fila} text-white/75 hover:bg-white/5 hover:text-white`}><ExternalLink className="h-[18px] w-[18px]" aria-hidden />Abrir la web publicada</a>
          <form action={accionSalir}><button title={nombre} className={`${fila} text-white/75 hover:bg-white/5 hover:text-white`}><LogOut className="h-[18px] w-[18px]" aria-hidden />Salir</button></form>
        </div>
      </aside>
    </>
  )
}

/** Lo que en el celular no entra en la barra: va al pie del inicio. */
export function MasOpciones({ admin }: { admin: boolean }) {
  const items: [string, string, LucideIcon, boolean?][] = [['/panel/historial', 'Historial', History], ['/panel/claude', 'Usar con Claude', Sparkles], ...(admin ? [['/panel/usuarios', 'Usuarios', KeyRound] as [string, string, LucideIcon]] : []), ['/', 'Abrir la web publicada', ExternalLink, true]]
  return (
    <ul className="mt-6 divide-y rounded-lg border bg-white md:hidden">
      {items.map(([href, texto, Dibujo, afuera]) => <li key={href}><Link href={href} target={afuera ? '_blank' : undefined} className="flex min-h-12 items-center gap-3 px-4 text-sm"><Dibujo className="h-[18px] w-[18px]" aria-hidden />{texto}</Link></li>)}
    </ul>
  )
}
