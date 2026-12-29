'use client'

import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from 'react'

type Tiempo = number | [celular: number, compu: number]
const par = (t: Tiempo) => (Array.isArray(t) ? t : [t, t])

export const RAPIDA = 'cubic-bezier(.22,1,.36,1)'
export const PAREJA = 'cubic-bezier(.25,.1,.25,1)'

/** Entra una sola vez, al llegar a la pantalla. `ya`: al abrir la página, sin esperar al código. Tiempos en segundos. */
export function Aparece({ como: Como = 'div', desde = 'translateY(20px)', dura = [0.3, 0.5], demora = 0, curva = 'ease-out', margen = '0px', ya = false, className, children }: {
  como?: ElementType; desde?: string; dura?: Tiempo; demora?: Tiempo; curva?: string; margen?: string; ya?: boolean; className?: string; children?: ReactNode
}) {
  const ref = useRef<HTMLElement>(null)
  const [visto, setVisto] = useState(ya)
  useEffect(() => {
    if (visto || !ref.current) return
    const mirar = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) setVisto(true) }, { rootMargin: margen })
    mirar.observe(ref.current)
    return () => mirar.disconnect()
  }, [visto, margen])
  const [duraCel, duraPc] = par(dura)
  const [demoraCel, demoraPc] = par(demora)
  const estilo = { '--desde': desde, '--curva': curva, '--dura-cel': `${duraCel}s`, '--dura-pc': `${duraPc}s`, '--demora-cel': `${demoraCel}s`, '--demora-pc': `${demoraPc}s` } as CSSProperties
  return <Como ref={ref} data-aparece={visto ? 'si' : 'no'} style={estilo} className={className}>{children}</Como>
}
