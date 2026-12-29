import { accionEnlaceNuevo, accionQuitarUsuario } from '@/app/panel/acciones'
import { BotonAccion } from '@/componentes/panel/BotonAccion'
import { FormInvitar } from '@/componentes/panel/FormInvitar'
import { consultar } from '@/lib/db'
import { exigirAdmin } from '@/lib/sesion'

export default async function Usuarios() {
  const yo = await exigirAdmin()
  const lista = await consultar<{ id: string; nombre: string; email: string; rol: string; activo: boolean }>(
    'select id, nombre, email, rol, clave is not null as activo from usuarios order by creado')
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Usuarios</h1>
      <ul className="divide-y rounded-lg border bg-white">
        {lista.map((u) => (
          <li key={u.id} className="flex flex-wrap items-start justify-between gap-3 p-4">
            <div><p className="font-medium">{u.nombre}{u.id === yo.id && ' (vos)'}</p><p className="text-sm text-muted-foreground">{u.email} · {u.rol === 'admin' ? 'Administra' : 'Edita'}{!u.activo && ' · Todavía no eligió contraseña'}</p></div>
            <div className="flex flex-wrap gap-1">
              <BotonAccion texto="Enlace para cambiar la contraseña" accion={accionEnlaceNuevo.bind(null, u.id)} />
              {u.id !== yo.id && <BotonAccion texto="Quitar" confirmar="Sí, quitar" accion={accionQuitarUsuario.bind(null, u.id)} />}
            </div>
          </li>
        ))}
      </ul>
      <FormInvitar />
    </div>
  )
}
