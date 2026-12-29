'use client'

import { Copy, Eye, EyeOff, RefreshCw } from 'lucide-react'
import { useActionState, useEffect, useState } from 'react'
import { accionAlta, accionIngresar } from '@/app/panel/acciones'

const Error = ({ texto }: { texto: string | null }) => <p role="alert" className="text-sm text-destructive">{texto}</p>

export function FormIngreso({ volver }: { volver: string }) {
  const [error, accion, enviando] = useActionState(accionIngresar, null)
  const [ver, setVer] = useState(false)
  const Ojo = ver ? EyeOff : Eye
  return (
    <form action={accion} className="space-y-4">
      <input type="hidden" name="volver" value={volver} />
      <label className="block text-sm font-medium">Correo<input name="email" type="email" autoComplete="username" required className="campo mt-1" /></label>
      <div>
        <label htmlFor="clave" className="text-sm font-medium">Contraseña</label>
        <div className="relative mt-1">
          <input id="clave" name="clave" type={ver ? 'text' : 'password'} autoComplete="current-password" autoCapitalize="none" spellCheck={false} required className="campo pr-12" />
          <button type="button" aria-label={ver ? 'Ocultar la contraseña' : 'Ver la contraseña'} onClick={() => setVer(!ver)} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground hover:text-black"><Ojo className="h-5 w-5" /></button>
        </div>
      </div>
      <Error texto={error} />
      <button className="boton w-full" disabled={enviando}>{enviando ? 'Ingresando…' : 'Ingresar'}</button>
    </form>
  )
}

/** Diez caracteres al azar con mayúscula, minúscula, número y signo. Sin los que se confunden al copiarlos (0/O, 1/l). */
function claveAlAzar() {
  const tipos = ['ABCDEFGHJKLMNPQRSTUVWXYZ', 'abcdefghijkmnpqrstuvwxyz', '23456789', '#$%*+=?@']
  const todos = tipos.join('')
  for (;;) {
    // Los valores sobrantes se descartan, para que todos los signos salgan con la misma probabilidad.
    const letras = [...crypto.getRandomValues(new Uint8Array(40))].filter((n) => n < 256 - (256 % todos.length)).slice(0, 10).map((n) => todos[n % todos.length])
    if (letras.length === 10 && tipos.every((t) => letras.some((l) => t.includes(l)))) return letras.join('')
  }
}

export function FormAlta({ enlace, inicial, nombre, email }: { enlace?: string; inicial?: string; nombre?: string; email?: string }) {
  const [error, accion, enviando] = useActionState(accionAlta, null)
  const [datos, setDatos] = useState({ nombre: nombre ?? '', email: email ?? '' })
  const [clave, setClave] = useState('')
  const [copiado, setCopiado] = useState(false)
  // Se arma en el navegador: hasta que se guarda, no sale de esta pantalla.
  useEffect(() => setClave(claveAlAzar()), [])
  const cambiar = (c: string) => { setClave(c); setCopiado(false) }
  const icono = 'grid min-h-11 w-11 shrink-0 place-items-center rounded-md border bg-white hover:bg-muted'
  return (
    <form action={accion} className="space-y-4">
      {enlace ? <input type="hidden" name="enlace" value={enlace} /> : (
        <>
          <input type="hidden" name="inicial" value={inicial} />
          <label className="block text-sm font-medium">Nombre<input name="nombre" value={datos.nombre} onChange={(e) => setDatos({ ...datos, nombre: e.target.value })} autoComplete="off" required className="campo mt-1" /></label>
          <label className="block text-sm font-medium">Correo<input name="email" type="email" value={datos.email} onChange={(e) => setDatos({ ...datos, email: e.target.value })} autoComplete="username" required className="campo mt-1" /></label>
        </>
      )}
      <div>
        <label htmlFor="clave" className="text-sm font-medium">Contraseña</label>
        <div className="mt-1 flex gap-2">
          <input id="clave" name="clave" value={clave} onChange={(e) => cambiar(e.target.value)} autoComplete="new-password" autoCapitalize="none" spellCheck={false} minLength={10} required className="campo min-w-0 flex-1 font-mono text-base sm:text-base" />
          <button type="button" aria-label="Armar otra" title="Armar otra" onClick={() => cambiar(claveAlAzar())} className={icono}><RefreshCw className="h-4 w-4" /></button>
          <button type="button" aria-label="Copiar" title="Copiar" onClick={async () => { await navigator.clipboard.writeText(clave); setCopiado(true) }} className={icono}><Copy className="h-4 w-4" /></button>
        </div>
        <p role="status" className="mt-2 text-sm text-muted-foreground">{copiado ? 'Copiada. Guardala en un lugar seguro.' : 'Ya te armamos una. Copiala antes de seguir: no se vuelve a mostrar. También podés escribir la tuya, de 10 caracteres o más.'}</p>
      </div>
      <Error texto={error} />
      <button className="boton w-full" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar y entrar'}</button>
    </form>
  )
}
