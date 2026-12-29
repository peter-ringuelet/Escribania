import type { Metadata } from 'next'
import { DatosEstructurados } from '@/componentes/DatosEstructurados'
import { PaginaContacto } from '@/componentes/Paginas'
import { leerContenido } from '@/lib/contenido'
import { metadatos, migas, refEscribania } from '@/lib/seo'
import { SITIO } from '@/lib/sitio'

export async function generateMetadata(): Promise<Metadata> {
  const { datos: d } = await leerContenido()
  return metadatos('/contacto', `Contacto y horarios | Escribanía en ${d.localidad}`, `${d.direccion}, ${d.localidad}. ${d.diasAtencion} de ${d.horaAbre} a ${d.horaCierra}. Teléfono ${d.telefonos[0]}, WhatsApp y formulario de consulta.`)
}

export default async function Contacto() {
  const c = await leerContenido()
  return (
    <>
      <DatosEstructurados fichas={[{ '@type': 'ContactPage', url: `${SITIO}/contacto`, about: refEscribania }, migas([['Contacto', '/contacto']])]} />
      <PaginaContacto c={c} />
    </>
  )
}
