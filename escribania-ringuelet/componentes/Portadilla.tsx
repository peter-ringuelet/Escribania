import Link from 'next/link'
import type { ReactNode } from 'react'

/** Cabecera de las páginas interiores: camino, título y bajada. */
export function Portadilla({ camino = [], titulo, children }: { camino?: [string, string][]; titulo: string; children?: ReactNode }) {
  return (
    <div className="border-b bg-muted">
      <div className="ancho py-10 md:py-14">
        <nav aria-label="Estás en" className="mb-4 flex flex-wrap gap-x-2 text-sm text-muted-foreground">
          {[['Inicio', '/'] as [string, string], ...camino].map(([texto, href]) => (
            <span key={href} className="flex gap-2"><Link href={href} className="hover:underline">{texto}</Link><span aria-hidden>/</span></span>
          ))}
        </nav>
        <h1 className="max-w-4xl text-balance text-3xl font-bold md:text-4xl">{titulo}</h1>
        {children && <div className="mt-4 max-w-3xl text-lg text-muted-foreground">{children}</div>}
      </div>
    </div>
  )
}
