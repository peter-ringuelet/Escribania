import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { TarjetaPanel } from '@/componentes/panel/Tarjeta'
import { hayBase } from '@/lib/db'
import { crearCodigo, leerPedido } from '@/lib/oauth'
import { exigirUsuario } from '@/lib/sesion'

export const metadata: Metadata = { title: 'Conectar Claude', robots: { index: false } }

type Consulta = Record<string, string | string[] | undefined>
const comoRuta = (q: Consulta) =>
  `/oauth/autorizar?${new URLSearchParams(Object.entries(q).filter((e): e is [string, string] => typeof e[1] === 'string'))}`

export default async function Autorizar({ searchParams }: { searchParams: Promise<Consulta> }) {
  const q = await searchParams
  const pedido = hayBase() ? await leerPedido(q) : null
  if (!pedido) return <TarjetaPanel titulo="No se puede conectar"><p>El pedido no es válido. Empezá de nuevo desde Claude.</p></TarjetaPanel>
  const u = await exigirUsuario(comoRuta(q))

  async function responder(f: FormData) {
    'use server'
    // Se vuelve a validar todo: lo que llega del navegador no es de confianza.
    const p = await leerPedido(q)
    if (!p) redirect('/panel')
    const persona = await exigirUsuario(comoRuta(q))
    const destino = new URL(p.redireccion)
    if (f.get('respuesta') === 'si') destino.searchParams.set('code', await crearCodigo(p, persona.id))
    else destino.searchParams.set('error', 'access_denied')
    if (p.estado) destino.searchParams.set('state', p.estado)
    redirect(destino.href)
  }

  const local = pedido.redireccion.startsWith('http:')
  return (
    <TarjetaPanel titulo="¿Conectar Claude con el sitio?">
      <p>Claude va a poder cambiar los textos, las noticias, los servicios y los datos del sitio en nombre de <strong>{u.nombre}</strong>.</p>
      <p className="text-sm text-muted-foreground">Cada cambio queda en el historial y se puede deshacer. No puede administrar usuarios.</p>
      <p className="text-sm text-muted-foreground">Aceptá solo si empezaste esta conexión vos{local ? ', desde un programa en esta computadora' : `, desde ${new URL(pedido.redireccion).host}`}.</p>
      <form action={responder} className="flex gap-3">
        <button name="respuesta" value="si" className="boton flex-1">Conectar</button>
        <button name="respuesta" value="no" className="boton-borde flex-1">Cancelar</button>
      </form>
    </TarjetaPanel>
  )
}
