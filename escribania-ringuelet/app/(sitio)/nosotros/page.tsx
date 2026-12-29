import type { Metadata } from 'next'
import { DatosEstructurados } from '@/componentes/DatosEstructurados'
import { PaginaNosotros } from '@/componentes/Paginas'
import { leerContenido } from '@/lib/contenido'
import { metadatos, migas, refEscribania } from '@/lib/seo'
import { SITIO } from '@/lib/sitio'

export async function generateMetadata(): Promise<Metadata> {
  const { datos: d } = await leerContenido()
  return metadatos('/nosotros', `Escribanos en ${d.localidad}, desde ${d.fundada} | Ringuelet Scatolini`, `Quiénes somos: ${d.registro}, fundada en ${d.fundada}. Conocé a los escribanos y la historia de la escribanía en ${d.partido} y ${d.localidad}.`)
}

export default async function Nosotros() {
  const c = await leerContenido()
  return (
    <>
      <DatosEstructurados fichas={[{ '@type': 'AboutPage', url: `${SITIO}/nosotros`, about: refEscribania }, migas([['Nosotros', '/nosotros']])]} />
      <PaginaNosotros c={c} />
    </>
  )
}
