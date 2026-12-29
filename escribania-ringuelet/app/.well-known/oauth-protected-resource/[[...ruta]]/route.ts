import { origenDe } from '@/lib/oauth'

export function GET(pedido: Request) {
  const o = origenDe(pedido.headers)
  return Response.json({ resource: `${o}/api/mcp`, authorization_servers: [o], scopes_supported: ['sitio'], bearer_methods_supported: ['header'], resource_name: 'Sitio de la Escribanía Ringuelet Scatolini' })
}
