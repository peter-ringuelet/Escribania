'use client'

import { useState, useSyncExternalStore } from 'react'

const nada = () => () => {}

/** Dirección completa con botón para copiar. */
export function Enlace({ ruta }: { ruta: string }) {
  const [copiado, setCopiado] = useState(false)
  const origen = useSyncExternalStore(nada, () => window.location.origin, () => '')
  const completo = origen + ruta
  return (
    <div className="flex gap-2">
      <input readOnly value={completo} aria-label="Enlace" className="campo min-w-0 flex-1" onFocus={(e) => e.target.select()} />
      <button type="button" className="boton-borde shrink-0" onClick={async () => { await navigator.clipboard.writeText(completo); setCopiado(true) }}>{copiado ? 'Copiado' : 'Copiar'}</button>
    </div>
  )
}
