import 'server-only'
import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'
import { consultar } from './db'
import { ErrorDeEdicion } from './contenido'

const MAXIMO = 4 * 1024 * 1024

/** El tipo sale de los bytes, no de lo que diga el nombre ni el navegador. */
export function tipoReal(b: Uint8Array): { tipo: string; ext: string } | null {
  const txt = (i: number, f: number) => String.fromCharCode(...b.subarray(i, f))
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { tipo: 'image/jpeg', ext: 'jpg' }
  if (b[0] === 0x89 && txt(1, 4) === 'PNG') return { tipo: 'image/png', ext: 'png' }
  if (txt(0, 4) === 'RIFF' && txt(8, 12) === 'WEBP') return { tipo: 'image/webp', ext: 'webp' }
  if (txt(0, 5) === '%PDF-') return { tipo: 'application/pdf', ext: 'pdf' }
  return null
}

export async function guardarArchivo(nombre: string, bytes: Uint8Array, autor: string): Promise<string> {
  if (bytes.length > MAXIMO) throw new ErrorDeEdicion('El archivo pesa más de 4 MB.')
  const real = tipoReal(bytes)
  if (!real) throw new ErrorDeEdicion('Solo se aceptan imágenes JPG, PNG o WebP y archivos PDF.')
  const base =
    nombre.replace(/\.[^.]*$/, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'archivo'
  const [fila] = await consultar<{ id: string }>(
    'insert into archivos (nombre, tipo, bytes, autor) values ($1, $2, $3, $4) returning id',
    [`${base}.${real.ext}`, real.tipo, Buffer.from(bytes), autor],
  )
  return `/archivos/${fila.id}/${base}.${real.ext}`
}

export function esIpPrivada(ip: string): boolean {
  if (isIP(ip) === 6) {
    const v4 = ip.toLowerCase().match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/)
    // Solo 2000::/3 es público.
    return v4 ? esIpPrivada(v4[1]) : !/^[23][0-9a-f]{3}:/i.test(ip)
  }
  const [a, b] = ip.split('.').map(Number)
  return (
    a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 192 && b === 0) || (a === 198 && (b === 18 || b === 19))
  )
}

/** Baja un archivo público que le pasaron a Claude. No sigue direcciones internas. */
export async function traerDeInternet(direccion: string): Promise<Uint8Array> {
  let url = new URL(direccion)
  for (let salto = 0; salto < 4; salto++) {
    if (url.protocol !== 'https:' || url.port) throw new ErrorDeEdicion('La dirección del archivo tiene que empezar con https://')
    const host = url.hostname.replace(/^\[|\]$/g, '')
    const ips = isIP(host) ? [{ address: host }] : await lookup(host, { all: true }).catch(() => [])
    if (!ips.length || ips.some((i) => esIpPrivada(i.address))) throw new ErrorDeEdicion('No se puede bajar un archivo de esa dirección.')
    const r = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(10_000) }).catch(() => null)
    if (!r) throw new ErrorDeEdicion('No se pudo bajar el archivo.')
    const destino = r.status >= 300 && r.status < 400 && r.headers.get('location')
    if (destino) {
      url = new URL(destino, url)
      continue
    }
    if (!r.ok || !r.body) throw new ErrorDeEdicion(`No se pudo bajar el archivo (respuesta ${r.status}).`)
    const partes: Uint8Array[] = []
    let total = 0
    for await (const parte of r.body as unknown as AsyncIterable<Uint8Array>) {
      total += parte.length
      if (total > MAXIMO) throw new ErrorDeEdicion('El archivo pesa más de 4 MB.')
      partes.push(parte)
    }
    return Buffer.concat(partes)
  }
  throw new ErrorDeEdicion('La dirección redirige demasiadas veces.')
}
