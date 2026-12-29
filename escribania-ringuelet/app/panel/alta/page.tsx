import { FormAlta } from '@/componentes/panel/FormIngreso'
import { TarjetaPanel } from '@/componentes/panel/Tarjeta'
import { leerContenido } from '@/lib/contenido'
import { consultar, hayBase } from '@/lib/db'
import { claveInicialCorrecta, hayUsuarios, huella } from '@/lib/sesion'

export default async function Alta({ searchParams }: { searchParams: Promise<{ enlace?: string; inicial?: string }> }) {
  const q = await searchParams
  const enlace = typeof q.enlace === 'string' ? q.enlace : ''
  const inicial = typeof q.inicial === 'string' ? q.inicial : ''
  if (hayBase() && enlace) {
    const [u] = await consultar<{ nombre: string }>(
      'select u.nombre from invitaciones i join usuarios u on u.id = i.usuario where i.token = $1 and i.vence > now()', [huella(enlace)])
    if (u) return <TarjetaPanel titulo={`Hola, ${u.nombre}. Elegí tu contraseña`}><FormAlta enlace={enlace} /></TarjetaPanel>
  } else if (hayBase() && inicial && claveInicialCorrecta(inicial) && !(await hayUsuarios())) {
    // Viene completo con los datos de la escribanía: solo falta guardar la contraseña.
    const { datos } = await leerContenido()
    return <TarjetaPanel titulo="Creá el usuario de la escribanía"><FormAlta inicial={inicial} nombre={datos.nombre} email={datos.email} /></TarjetaPanel>
  }
  return <TarjetaPanel titulo="Este enlace no sirve"><p>Ya se usó o venció. Pedile uno nuevo a quien administra el panel.</p></TarjetaPanel>
}
