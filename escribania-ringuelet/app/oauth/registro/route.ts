import { z } from 'zod'
import { consultar, hayBase } from '@/lib/db'
import { redireccionPermitida } from '@/lib/oauth'
import { excedido, ip, nuevoToken } from '@/lib/sesion'

const Registro = z.object({
  client_name: z.string().max(100).default('Claude'),
  redirect_uris: z.array(z.string().max(300)).min(1).max(5),
})

export async function POST(pedido: Request) {
  if (!hayBase()) return Response.json({ error: 'temporarily_unavailable' }, { status: 503 })
  if (await excedido(`registro:${await ip()}`, 20, 60)) return Response.json({ error: 'slow_down' }, { status: 429 })
  const r = Registro.safeParse(await pedido.json().catch(() => null))
  if (!r.success) return Response.json({ error: 'invalid_client_metadata' }, { status: 400 })
  if (!r.data.redirect_uris.every(redireccionPermitida)) return Response.json({ error: 'invalid_redirect_uri' }, { status: 400 })
  const id = nuevoToken().slice(0, 32)
  // Los registros que nunca se llegaron a usar no se acumulan.
  await consultar(`delete from oauth_clientes c where creado < now() - interval '1 day' and not exists (select 1 from oauth_tokens t where t.cliente = c.id)`)
  await consultar('insert into oauth_clientes (id, nombre, redirecciones) values ($1, $2, $3)', [id, r.data.client_name, JSON.stringify(r.data.redirect_uris)])
  return Response.json(
    { client_id: id, client_name: r.data.client_name, redirect_uris: r.data.redirect_uris, token_endpoint_auth_method: 'none', grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'] },
    { status: 201, headers: { 'Cache-Control': 'no-store' } },
  )
}
