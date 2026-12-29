'use client'

import { useActionState, useState } from 'react'
import { accionInvitar } from '@/app/panel/acciones'
import { Desplegable } from '@/componentes/Desplegable'
import { Enlace } from './Enlace'

export function FormInvitar() {
  const [r, accion, enviando] = useActionState(accionInvitar, null)
  const [rol, setRol] = useState('editor')
  return (
    <form action={accion} className="flex flex-col items-start gap-4 rounded-lg border bg-white p-4 sm:p-6">
      <h2 className="text-lg font-semibold">Agregar a alguien</h2>
      <div className="grid w-full gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">Nombre<input name="nombre" required className="campo mt-1" /></label>
        <label className="text-sm font-medium">Correo<input name="email" type="email" required className="campo mt-1" /></label>
        <div className="sm:col-span-2"><p className="mb-1 text-sm font-medium">Qué puede hacer</p><Desplegable name="rol" nombre="Qué puede hacer" valor={rol} onChange={setRol} opciones={[['editor', 'Editar la web'], ['admin', 'Editar la web y administrar usuarios']]} /></div>
      </div>
      <button className="boton" disabled={enviando}>Crear enlace</button>
      {r && <p role="status" className={`text-sm ${r.ok ? '' : 'text-destructive'}`}>{r.mensaje}</p>}
      {r?.ok && typeof r.valor === 'string' && <Enlace ruta={r.valor} />}
    </form>
  )
}
