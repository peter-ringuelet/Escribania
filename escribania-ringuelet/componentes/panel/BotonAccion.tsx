'use client'

import { useState, useTransition } from 'react'
import type { Resultado } from '@/app/panel/acciones'
import { Enlace } from './Enlace'

/** Botón que pide una segunda pulsación antes de actuar. */
export function BotonAccion({ texto, confirmar, accion }: { texto: string; confirmar?: string; accion: () => Promise<Resultado> }) {
  const [seguro, setSeguro] = useState(false)
  const [r, setR] = useState<Resultado | null>(null)
  const [haciendo, empezar] = useTransition()
  return (
    <div className="space-y-2">
      <button type="button" disabled={haciendo} className={seguro ? 'rounded-md bg-destructive px-3 py-2 text-sm text-white' : 'rounded-md px-3 py-2 text-sm underline underline-offset-4 hover:bg-muted'} onBlur={() => setSeguro(false)}
        onClick={() => {
          if (confirmar && !seguro) return setSeguro(true)
          setSeguro(false)
          empezar(async () => setR(await accion()))
        }}>
        {haciendo ? 'Un momento…' : seguro ? confirmar : texto}
      </button>
      {r && <p role="status" className={`text-sm ${r.ok ? '' : 'text-destructive'}`}>{r.mensaje}</p>}
      {r?.ok && typeof r.valor === 'string' && <Enlace ruta={r.valor} />}
    </div>
  )
}
