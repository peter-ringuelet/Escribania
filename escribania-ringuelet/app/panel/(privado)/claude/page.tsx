import { accionDesconectarClaude } from '@/app/panel/acciones'
import { BotonAccion } from '@/componentes/panel/BotonAccion'
import { Enlace } from '@/componentes/panel/Enlace'
import { consultar } from '@/lib/db'
import { exigirUsuario } from '@/lib/sesion'

export default async function Claude() {
  const u = await exigirUsuario()
  const [{ n }] = await consultar<{ n: number }>('select count(*)::int as n from oauth_tokens where usuario = $1 and vence > now()', [u.id])
  return (
    <>
      <h1 className="mb-2 text-2xl font-bold">Usar con Claude</h1>
      <p className="mb-6 text-muted-foreground">Conectá Claude una sola vez y pedile los cambios escribiendo. Todo queda en el historial, con tu nombre.</p>
      <div className="space-y-6 rounded-lg border bg-white p-5 sm:p-6">
        <ol className="list-decimal space-y-4 pl-5">
          <li>En Claude, abrí Configuración, después Conectores, y elegí agregar un conector personalizado.</li>
          <li>Ponele de nombre “Escribanía” y pegá esta dirección:<div className="mt-2"><Enlace ruta="/api/mcp" /></div></li>
          <li>Tocá Conectar, ingresá con tu usuario de este panel y aceptá.</li>
        </ol>
        <div><h2 className="mb-2 font-semibold">Qué le podés pedir</h2><ul className="list-disc space-y-1 pl-5 text-sm">
          <li>Cambiá el horario: ahora atendemos de 9 a 17.</li>
          <li>Publicá una noticia sobre la nueva ley impositiva con este texto.</li>
          <li>Agregá una pregunta frecuente sobre poderes para el exterior.</li>
          <li>Deshacé el último cambio.</li>
        </ul></div>
        {n > 0 && <div className="border-t pt-4"><p className="text-sm">Claude está conectado con tu usuario.</p><BotonAccion texto="Desconectar" confirmar="Sí, desconectar" accion={accionDesconectarClaude} /></div>}
      </div>
    </>
  )
}
