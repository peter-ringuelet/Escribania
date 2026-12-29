'use client'

import { Check, ChevronDown } from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'

type Opcion = readonly [valor: string, texto: string]

/** Lista desplegable propia, igual en todos los navegadores. Se maneja también con el teclado. Con `name` viaja en el formulario. */
export function Desplegable({ opciones, valor, onChange, nombre, id: idDado, name, vacio = 'Elegí una opción', className = 'campo', mal }: {
  opciones: readonly Opcion[]; valor: string; onChange: (v: string) => void; nombre: string; id?: string; name?: string; vacio?: string; className?: string; mal?: boolean
}) {
  const propio = useId()
  const id = idDado ?? propio
  const [abierto, setAbierto] = useState(false)
  const [marcada, setMarcada] = useState(0)
  const lista = useRef<HTMLUListElement>(null)
  const buscado = useRef({ texto: '', hasta: 0 })
  const elegida = opciones.findIndex(([v]) => v === valor)

  const abrir = () => { setMarcada(Math.max(0, elegida)); setAbierto(true) }
  const elegir = (i: number) => { onChange(opciones[i][0]); setAbierto(false) }
  useEffect(() => {
    if (!abierto) return
    lista.current?.scrollIntoView({ block: 'nearest' })
  }, [abierto])
  useEffect(() => {
    const l = lista.current
    const o = l?.children[marcada] as HTMLElement | undefined
    if (!abierto || !l || !o) return
    if (o.offsetTop < l.scrollTop) l.scrollTop = o.offsetTop - 4
    else if (o.offsetTop + o.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = o.offsetTop + o.offsetHeight - l.clientHeight + 4
  }, [abierto, marcada])

  const tecla = (e: KeyboardEvent) => {
    const ultima = opciones.length - 1
    if (!abierto) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); abrir() }
      return
    }
    const mover: Record<string, number> = { ArrowDown: Math.min(ultima, marcada + 1), ArrowUp: Math.max(0, marcada - 1), Home: 0, End: ultima }
    if (e.key in mover) { e.preventDefault(); setMarcada(mover[e.key]) }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); elegir(marcada) }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setAbierto(false) }
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      const b = buscado.current
      b.texto = (Date.now() < b.hasta ? b.texto : '') + e.key.toLowerCase()
      b.hasta = Date.now() + 700
      const i = opciones.findIndex(([, t]) => t.toLowerCase().startsWith(b.texto))
      if (i >= 0) setMarcada(i)
    }
  }

  return (
    <div className="relative">
      {name && <input type="hidden" name={name} value={valor} />}
      <button type="button" id={id} role="combobox" aria-label={nombre} aria-haspopup="listbox" aria-expanded={abierto} aria-controls={`${id}-lista`} aria-invalid={mal || undefined}
        aria-activedescendant={abierto ? `${id}-${marcada}` : undefined} onClick={() => (abierto ? setAbierto(false) : abrir())} onKeyDown={tecla} onBlur={() => setAbierto(false)}
        className={`${className} !flex items-center justify-between gap-2 text-left`}>
        <span className="truncate">{elegida >= 0 ? opciones[elegida][1] : vacio}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 opacity-50 transition-transform ${abierto ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {abierto && (
        <ul ref={lista} id={`${id}-lista`} role="listbox" aria-label={nombre} onMouseDown={(e) => e.preventDefault()}
          className="absolute inset-x-0 top-full z-30 mt-1 max-h-72 scroll-mb-24 overflow-y-auto rounded-md border bg-white p-1 text-sm text-black shadow-md">
          {opciones.map(([v, t], i) => (
            <li key={v} id={`${id}-${i}`} role="option" aria-selected={i === elegida} onMouseMove={() => i !== marcada && setMarcada(i)} onClick={() => elegir(i)}
              className={`flex cursor-pointer items-center justify-between gap-2 rounded-sm px-2 py-2 ${i === marcada ? 'bg-accent' : ''}`}>
              {t}{i === elegida && <Check className="h-4 w-4 shrink-0" aria-hidden />}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
