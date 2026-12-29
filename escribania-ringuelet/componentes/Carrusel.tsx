'use client'

import { Calendar, ChevronLeft, ChevronRight, FileDown } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { Noticia } from '@/contenido/esquema'
import { fechaLarga } from '@/lib/sitio'
import { Aparece, PAREJA } from './Aparece'

const flecha = 'flex h-10 w-10 items-center justify-center rounded-md bg-white/80 shadow-md transition-colors hover:bg-white disabled:pointer-events-none disabled:opacity-50'

export function Carrusel({ noticias }: { noticias: Noticia[] }) {
  const [actual, setActual] = useState(0)
  const [aLaVista, setALaVista] = useState(3)
  useEffect(() => {
    const medir = () => setALaVista(innerWidth < 768 ? 1 : innerWidth < 1024 ? 2 : 3)
    medir()
    addEventListener('resize', medir)
    return () => removeEventListener('resize', medir)
  }, [])

  const ultima = Math.max(0, noticias.length - aLaVista)
  const i = Math.min(actual, ultima)
  return (
    <>
      <div className="relative">
        <div className="overflow-hidden">
          <ul className="flex transition-transform duration-300 ease-out" style={{ transform: `translateX(-${i * (100 / aLaVista)}%)` }}>
            {noticias.map((n, k) => (
              <li key={n.slug} inert={k < i || k >= i + aLaVista} className="w-full flex-none px-2 md:w-1/2 lg:w-1/3"><Aparece desde="translateX(200px)" dura={0.8} demora={0.2 + (k % 3) * 0.2} curva={PAREJA} className="h-full"><TarjetaNoticia n={n} /></Aparece></li>
            ))}
          </ul>
        </div>
        {ultima > 0 && (
          <div className="pointer-events-none absolute left-0 right-0 top-1/2 flex -translate-y-1/2 justify-between px-2 [&>button]:pointer-events-auto">
            <button type="button" className={flecha} aria-label="Noticias anteriores" disabled={i === 0} onClick={() => setActual(i - 1)}><ChevronLeft className="h-4 w-4" aria-hidden /></button>
            <button type="button" className={flecha} aria-label="Más noticias" disabled={i === ultima} onClick={() => setActual(i + 1)}><ChevronRight className="h-4 w-4" aria-hidden /></button>
          </div>
        )}
      </div>
      {ultima > 0 && (
        <div className="mt-4 flex justify-center">
          {Array.from({ length: ultima + 1 }, (_, k) => (
            <button key={k} type="button" aria-label={`Ir a la noticia ${k + 1}`} aria-current={k === i} onClick={() => setActual(k)} className={`mx-1 h-2 w-2 rounded-full ${k === i ? 'bg-primary' : 'bg-gray-300'}`} />
          ))}
        </div>
      )}
    </>
  )
}

export function TarjetaNoticia({ n, nivel: H = 'h3' }: { n: Noticia; nivel?: 'h2' | 'h3' }) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border bg-card shadow">
      {n.imagen && <div className="relative h-48 overflow-hidden"><Image src={n.imagen} alt="" fill sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-300 hover:scale-105" /></div>}
      <div className="flex grow flex-col space-y-1.5 p-6">
        <p className="mb-2 flex items-center gap-2 text-sm text-muted-foreground"><Calendar className="h-4 w-4" aria-hidden /><time dateTime={n.fecha}>{fechaLarga(n.fecha)}</time></p>
        <H className="line-clamp-3 min-h-[5rem] text-lg font-semibold tracking-tight"><Link href={`/noticias/${n.slug}`} className="underline-offset-4 hover:underline">{n.titulo}</Link></H>
        <p className="line-clamp-6 min-h-[8.5rem] text-sm text-muted-foreground">{n.resumen}</p>
      </div>
      {n.pdf && <div className="p-6 pt-0"><a href={n.pdf} target="_blank" rel="noopener noreferrer" className="boton-borde w-full !min-h-10"><FileDown className="h-4 w-4" aria-hidden />Descargar PDF</a></div>}
    </div>
  )
}
