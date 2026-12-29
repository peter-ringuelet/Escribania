'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { esSeccion } from '@/contenido/esquema'
import { guardarArchivo } from '@/lib/archivos'
import { ErrorDeEdicion, guardarSeccion, restaurar } from '@/lib/contenido'
import { consultar } from '@/lib/db'
import {
  abrirSesion, cerrarSesion, cifrarClave, claveInicialCorrecta, crearInvitacion, excedido, exigirAdmin, exigirUsuario,
  huella, ingresar, ip, rutaSegura,
} from '@/lib/sesion'

export type Resultado = { ok: true; mensaje: string; valor?: unknown } | { ok: false; mensaje: string; donde?: [string, string][] }

/** Muestra los errores pensados para la persona; el resto queda en el registro. */
async function intentar(tarea: () => Promise<Resultado>): Promise<Resultado> {
  try {
    return await tarea()
  } catch (e) {
    if (e instanceof ErrorDeEdicion) return { ok: false, mensaje: e.message, donde: e.donde }
    console.error('Error en el panel:', e)
    return { ok: false, mensaje: 'No se pudo completar. Probá de nuevo en un momento.' }
  }
}

export async function accionIngresar(_: string | null, f: FormData): Promise<string | null> {
  const error = await ingresar(String(f.get('email') ?? ''), String(f.get('clave') ?? '').slice(0, 200))
  if (error) return error
  redirect(rutaSegura(f.get('volver')))
}

export async function accionSalir() {
  await cerrarSesion()
  redirect('/panel/ingresar')
}

const Clave = z.string().min(10, 'La contraseña tiene que tener 10 caracteres o más.').max(200)

export async function accionAlta(_: string | null, f: FormData): Promise<string | null> {
  if (await excedido(`alta:${await ip()}`, 10, 15)) return 'Demasiados intentos. Esperá 15 minutos.'
  const clave = Clave.safeParse(f.get('clave'))
  if (!clave.success) return clave.error.issues[0].message

  const enlace = String(f.get('enlace') ?? '')
  let id: string
  if (enlace) {
    const cifrada = await cifrarClave(clave.data)
    const [inv] = await consultar<{ usuario: string }>('delete from invitaciones where token = $1 and vence > now() returning usuario', [huella(enlace)])
    if (!inv) return 'Este enlace ya se usó o venció. Pedí uno nuevo.'
    id = inv.usuario
    await consultar('update usuarios set clave = $1 where id = $2', [cifrada, id])
    // Cambiar la contraseña cierra lo que estuviera abierto.
    await consultar('delete from sesiones where usuario = $1', [id])
    await consultar('delete from oauth_tokens where usuario = $1', [id])
  } else {
    if (!claveInicialCorrecta(String(f.get('inicial') ?? ''))) return 'El enlace no es válido.'
    const datos = z.object({ email: z.email('Revisá el correo.'), nombre: z.string().trim().min(2, 'Falta tu nombre.').max(80) })
      .safeParse({ email: String(f.get('email') ?? '').trim().toLowerCase(), nombre: f.get('nombre') })
    if (!datos.success) return datos.error.issues[0].message
    // El primer usuario entra solo si todavía no hay ninguno, en una única consulta.
    const [u] = await consultar<{ id: string }>(
      `insert into usuarios (email, nombre, rol, clave) select $1, $2, 'admin', $3
       where not exists (select 1 from usuarios where clave is not null) on conflict (email) do nothing returning id`,
      [datos.data.email, datos.data.nombre, await cifrarClave(clave.data)],
    )
    if (!u) return 'Ya hay un usuario creado. Ingresá con tu correo.'
    id = u.id
  }
  await abrirSesion(id)
  redirect('/panel')
}

export async function accionGuardar(seccion: string, valor: unknown, esperada: unknown): Promise<Resultado> {
  const u = await exigirUsuario()
  return intentar(async () => {
    if (!esSeccion(seccion)) throw new ErrorDeEdicion('No existe esa sección.')
    const r = await guardarSeccion(seccion, () => valor, { nombre: u.nombre, origen: 'panel' }, { esperada })
    return { ok: true, mensaje: r.cambio ? 'Listo, ya se ve en la web.' : 'No había cambios.', valor: r.valor }
  })
}

export async function accionSubir(f: FormData): Promise<Resultado> {
  const u = await exigirUsuario()
  return intentar(async () => {
    const archivo = f.get('archivo')
    if (!(archivo instanceof File)) throw new ErrorDeEdicion('Falta el archivo.')
    return { ok: true, mensaje: 'Archivo subido.', valor: await guardarArchivo(archivo.name, new Uint8Array(await archivo.arrayBuffer()), u.nombre) }
  })
}

export async function accionRestaurar(id: number): Promise<Resultado> {
  const u = await exigirUsuario()
  return intentar(async () => {
    await restaurar(z.number().int().min(0).parse(id), { nombre: u.nombre, origen: 'panel' })
    return { ok: true, mensaje: 'Listo, el sitio volvió a esa versión.' }
  })
}

export async function accionInvitar(_: Resultado | null, f: FormData): Promise<Resultado> {
  await exigirAdmin()
  return intentar(async () => {
    const d = z.object({ email: z.email(), nombre: z.string().trim().min(2).max(80), rol: z.enum(['admin', 'editor']) })
      .safeParse({ email: String(f.get('email') ?? '').trim().toLowerCase(), nombre: f.get('nombre'), rol: f.get('rol') })
    if (!d.success) throw new ErrorDeEdicion('Revisá el nombre y el correo.')
    const [n] = await consultar<{ id: string }>(
      'insert into usuarios (email, nombre, rol) values ($1, $2, $3) on conflict (email) do nothing returning id',
      [d.data.email, d.data.nombre, d.data.rol],
    )
    if (!n) throw new ErrorDeEdicion('Ya hay un usuario con ese correo.')
    revalidatePath('/panel/usuarios')
    return { ok: true, mensaje: `Pasale este enlace a ${d.data.nombre} para que elija su contraseña. Vence en 30 días.`, valor: await crearInvitacion(n.id) }
  })
}

export async function accionEnlaceNuevo(id: string): Promise<Resultado> {
  await exigirAdmin()
  return intentar(async () => {
    const [u] = await consultar<{ nombre: string }>('select nombre from usuarios where id = $1', [z.uuid().parse(id)])
    if (!u) throw new ErrorDeEdicion('Ese usuario ya no existe.')
    return { ok: true, mensaje: `Enlace para que ${u.nombre} elija una contraseña nueva. Vence en 30 días.`, valor: await crearInvitacion(id) }
  })
}

export async function accionQuitarUsuario(id: string): Promise<Resultado> {
  const yo = await exigirAdmin()
  return intentar(async () => {
    if (id === yo.id) throw new ErrorDeEdicion('No podés quitarte a vos.')
    await consultar('delete from usuarios where id = $1', [z.uuid().parse(id)])
    revalidatePath('/panel/usuarios')
    return { ok: true, mensaje: 'Usuario quitado. Ya no puede entrar ni usar Claude.' }
  })
}

export async function accionDesconectarClaude(): Promise<Resultado> {
  const u = await exigirUsuario()
  return intentar(async () => {
    await consultar('delete from oauth_tokens where usuario = $1', [u.id])
    revalidatePath('/panel/claude')
    return { ok: true, mensaje: 'Claude quedó desconectado de tu usuario.' }
  })
}
