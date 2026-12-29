// Corre antes de cada build: crea las tablas que falten. Sin base, no hace nada.
import { readFileSync } from 'node:fs'
import pg from 'pg'

const url = process.env.DATABASE_URL
if (!url) {
  console.log('Sin DATABASE_URL: el sitio se publica con el contenido inicial y el panel queda apagado.')
} else {
  const db = new pg.Client({ connectionString: url })
  await db.connect()
  await db.query(readFileSync(new URL('./esquema.sql', import.meta.url), 'utf8'))
  await db.end()
  console.log('Base lista.')
}
