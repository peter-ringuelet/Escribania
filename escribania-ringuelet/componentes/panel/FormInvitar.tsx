'use client'

import { useActionState } from 'react'
import { accionInvitar } from '@/app/panel/acciones'
import { Enlace } from './Enlace'

export function FormInvitar() {
  const [r, accion, enviando] = useActionState(accionInvitar, null)
  return (
    <form action={accion} className="space-y-4 rounded-lg border bg-white p-5">
      <h2 className="font-semibold">Agregar a alguien</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-medium">Nombre<input name="nombre" required className="campo mt-1" /></label>
        <label className="text-sm font-medium">Correo<input name="email" type="email" required className="campo mt-1" /></label>
        <label className="text-sm font-medium">Puede<select name="rol" className="campo mt-1"><option value="editor">Editar el sitio</option><option value="admin">Editar y administrar usuarios</option></select></label>
      </div>
      <button className="boton" disabled={enviando}>Crear enlace</button>
      {r && <p role="status" className={`text-sm ${r.ok ? '' : 'text-destructive'}`}>{r.mensaje}</p>}
      {r?.ok && typeof r.valor === 'string' && <Enlace ruta={r.valor} />}
    </form>
  )
}
