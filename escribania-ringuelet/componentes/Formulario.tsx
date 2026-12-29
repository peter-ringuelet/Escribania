'use client'

import { ChevronDown } from 'lucide-react'
import { useState } from 'react'

export function Formulario({ servicios }: { servicios: string[] }) {
  const [estado, setEstado] = useState<'listo' | 'enviando' | 'enviado' | { error: string }>('listo')

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setEstado('enviando')
    try {
      const r = await fetch('/api/contacto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      })
      if (!r.ok) throw new Error((await r.json().catch(() => null))?.error)
      form.reset()
      setEstado('enviado')
    } catch (err) {
      setEstado({ error: (err as Error).message || 'No pudimos enviar tu consulta. Probá de nuevo o escribinos por WhatsApp.' })
    }
  }

  return (
    <form onSubmit={enviar} className="space-y-4">
      <input aria-label="Nombre completo" placeholder="Nombre completo" name="nombre" autoComplete="name" required maxLength={100} className="campo-web" />
      <input aria-label="Email" placeholder="Email" name="email" type="email" autoComplete="email" required maxLength={200} className="campo-web" />
      <input aria-label="Teléfono" placeholder="Teléfono" name="telefono" type="tel" autoComplete="tel" required maxLength={40} className="campo-web" />
      <div className="relative">
        <select name="servicio" aria-label="Servicio" defaultValue="" className="campo-web appearance-none pr-9">
          <option value="">Seleccioná un servicio</option>
          {servicios.map((s) => <option key={s}>{s}</option>)}
          <option>Otro</option>
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 opacity-50" aria-hidden />
      </div>
      <textarea name="mensaje" aria-label="Tu consulta" placeholder="Describí brevemente tu consulta" required maxLength={4000} className="campo-web min-h-[200px] py-2" />
      <input name="sitio_web" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px]" />
      <button className="boton w-full !min-h-10" disabled={estado === 'enviando'}>{estado === 'enviando' ? 'Enviando…' : 'Enviar Consulta'}</button>
      <p role="status" className={typeof estado === 'object' ? 'text-destructive' : 'text-green-800'}>
        {estado === 'enviado' ? 'Recibimos tu consulta. Te vamos a responder por email o teléfono.' : typeof estado === 'object' ? estado.error : ''}
      </p>
    </form>
  )
}
