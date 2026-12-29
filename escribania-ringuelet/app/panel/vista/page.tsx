import { Vista } from '@/componentes/panel/Vista'
import { leerVersion } from '@/lib/contenido'
import { exigirUsuario } from '@/lib/sesion'

/** La web dentro del panel, con lo que se está escribiendo. Se muestra en un marco al lado del editor. */
export default async function PaginaVista() {
  await exigirUsuario()
  return <Vista publicado={(await leerVersion()).contenido} />
}
