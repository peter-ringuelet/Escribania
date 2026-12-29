'use client'

import { Maximize2, Monitor, Smartphone, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Seccion } from '@/contenido/esquema'
import type { Cambio } from './Vista'

/** Al lado del editor si entra; si no, se abre a pantalla completa. Muestra la web achicada, con lo que se va escribiendo. */
export function VistaPrevia({ seccion, valor, ruta, grande, onGrande }: { seccion: Seccion; valor: unknown; ruta: string; grande: boolean; onGrande: (g: boolean) => void }) {
  const marco = useRef<HTMLIFrameElement>(null)
  const caja = useRef<HTMLDivElement>(null)
  const cerrar = useRef<HTMLButtonElement>(null)
  const [celular, setCelular] = useState(false)
  // Escondida mide cero: hasta que se vea por primera vez, no se carga.
  const [medida, setMedida] = useState<{ w: number; h: number } | null>(null)

  useEffect(() => {
    const mirar = new ResizeObserver(([e]) => { const { width: w, height: h } = e.contentRect; if (w && h) setMedida({ w, h }) })
    if (caja.current) mirar.observe(caja.current)
    return () => mirar.disconnect()
  }, [])

  const mandar = useRef(() => {})
  useEffect(() => {
    const cambio: Cambio = { tipo: 'cambio', seccion, valor, ruta }
    mandar.current = () => marco.current?.contentWindow?.postMessage(cambio, location.origin)
    mandar.current()
  }, [seccion, valor, ruta])
  useEffect(() => {
    const oir = (e: MessageEvent) => { if (e.origin === location.origin && e.source === marco.current?.contentWindow && e.data?.tipo === 'vista-lista') mandar.current() }
    addEventListener('message', oir)
    return () => removeEventListener('message', oir)
  }, [])

  useEffect(() => {
    if (!grande) return
    const antes = document.activeElement as HTMLElement | null
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') onGrande(false) }
    addEventListener('keydown', tecla)
    document.documentElement.style.overflow = 'hidden'
    cerrar.current?.focus()
    return () => { removeEventListener('keydown', tecla); document.documentElement.style.overflow = ''; antes?.focus({ preventScroll: true }) }
  }, [grande, onGrande])

  const { w, h } = medida ?? { w: 0, h: 0 }
  const chica = w < 640 && grande
  const ancho = chica ? w : celular ? Math.min(390, w) : Math.max(1280, w)
  const escala = Math.min(1, w / ancho)
  const boton = 'inline-flex min-h-9 items-center gap-2 rounded px-3 text-sm'
  return (
    <section aria-label="Vista previa" data-vista {...(grande && { role: 'dialog', 'aria-modal': true })}
      className={grande ? 'fixed inset-0 z-50 flex flex-col bg-neutral-200' : 'sticky top-6 hidden h-[calc(100dvh-7.25rem)] flex-col overflow-hidden rounded-lg border bg-neutral-200 min-[1180px]:flex'}>
      <div className="flex min-h-14 items-center gap-2 border-b bg-white px-3">
        <p className="mr-auto pl-1 font-semibold">Vista previa</p>
        {!chica && (
          <div className="flex rounded-md bg-muted p-1">
            {([[false, 'Compu', Monitor], [true, 'Celular', Smartphone]] as const).map(([es, texto, Dibujo]) => (
              <button key={texto} type="button" aria-pressed={celular === es} onClick={() => setCelular(es)} className={`${boton} ${celular === es ? 'bg-white font-medium shadow-sm' : 'text-muted-foreground hover:text-black'}`}><Dibujo className="h-4 w-4" aria-hidden />{texto}</button>
            ))}
          </div>
        )}
        {grande
          ? <button ref={cerrar} type="button" onClick={() => onGrande(false)} className={`${boton} min-h-11 hover:bg-muted`}><X className="h-5 w-5" aria-hidden />Cerrar</button>
          : <button type="button" aria-label="Agrandar" title="Agrandar" onClick={() => onGrande(true)} className="grid h-11 w-11 place-items-center rounded-md hover:bg-muted"><Maximize2 className="h-4 w-4" aria-hidden /></button>}
      </div>
      <div ref={caja} className="relative min-h-0 flex-1 overflow-hidden">
        {medida && <iframe ref={marco} src="/panel/vista" title="La web, con tus cambios" className="absolute top-0 origin-top-left border-0 bg-white" style={{ width: ancho, height: h / escala, left: (w - ancho * escala) / 2, transform: `scale(${escala})` }} />}
      </div>
    </section>
  )
}
