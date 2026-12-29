import { consultar, hayBase } from '@/lib/db'

export async function GET(_: Request, { params }: { params: Promise<{ id: string; nombre: string }> }) {
  const { id, nombre } = await params
  if (!hayBase() || !/^[0-9a-f-]{36}$/.test(id)) return new Response('No encontrado', { status: 404 })
  const [a] = await consultar<{ tipo: string; bytes: Uint8Array }>('select tipo, bytes from archivos where id = $1 and nombre = $2', [id, nombre])
  if (!a) return new Response('No encontrado', { status: 404 })
  return new Response(new Uint8Array(a.bytes), {
    headers: { 'Content-Type': a.tipo, 'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable' },
  })
}
