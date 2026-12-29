import 'server-only'
import { createHash } from 'node:crypto'
import { consultar } from './db'
import { huella, nuevoToken, type Usuario } from './sesion'

/** Dirección pública de este despliegue, según cómo llegó el pedido. */
export function origenDe(h: Headers): string {
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost'
  const proto = h.get('x-forwarded-proto') ?? (/^(localhost|127\.0\.0\.1)(:|$)/.test(host) ? 'http' : 'https')
  return `${proto.split(',')[0]}://${host}`
}

/** Solo Claude: la web y las apps, o Claude Code en la propia computadora. */
export function redireccionPermitida(uri: string): boolean {
  let u: URL
  try { u = new URL(uri) } catch { return false }
  if (u.username || u.password || u.hash) return false
  if (u.protocol === 'https:') return ['claude.ai', 'claude.com'].includes(u.host) && u.pathname === '/api/mcp/auth_callback'
  return u.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(u.hostname)
}

export type Cliente = { id: string; nombre: string; redirecciones: string[] }

export const buscarCliente = async (id: string): Promise<Cliente | null> =>
  (await consultar<Cliente>('select id, nombre, redirecciones from oauth_clientes where id = $1', [id]))[0] ?? null

export type PedidoAutorizacion = { cliente: Cliente; redireccion: string; desafio: string; estado: string }

export async function leerPedido(q: Record<string, unknown>): Promise<PedidoAutorizacion | null> {
  const t = (k: string) => (typeof q[k] === 'string' ? (q[k] as string) : '')
  const cliente = await buscarCliente(t('client_id'))
  const redireccion = t('redirect_uri')
  if (!cliente || !cliente.redirecciones.includes(redireccion) || !redireccionPermitida(redireccion)) return null
  if (t('response_type') !== 'code' || t('code_challenge_method') !== 'S256' || !/^[\w-]{43}$/.test(t('code_challenge'))) return null
  return { cliente, redireccion, desafio: t('code_challenge'), estado: t('state') }
}

export async function crearCodigo(p: PedidoAutorizacion, usuario: string): Promise<string> {
  const codigo = nuevoToken()
  await consultar('delete from oauth_codigos where vence < now()')
  await consultar(
    `insert into oauth_codigos (codigo, cliente, usuario, redireccion, desafio, vence) values ($1, $2, $3, $4, $5, now() + interval '5 minutes')`,
    [huella(codigo), p.cliente.id, usuario, p.redireccion, p.desafio],
  )
  return codigo
}

async function emitir(cliente: string, usuario: string) {
  const acceso = nuevoToken()
  const renovacion = nuevoToken()
  await consultar('delete from oauth_tokens where vence < now()')
  await consultar(
    `insert into oauth_tokens (token, tipo, cliente, usuario, vence) values
     ($1, 'acceso', $3, $4, now() + interval '1 hour'), ($2, 'renovacion', $3, $4, now() + interval '90 days')`,
    [huella(acceso), huella(renovacion), cliente, usuario],
  )
  return { access_token: acceso, token_type: 'Bearer', expires_in: 3600, refresh_token: renovacion, scope: 'sitio' }
}

export async function canjearCodigo(f: URLSearchParams) {
  const [c] = await consultar<{ cliente: string; usuario: string; redireccion: string; desafio: string }>(
    'delete from oauth_codigos where codigo = $1 and vence > now() returning cliente, usuario, redireccion, desafio',
    [huella(f.get('code') ?? '')],
  )
  if (!c || c.cliente !== f.get('client_id') || c.redireccion !== f.get('redirect_uri')) return null
  if (createHash('sha256').update(f.get('code_verifier') ?? '').digest('base64url') !== c.desafio) return null
  return emitir(c.cliente, c.usuario)
}

export async function renovar(f: URLSearchParams) {
  // El token usado sirve un minuto más, por si Claude renueva dos veces a la vez.
  const [t] = await consultar<{ usuario: string }>(
    `update oauth_tokens set vence = least(vence, now() + interval '1 minute')
     where token = $1 and tipo = 'renovacion' and cliente = $2 and vence > now() returning usuario`,
    [huella(f.get('refresh_token') ?? ''), f.get('client_id') ?? ''],
  )
  return t ? emitir(f.get('client_id')!, t.usuario) : null
}

export async function usuarioDelToken(cabecera: string | null): Promise<Usuario | null> {
  const token = cabecera?.match(/^Bearer ([\w-]{20,})$/i)?.[1]
  if (!token) return null
  const [u] = await consultar<Usuario>(
    `select u.id, u.email, u.nombre, u.rol from oauth_tokens t join usuarios u on u.id = t.usuario
     where t.token = $1 and t.tipo = 'acceso' and t.vence > now()`,
    [huella(token)],
  )
  return u ?? null
}
