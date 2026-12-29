import 'server-only'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

type Fila = Record<string, unknown>
type Consultar = (sql: string, valores: unknown[]) => Promise<{ rows: Fila[] }>

const global = globalThis as unknown as { _db?: Promise<Consultar> }

/** Con PGLITE_DIR se usa una base en una carpeta local, para desarrollar sin cuentas externas. */
export const hayBase = () => Boolean(process.env.DATABASE_URL || process.env.PGLITE_DIR)

async function conectar(): Promise<Consultar> {
  if (process.env.DATABASE_URL) {
    const { Pool } = await import('pg')
    const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3, connectionTimeoutMillis: 8000 })
    pool.on('error', (e) => console.error('Conexión a la base perdida:', e.message))
    return (sql, valores) => pool.query(sql, valores)
  }
  const { PGlite } = await import('@electric-sql/pglite')
  const local = new PGlite(process.env.PGLITE_DIR!)
  await local.exec(await readFile(path.join(process.cwd(), 'scripts/esquema.sql'), 'utf8'))
  return (sql, valores) => local.query<Fila>(sql, valores)
}

export async function consultar<T = Fila>(sql: string, valores: unknown[] = []): Promise<T[]> {
  if (!hayBase()) throw new Error('La base de datos todavía no está conectada.')
  global._db ??= conectar().catch((e) => {
    global._db = undefined
    throw e
  })
  return (await (await global._db)(sql, valores)).rows as T[]
}
