import type { Pregunta } from '@/contenido/esquema'
import { Texto } from './Texto'

export function Preguntas({ lista }: { lista: Pregunta[] }) {
  return (
    <div className="divide-y rounded-lg border bg-card">
      {lista.map((p) => (
        <details key={p.pregunta} className="group px-5 py-4">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
            <h3>{p.pregunta}</h3>
            <span aria-hidden className="text-xl leading-6 transition-transform group-open:rotate-45">+</span>
          </summary>
          <div className="pt-3 text-muted-foreground"><Texto>{p.respuesta}</Texto></div>
        </details>
      ))}
    </div>
  )
}
