import { accionRestaurar } from '@/app/panel/acciones'
import { BotonAccion } from '@/componentes/panel/BotonAccion'
import { historial } from '@/lib/contenido'
import { exigirUsuario } from '@/lib/sesion'

const cuando = (iso: string) => new Date(iso).toLocaleString('es-AR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Argentina/Buenos_Aires' })

export default async function Historial() {
  await exigirUsuario()
  const lista = await historial()
  const volver = (id: number) => <BotonAccion texto="Volver a esta versión" confirmar="Sí, cambiar todo el sitio" accion={accionRestaurar.bind(null, id)} />
  return (
    <>
      <h1 className="mb-2 text-2xl font-bold">Historial</h1>
      <p className="mb-6 text-muted-foreground">Cada cambio queda guardado. Volver a una versión cambia todo el sitio, y también se puede deshacer.</p>
      <ol className="divide-y rounded-lg border bg-white">
        {lista.map((v, i) => (
          <li key={v.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
            <div><p className="font-medium">{v.resumen}</p><p className="text-sm text-muted-foreground">{cuando(v.creada)} · {v.autor}{v.origen === 'claude' && ' desde Claude'}</p></div>
            {i === 0 ? <span className="px-3 text-sm text-muted-foreground">Es la actual</span> : volver(v.id)}
          </li>
        ))}
        <li className="flex flex-wrap items-center justify-between gap-2 p-4"><p className="font-medium">Contenido original</p>{lista.length ? volver(0) : <span className="px-3 text-sm text-muted-foreground">Es el actual</span>}</li>
      </ol>
    </>
  )
}
