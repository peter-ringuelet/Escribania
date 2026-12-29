import { Navegacion } from '@/componentes/panel/Navegacion'
import { exigirUsuario } from '@/lib/sesion'

export default async function Privado({ children }: { children: React.ReactNode }) {
  const u = await exigirUsuario()
  return (
    <div className="md:flex">
      <Navegacion nombre={u.nombre} admin={u.rol === 'admin'} />
      <main className="min-w-0 flex-1 px-4 pb-36 pt-6 sm:pt-10 min-[1180px]:has-[[data-vista]]:pb-[5.75rem]"><div className="mx-auto max-w-3xl min-[1180px]:has-[[data-vista]]:max-w-[120rem]">{children}</div></main>
    </div>
  )
}
