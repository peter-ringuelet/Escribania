'use client'

import { startTransition, useEffect, useRef, useState, type MouseEvent } from 'react'
import { Encabezado } from '@/componentes/Encabezado'
import { PaginaContacto, PaginaInicio, PaginaNosotros, PaginaNoticia, PaginaNoticias, PaginaPreguntas, PaginaServicio, PaginaServicios } from '@/componentes/Paginas'
import { Pie } from '@/componentes/Pie'
import { WhatsApp } from '@/componentes/WhatsApp'
import type { Contenido, Seccion } from '@/contenido/esquema'
import { enlaceWhatsApp } from '@/lib/sitio'

/** Lo que el editor le manda a la vista previa. */
export type Cambio = { tipo: 'cambio'; seccion: Seccion; valor: unknown; ruta: string }

const GRIS = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"%3E%3Cpath fill="%23e5e5e5" d="M0 0h4v3H0z"/%3E%3C/svg%3E'
const esEnlace = (t: string) => { try { return Boolean(new URL(t)) } catch { return false } }

/** Mientras se escribe puede faltar algo que la web da por cargado: se completa solo para mostrarlo. */
function mostrable(c: Contenido): Contenido {
  const { datos, inicio, nosotros } = c
  return {
    ...c,
    datos: { ...datos, telefonos: datos.telefonos.length ? datos.telefonos : [''], instagram: esEnlace(datos.instagram) ? datos.instagram : '' },
    inicio: { ...inicio, imagen: inicio.imagen || GRIS },
    noticias: c.noticias.map((n) => (n.fecha ? n : { ...n, fecha: new Date().toLocaleDateString('en-CA') })),
    nosotros: { ...nosotros, imagen: nosotros.imagen || GRIS, bancos: nosotros.bancos.map((b) => ({ ...b, logo: b.logo || GRIS })) },
  }
}

function Pagina({ c, ruta }: { c: Contenido; ruta: string }) {
  const [, seccion, slug] = ruta.split('/')
  if (seccion === 'servicios') {
    const s = slug && c.servicios.find((x) => x.slug === slug)
    return s ? <PaginaServicio c={c} s={s} /> : <PaginaServicios c={c} />
  }
  if (seccion === 'noticias') {
    const n = slug && c.noticias.find((x) => x.slug === slug)
    return n ? <PaginaNoticia n={n} /> : <PaginaNoticias c={c} />
  }
  if (seccion === 'nosotros') return <PaginaNosotros c={c} />
  if (seccion === 'preguntas-frecuentes') return <PaginaPreguntas c={c} />
  if (seccion === 'contacto') return <PaginaContacto c={c} />
  return <PaginaInicio c={c} />
}

/** Lleva la vista hasta lo que acaba de cambiar, si no está en pantalla. */
function mostrarCambio(cambios: MutationRecord[]) {
  const tocados = cambios.map((m) => {
    const nodo = m.type === 'childList' ? (m.addedNodes[0] ?? m.target) : m.target
    return nodo instanceof HTMLElement ? nodo : nodo.parentElement
  }).filter((e): e is HTMLElement => Boolean(e?.isConnected))
  const e = tocados.find((x) => x.closest('main')) ?? tocados[0]
  if (!e) return
  e.closest('details:not([open])')?.setAttribute('open', '')
  const r = e.getBoundingClientRect()
  if (r.bottom < 64 || r.top > innerHeight - 40) e.scrollIntoView({ block: 'center' })
}

export function Vista({ publicado }: { publicado: Contenido }) {
  const [{ c, ruta }, setEstado] = useState<{ c: Contenido; ruta: string | null }>({ c: publicado, ruta: null })
  const caja = useRef<HTMLDivElement>(null)
  const pedida = useRef('')
  const hasta = useRef(0)

  useEffect(() => {
    const oir = (e: MessageEvent<Cambio>) => {
      if (e.origin !== location.origin || e.source !== parent || e.data?.tipo !== 'cambio') return
      const { seccion, valor, ruta: nueva } = e.data
      const cambiaRuta = nueva !== pedida.current
      pedida.current = nueva
      hasta.current = cambiaRuta ? 0 : Date.now() + 1500
      startTransition(() => setEstado((v) => ({ c: { ...v.c, [seccion]: valor }, ruta: cambiaRuta || !v.ruta ? nueva : v.ruta })))
    }
    addEventListener('message', oir)
    parent.postMessage({ tipo: 'vista-lista' }, location.origin)
    const mirar = new MutationObserver((m) => { if (Date.now() < hasta.current) mostrarCambio(m) })
    if (caja.current) mirar.observe(caja.current, { subtree: true, childList: true, characterData: true, attributeFilter: ['src'] })
    return () => { removeEventListener('message', oir); mirar.disconnect() }
  }, [])

  // Al cambiar de página se empieza de arriba, salvo que el enlace vaya a una sección.
  const ancla = useRef('')
  const irAlAncla = () => {
    const destino = document.getElementById(ancla.current)
    ancla.current = ''
    if (destino) destino.scrollIntoView({ behavior: 'instant' })
    else scrollTo({ top: 0, behavior: 'instant' })
  }
  useEffect(irAlAncla, [ruta])

  // Los enlaces de la web funcionan adentro de la vista; lo que sale de la web (WhatsApp, teléfono, redes) no se abre.
  const tocar = (e: MouseEvent) => {
    const a = (e.target as Element).closest('a')
    if (!a) return
    e.preventDefault()
    if (a.origin !== location.origin || a.pathname.endsWith('.pdf') || a.pathname.startsWith('/archivos')) return e.stopPropagation()
    if (ruta === '/' && a.closest('header') && a.pathname !== '/preguntas-frecuentes') return // Se desliza sola, como en la web.
    hasta.current = 0
    ancla.current = a.hash.slice(1)
    if (a.pathname === location.pathname || a.pathname === ruta) irAlAncla()
    else setEstado((v) => ({ ...v, ruta: a.pathname }))
  }

  if (!ruta) return <div ref={caja} />
  const lista = mostrable(c)
  return (
    <div ref={caja} className="min-h-screen bg-white" onClickCapture={tocar} onSubmitCapture={(e) => { e.preventDefault(); e.stopPropagation() }}>
      <Encabezado nombre={lista.datos.nombre} ruta={ruta} />
      <main className="overflow-x-clip"><Pagina c={lista} ruta={ruta} /></main>
      <Pie contenido={lista} />
      <WhatsApp href={enlaceWhatsApp(lista.datos)} />
    </div>
  )
}
