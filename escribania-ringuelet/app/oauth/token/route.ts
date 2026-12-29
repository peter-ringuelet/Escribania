import { hayBase } from '@/lib/db'
import { canjearCodigo, renovar } from '@/lib/oauth'

export async function POST(pedido: Request) {
  const sinGuardar = { headers: { 'Cache-Control': 'no-store' } }
  if (!hayBase()) return Response.json({ error: 'temporarily_unavailable' }, { status: 503 })
  const f = new URLSearchParams(await pedido.text())
  const tipo = f.get('grant_type')
  if (tipo !== 'authorization_code' && tipo !== 'refresh_token') return Response.json({ error: 'unsupported_grant_type' }, { status: 400, ...sinGuardar })
  const t = tipo === 'authorization_code' ? await canjearCodigo(f) : await renovar(f)
  return t ? Response.json(t, sinGuardar) : Response.json({ error: 'invalid_grant' }, { status: 400, ...sinGuardar })
}
