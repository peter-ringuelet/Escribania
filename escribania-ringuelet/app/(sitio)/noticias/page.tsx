import type { Metadata } from 'next'
import { TarjetasNoticias } from '@/componentes/Bloques'
import { DatosEstructurados } from '@/componentes/DatosEstructurados'
import { Portadilla } from '@/componentes/Portadilla'
import { leerContenido } from '@/lib/contenido'
import { noticiasVisibles } from '@/lib/noticias'
import { metadatos, migas } from '@/lib/seo'

export const metadata: Metadata = metadatos('/noticias', 'Noticias notariales | Escribanía Ringuelet Scatolini', 'Novedades sobre impuestos, escrituras y normativa notarial en la provincia de Buenos Aires, explicadas por la escribanía.')

export default async function Noticias() {
  const noticias = noticiasVisibles((await leerContenido()).noticias)
  return (
    <>
      <DatosEstructurados fichas={[migas([['Noticias', '/noticias']])]} />
      <Portadilla titulo="Noticias notariales"><p>Impuestos, escrituras y normativa en la provincia de Buenos Aires.</p></Portadilla>
      <div className="ancho py-12 md:py-16">
        {noticias.length ? <TarjetasNoticias noticias={noticias} nivel="h2" /> : <p>Todavía no hay noticias publicadas.</p>}
      </div>
    </>
  )
}
