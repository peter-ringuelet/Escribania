import type { Metadata } from 'next'
import { TarjetasServicios } from '@/componentes/Bloques'
import { DatosEstructurados } from '@/componentes/DatosEstructurados'
import { Portadilla } from '@/componentes/Portadilla'
import { leerContenido } from '@/lib/contenido'
import { metadatos, migas } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const { datos } = await leerContenido()
  return metadatos('/servicios', `Servicios notariales en ${datos.localidad} y ${datos.partido}`, `Compraventa de inmuebles, sucesiones, poderes, sociedades, certificaciones y actas en ${datos.localidad}. ${datos.registro}, desde ${datos.fundada}.`)
}

export default async function Servicios() {
  const { servicios, datos } = await leerContenido()
  return (
    <>
      <DatosEstructurados fichas={[migas([['Servicios', '/servicios']])]} />
      <Portadilla titulo={`Servicios notariales en ${datos.localidad} y ${datos.partido}`}>
        <p>En cada servicio explicamos de qué se trata, cómo es el proceso y qué documentos hacen falta.</p>
      </Portadilla>
      <div className="ancho py-12 md:py-16"><TarjetasServicios servicios={servicios} nivel="h2" /></div>
    </>
  )
}
