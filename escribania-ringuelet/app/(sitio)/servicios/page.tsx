import type { Metadata } from 'next'
import { DatosEstructurados } from '@/componentes/DatosEstructurados'
import { PaginaServicios } from '@/componentes/Paginas'
import { leerContenido } from '@/lib/contenido'
import { metadatos, migas } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const { datos } = await leerContenido()
  return metadatos('/servicios', `Servicios notariales en ${datos.localidad} y ${datos.partido}`, `Compraventa de inmuebles, sucesiones, poderes, sociedades, certificaciones y actas en ${datos.localidad}. ${datos.registro}, desde ${datos.fundada}.`)
}

export default async function Servicios() {
  const c = await leerContenido()
  return (
    <>
      <DatosEstructurados fichas={[migas([['Servicios', '/servicios']])]} />
      <PaginaServicios c={c} />
    </>
  )
}
