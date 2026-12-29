import 'server-only'
import { cache } from 'react'
import { revalidatePath } from 'next/cache'
import { Contenido, explicarError, SECCIONES, type Seccion } from '@/contenido/esquema'
import { inicial } from '@/contenido/inicial'
import { consultar, hayBase } from './db'

export type Version = { version: number; contenido: Contenido; fecha: Date | null }
export type Autor = { nombre: string; origen: 'panel' | 'claude' }

/** Error con un mensaje que se le puede mostrar a quien edita. */
export class ErrorDeEdicion extends Error {
  /** Qué datos hay que corregir: ["3.titulo", "No puede quedar vacío"]. */
  constructor(mensaje: string, readonly donde: [string, string][] = []) {
    super(mensaje)
  }
}
class OtroPrimero extends ErrorDeEdicion {}

export async function leerVersion(): Promise<Version> {
  if (!hayBase()) return { version: 0, contenido: inicial, fecha: null }
  const [fila] = await consultar<{ id: string; contenido: unknown; creada: string }>(
    'select id, contenido, creada from versiones order by id desc limit 1',
  )
  if (!fila) return { version: 0, contenido: inicial, fecha: null }
  return { version: Number(fila.id), contenido: Contenido.parse(fila.contenido), fecha: new Date(fila.creada) }
}

/** Para las páginas públicas: una sola lectura por render. */
export const leerContenido = cache(async () => (await leerVersion()).contenido)

const iguales = (a: unknown, b: unknown) => JSON.stringify(ordenar(a)) === JSON.stringify(ordenar(b))
/** jsonb no conserva el orden de las claves, así que se comparan ordenadas. */
function ordenar(x: unknown): unknown {
  if (Array.isArray(x)) return x.map(ordenar)
  if (x && typeof x === 'object')
    return Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, ordenar(v)]))
  return x
}

async function insertar(anterior: number, contenido: Contenido, resumen: string, autor: Autor): Promise<number> {
  const [fila] = await consultar<{ id: string }>(
    `insert into versiones (anterior, contenido, resumen, autor, origen) values ($1, $2, $3, $4, $5)
     on conflict (anterior) do nothing returning id`,
    [anterior, JSON.stringify(contenido), resumen.slice(0, 300), autor.nombre, autor.origen],
  )
  if (!fila) throw new OtroPrimero('Alguien guardó otro cambio en este mismo momento. Volvé a intentarlo.')
  revalidatePath('/', 'layout')
  return Number(fila.id)
}

/**
 * Cambia una sección a partir de lo que hay guardado ahora. `esperada` es lo que
 * la persona tenía en pantalla: si mientras tanto cambió, no se pisa.
 */
export async function guardarSeccion<S extends Seccion>(
  seccion: S,
  cambiar: (actual: Contenido[S]) => unknown,
  autor: Autor,
  opciones: { resumen?: string; esperada?: unknown } = {},
  reintentos = 3,
): Promise<{ version: number; valor: Contenido[S]; cambio: boolean }> {
  const { version, contenido } = await leerVersion()
  const actual = contenido[seccion]
  if (opciones.esperada !== undefined && !iguales(opciones.esperada, actual))
    throw new ErrorDeEdicion('Esta sección cambió mientras la editabas (otra persona o Claude). Recargá la página para ver lo último.')

  const revisado = Contenido.safeParse({ ...contenido, [seccion]: cambiar(structuredClone(actual)) })
  if (!revisado.success)
    throw new ErrorDeEdicion(explicarError(revisado.error), revisado.error.issues.map((i) => [i.path.slice(1).join('.'), i.message]))
  const valor = revisado.data[seccion]
  if (iguales(valor, actual)) return { version, valor, cambio: false }
  try {
    return { version: await insertar(version, revisado.data, opciones.resumen ?? SECCIONES[seccion], autor), valor, cambio: true }
  } catch (e) {
    // Otro cambio entró justo antes: se vuelve a aplicar este sobre lo nuevo.
    if (e instanceof OtroPrimero && reintentos > 0) return guardarSeccion(seccion, cambiar, autor, opciones, reintentos - 1)
    throw e
  }
}

export type EntradaHistorial = { id: number; resumen: string; autor: string; origen: string; creada: string }

export async function historial(limite = 50): Promise<EntradaHistorial[]> {
  const filas = await consultar<EntradaHistorial>(
    'select id, resumen, autor, origen, creada from versiones order by id desc limit $1',
    [limite],
  )
  return filas.map((f) => ({ ...f, id: Number(f.id), creada: new Date(f.creada).toISOString() }))
}

/** Vuelve el sitio entero a una versión anterior (0 = contenido original). Queda como un cambio más. */
export async function restaurar(id: number, autor: Autor): Promise<number> {
  let viejo: Contenido = inicial
  if (id !== 0) {
    const [fila] = await consultar<{ contenido: unknown }>('select contenido from versiones where id = $1', [id])
    if (!fila) throw new ErrorDeEdicion(`No existe la versión ${id}.`)
    viejo = Contenido.parse(fila.contenido)
  }
  const { version } = await leerVersion()
  return insertar(version, viejo, id === 0 ? 'Volvió al contenido original' : `Volvió a la versión ${id}`, autor)
}
