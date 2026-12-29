import 'server-only'
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { consultar, hayBase } from './db'

export type Usuario = { id: string; email: string; nombre: string; rol: 'admin' | 'editor' }

const COOKIE = 'panel'
const DIAS = 365
const derivar = promisify(scrypt) as (c: string, s: Buffer, n: number, o: object) => Promise<Buffer>
const COSTO = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }

export const nuevoToken = () => randomBytes(32).toString('base64url')
/** En la base solo queda la huella: quien la lea no puede usar los tokens. */
export const huella = (t: string) => createHash('sha256').update(t).digest('hex')

export async function cifrarClave(clave: string) {
  const sal = randomBytes(16)
  return `${sal.toString('hex')}:${(await derivar(clave.normalize('NFKC'), sal, 32, COSTO)).toString('hex')}`
}
async function claveCorrecta(clave: string, guardada: string | null) {
  // Sin usuario se calcula igual, para que el tiempo no revele qué correos existen.
  const [sal, hash] = (guardada ?? `${'0'.repeat(32)}:${'0'.repeat(64)}`).split(':')
  const calculado = await derivar(clave.normalize('NFKC'), Buffer.from(sal, 'hex'), 32, COSTO)
  return timingSafeEqual(calculado, Buffer.from(hash, 'hex')) && guardada !== null
}

export async function ip() {
  const h = await headers()
  return h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0].trim() ?? 'local'
}

/** Anota un intento y dice si ya se pasó del límite en los últimos `minutos`. */
export async function excedido(clave: string, limite: number, minutos: number): Promise<boolean> {
  await consultar(`delete from intentos where fecha < now() - interval '1 day'`)
  await consultar('insert into intentos (clave) values ($1)', [clave])
  const [f] = await consultar<{ n: number }>(
    `select count(*)::int as n from intentos where clave = $1 and fecha > now() - $2::int * interval '1 minute'`,
    [clave, minutos],
  )
  return f.n > limite
}

export async function ingresar(email: string, clave: string): Promise<string | null> {
  const correo = email.trim().toLowerCase()
  const origen = await ip()
  if ((await excedido(`ip:${origen}`, 30, 15)) || (await excedido(`cuenta:${origen}:${correo}`, 6, 15)))
    return 'Demasiados intentos. Esperá 15 minutos y probá de nuevo.'
  const [u] = await consultar<{ id: string; clave: string | null }>('select id, clave from usuarios where email = $1', [correo])
  if (!(await claveCorrecta(clave, u?.clave ?? null))) return 'El correo o la contraseña no son correctos.'
  await consultar('delete from intentos where clave = $1', [`cuenta:${origen}:${correo}`])
  await abrirSesion(u.id)
  return null
}

export async function abrirSesion(usuario: string) {
  const token = nuevoToken()
  await consultar('delete from sesiones where vence < now()')
  await consultar(`insert into sesiones (token, usuario, vence) values ($1, $2, now() + $3::int * interval '1 day')`, [huella(token), usuario, DIAS])
  ;(await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: DIAS * 86400,
  })
}

export async function cerrarSesion() {
  const c = await cookies()
  const token = c.get(COOKIE)?.value
  if (token) await consultar('delete from sesiones where token = $1', [huella(token)])
  c.delete(COOKIE)
}

export async function usuarioActual(): Promise<Usuario | null> {
  const token = (await cookies()).get(COOKIE)?.value
  if (!token || !hayBase()) return null
  const [u] = await consultar<Usuario>(
    `select u.id, u.email, u.nombre, u.rol from sesiones s join usuarios u on u.id = s.usuario
     where s.token = $1 and s.vence > now()`,
    [huella(token)],
  )
  return u ?? null
}

/** Va al principio de cada página y de cada acción del panel. */
export async function exigirUsuario(volver = '/panel'): Promise<Usuario> {
  const u = await usuarioActual()
  if (!u) redirect(`/panel/ingresar?volver=${encodeURIComponent(volver)}`)
  return u
}
export async function exigirAdmin(): Promise<Usuario> {
  const u = await exigirUsuario()
  if (u.rol !== 'admin') redirect('/panel')
  return u
}

/** Solo rutas de este sitio, para que el ingreso no mande a otra página. */
export function rutaSegura(r: unknown): string {
  if (typeof r !== 'string' || !r.startsWith('/')) return '/panel'
  try {
    const u = new URL(r, 'https://interno.invalid')
    return u.origin === 'https://interno.invalid' ? u.pathname + u.search : '/panel'
  } catch {
    return '/panel'
  }
}

/** Enlace de un solo uso para que la persona elija su propia contraseña. */
export async function crearInvitacion(usuario: string): Promise<string> {
  const token = nuevoToken()
  await consultar('delete from invitaciones where usuario = $1 or vence < now()', [usuario])
  await consultar(`insert into invitaciones (token, usuario, vence) values ($1, $2, now() + interval '30 days')`, [huella(token), usuario])
  return `/panel/alta?enlace=${token}`
}

export async function hayUsuarios(): Promise<boolean> {
  return (await consultar('select 1 from usuarios where clave is not null limit 1')).length > 0
}
export function claveInicialCorrecta(dada: string): boolean {
  const esperada = process.env.PANEL_CLAVE_INICIAL
  return Boolean(esperada && esperada.length >= 20) && timingSafeEqual(Buffer.from(huella(dada)), Buffer.from(huella(esperada!)))
}
