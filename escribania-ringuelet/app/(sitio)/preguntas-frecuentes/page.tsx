import type { Metadata } from 'next'
import Link from 'next/link'
import { DatosEstructurados } from '@/componentes/DatosEstructurados'
import { Portadilla } from '@/componentes/Portadilla'
import { Preguntas } from '@/componentes/Preguntas'
import { leerContenido } from '@/lib/contenido'
import { fichaPreguntas, metadatos, migas } from '@/lib/seo'

export const metadata: Metadata = metadatos('/preguntas-frecuentes', 'Preguntas frecuentes | Escribanía en Canning', 'Dónde queda la escribanía, qué documentos llevar, cómo pedir una consulta y dudas comunes sobre escrituras, poderes y donaciones.')

export default async function PreguntasFrecuentes() {
  const { preguntas, servicios } = await leerContenido()
  return (
    <>
      <DatosEstructurados fichas={[fichaPreguntas(preguntas), migas([['Preguntas frecuentes', '/preguntas-frecuentes']])]} />
      <Portadilla titulo="Preguntas frecuentes" />
      <div className="ancho max-w-4xl space-y-12 py-12 md:py-16">
        <section><h2 className="sr-only">Sobre la escribanía</h2><Preguntas lista={preguntas} /></section>
        {servicios.filter((s) => s.preguntas.length).map((s) => (
          <section key={s.slug}>
            <h2 className="mb-4 text-xl font-semibold"><Link href={`/servicios/${s.slug}`} className="hover:underline">{s.titulo}</Link></h2>
            <Preguntas lista={s.preguntas} />
          </section>
        ))}
      </div>
    </>
  )
}
