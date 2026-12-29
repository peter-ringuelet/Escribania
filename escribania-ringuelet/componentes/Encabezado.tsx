'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { useEffect, useState, type MouseEvent } from 'react'

const paginas = [
  ['/', 'Inicio', 'inicio'],
  ['/servicios', 'Servicios', 'servicios'],
  ['/nosotros', 'Nosotros', 'nosotros'],
  ['/noticias', 'Noticias', 'noticias'],
  ['/preguntas-frecuentes', 'Preguntas', ''],
  ['/contacto', 'Consulta', 'consulta'],
] as const

/** `ruta`: solo en la vista previa del panel, donde la página que se muestra no es la de la barra de direcciones. */
export function Encabezado({ nombre, ruta: dada }: { nombre: string; ruta?: string }) {
  const actual = usePathname()
  const ruta = dada ?? actual
  const [abierto, setAbierto] = useState(false)
  useEffect(() => setAbierto(false), [ruta])

  // En la portada el menú se desliza hasta la sección y la va marcando; en las demás páginas, navega.
  const [seccion, setSeccion] = useState('inicio')
  useEffect(() => {
    if (ruta !== '/') return
    const mirar = () => setSeccion(paginas.find(([, , id]) => {
      const r = id && document.getElementById(id)?.getBoundingClientRect()
      return r && r.top <= 100 && r.bottom > 100
    })?.[2] ?? '')
    mirar()
    addEventListener('scroll', mirar, { passive: true })
    return () => removeEventListener('scroll', mirar)
  }, [ruta])
  const ir = (id: string) => (e: MouseEvent) => {
    setAbierto(false)
    const destino = ruta === '/' && id && document.getElementById(id)
    if (!destino || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    if (id === 'inicio') scrollTo({ top: 0 })
    else destino.scrollIntoView()
  }

  const activa = (href: string, id: string) => (ruta === '/' ? id !== '' && seccion === id : href !== '/' && ruta.startsWith(href))
  const enlaces = (clase: string, menu = false) =>
    paginas.map(([href, texto, id], i) => (
      <Link key={href} href={href} onClick={ir(id)} aria-current={ruta === href ? 'page' : undefined} style={menu ? { animationDelay: `${i * 0.1}s` } : undefined}
        className={`${clase} transition-colors hover:text-primary ${activa(href, id) ? 'text-primary' : ''}`}>
        {texto}
        {menu && <span className="absolute -bottom-2 left-1/2 h-px w-0 bg-primary transition-all duration-300 group-hover:left-0 group-hover:w-full" />}
      </Link>
    ))

  return (
    <header className="sticky top-0 z-50 bg-[#1d1d1f] text-white">
      <div className="ancho flex h-16 items-center justify-between">
        <Link href="/" onClick={ir('inicio')} aria-label={`${nombre}, inicio`}>
          <Image src="/logoR.png" alt={nombre} width={150} height={62} className="h-auto w-[150px]" priority />
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-6 md:flex">{enlaces('text-sm font-medium')}</nav>
        <button type="button" className="-mr-2 p-2 transition duration-300 hover:text-primary aria-expanded:hover:rotate-90 md:hidden" aria-expanded={abierto} aria-controls="menu" onClick={() => setAbierto(!abierto)}>
          {abierto ? <X aria-hidden /> : <Menu aria-hidden />}
          <span className="sr-only">{abierto ? 'Cerrar menú' : 'Abrir menú'}</span>
        </button>
      </div>
      <nav id="menu" aria-label="Menú" hidden={!abierto} className="fixed inset-x-0 bottom-0 top-16 z-50 overflow-y-auto bg-[#1d1d1f] md:hidden">
        <div className="flex min-h-full flex-col items-center justify-center gap-8 px-6 py-8">{enlaces('entra-menu group relative text-3xl font-light', true)}</div>
      </nav>
    </header>
  )
}
