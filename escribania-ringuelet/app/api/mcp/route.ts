import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { hayBase } from '@/lib/db'
import { crearServidor } from '@/lib/mcp'
import { origenDe, usuarioDelToken } from '@/lib/oauth'

export const maxDuration = 30

/** Sin estado: cada pedido trae su permiso y arma su propio servidor. */
export async function POST(pedido: Request) {
  if (!hayBase()) return Response.json({ error: 'La base de datos todavía no está conectada.' }, { status: 503 })
  const usuario = await usuarioDelToken(pedido.headers.get('authorization'))
  if (!usuario)
    return Response.json({ error: 'invalid_token' }, {
      status: 401,
      headers: { 'WWW-Authenticate': `Bearer resource_metadata="${origenDe(pedido.headers)}/.well-known/oauth-protected-resource/api/mcp"` },
    })
  const transporte = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true })
  await crearServidor(usuario).connect(transporte)
  return transporte.handleRequest(pedido)
}

const soloPost = () => new Response(null, { status: 405, headers: { Allow: 'POST' } })
export { soloPost as GET, soloPost as DELETE }
