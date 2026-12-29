import { redirect } from 'next/navigation'
import { FormIngreso } from '@/componentes/panel/FormIngreso'
import { TarjetaPanel } from '@/componentes/panel/Tarjeta'
import { hayBase } from '@/lib/db'
import { rutaSegura, usuarioActual } from '@/lib/sesion'

export default async function Ingresar({ searchParams }: { searchParams: Promise<{ volver?: string | string[] }> }) {
  const volver = rutaSegura((await searchParams).volver)
  if (!hayBase()) return <TarjetaPanel titulo="Panel apagado"><p>Falta conectar la base de datos. El sitio público funciona igual.</p></TarjetaPanel>
  if (await usuarioActual()) redirect(volver)
  return (
    <TarjetaPanel titulo="Ingresar al panel">
      <FormIngreso volver={volver} />
      <p className="text-sm text-muted-foreground">Si olvidaste tu contraseña, pedile un enlace nuevo a quien administra el panel.</p>
    </TarjetaPanel>
  )
}
