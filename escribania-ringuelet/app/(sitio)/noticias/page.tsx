import type { Metadata } from 'next'
import { DatosEstructurados } from '@/componentes/DatosEstructurados'
import { PaginaNoticias } from '@/componentes/Paginas'
import { leerContenido } from '@/lib/contenido'
import { metadatos, migas } from '@/lib/seo'

export const metadata: Metadata = metadatos('/noticias', 'Noticias notariales | Escribanía Ringuelet Scatolini', 'Novedades sobre impuestos, escrituras y normativa notarial en la provincia de Buenos Aires, explicadas por la escribanía.')

export default async function Noticias() {
  const c = await leerContenido()
  return (
    <>
      <DatosEstructurados fichas={[migas([['Noticias', '/noticias']])]} />
      <PaginaNoticias c={c} />
    </>
  )
}
