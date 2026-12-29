import { origenDe } from '@/lib/oauth'

export function GET(pedido: Request) {
  const o = origenDe(pedido.headers)
  return Response.json({
    issuer: o,
    authorization_endpoint: `${o}/oauth/autorizar`,
    token_endpoint: `${o}/oauth/token`,
    registration_endpoint: `${o}/oauth/registro`,
    response_types_supported: ['code'],
    grant_types_supported: ['authorization_code', 'refresh_token'],
    token_endpoint_auth_methods_supported: ['none'],
    code_challenge_methods_supported: ['S256'],
    scopes_supported: ['sitio'],
  })
}
