import type { Metadata } from 'next'
import { DatosEstructurados } from '@/componentes/DatosEstructurados'
import { PaginaPreguntas } from '@/componentes/Paginas'
import { leerContenido } from '@/lib/contenido'
import { fichaPreguntas, metadatos, migas } from '@/lib/seo'

export const metadata: Metadata = metadatos('/preguntas-frecuentes', 'Preguntas frecuentes | Escribanía en Canning', 'Dónde queda la escribanía, qué documentos llevar, cómo pedir una consulta y dudas comunes sobre escrituras, poderes y donaciones.')

export default async function PreguntasFrecuentes() {
  const c = await leerContenido()
  return (
    <>
      <DatosEstructurados fichas={[fichaPreguntas(c.preguntas), migas([['Preguntas frecuentes', '/preguntas-frecuentes']])]} />
      <PaginaPreguntas c={c} />
    </>
  )
}
