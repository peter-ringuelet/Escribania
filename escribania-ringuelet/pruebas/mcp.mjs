// Recorre la conexión completa como lo hace Claude: registro, permiso, token y herramientas.
// Uso: node pruebas/mcp.mjs http://localhost:3300   (contra una base de prueba: escribe y deshace)
// Imprime una dirección: abrila, ingresá al panel y aceptá.
import assert from 'node:assert/strict'
import { createHash, randomBytes } from 'node:crypto'
import { createServer } from 'node:http'
import { writeFileSync } from 'node:fs'

const base = process.argv[2] ?? 'http://localhost:3000'
assert.match(base, /^http:\/\/(localhost|127\.0\.0\.1):/, 'Solo contra un servidor local.')
const paso = (t) => console.log('✓', t)
const form = (o) => ({ method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(o) })

const sin = await fetch(`${base}/api/mcp`, { method: 'POST', body: '{}' })
assert.equal(sin.status, 401)
const recurso = await (await fetch(sin.headers.get('www-authenticate').match(/"(.+)"/)[1])).json()
const servidor = await (await fetch(`${recurso.authorization_servers[0]}/.well-known/oauth-authorization-server`)).json()
paso('sin permiso responde 401 y dice dónde pedirlo')

const registrar = (uri) => fetch(servidor.registration_endpoint, { method: 'POST', body: JSON.stringify({ client_name: 'Prueba', redirect_uris: [uri] }) })
for (const mala of ['https://malo.example/cb', 'https://claude.ai.malo.example/api/mcp/auth_callback', 'https://claude.ai/otra', 'javascript:alert(1)'])
  assert.equal((await registrar(mala)).status, 400, mala)
assert.equal((await registrar('https://claude.ai/api/mcp/auth_callback')).status, 201)
paso('solo se registran las direcciones de Claude')

const verificador = randomBytes(32).toString('base64url')
let recibir
const llegada = new Promise((r) => (recibir = r))
const oyente = createServer((q, s) => { recibir(new URL(q.url, 'http://localhost').searchParams); s.end('Listo, ya podes cerrar esta ventana.') })
await new Promise((r) => oyente.listen(0, r))
const redirect_uri = `http://localhost:${oyente.address().port}/cb`
const { client_id } = await (await registrar(redirect_uri)).json()
const url = `${servidor.authorization_endpoint}?${new URLSearchParams({ response_type: 'code', client_id, redirect_uri, state: 'e1', code_challenge_method: 'S256', code_challenge: createHash('sha256').update(verificador).digest('base64url') })}`
console.log('ABRIR', url)
if (process.env.ARCHIVO_URL) writeFileSync(process.env.ARCHIVO_URL, url)
const vuelta = await llegada
oyente.close()
assert.equal(vuelta.get('state'), 'e1')
const canje = { grant_type: 'authorization_code', client_id, redirect_uri, code: vuelta.get('code') }
const t = await (await fetch(servidor.token_endpoint, form({ ...canje, code_verifier: verificador }))).json()
assert.ok(t.access_token)
assert.equal((await fetch(servidor.token_endpoint, form({ ...canje, code_verifier: verificador }))).status, 400)
paso('el código sirve una sola vez')
const nuevo = await (await fetch(servidor.token_endpoint, form({ grant_type: 'refresh_token', client_id, refresh_token: t.refresh_token }))).json()
assert.ok(nuevo.access_token)
assert.equal((await fetch(servidor.token_endpoint, form({ grant_type: 'refresh_token', client_id: 'otro', refresh_token: nuevo.refresh_token }))).status, 400)
paso('el permiso se renueva solo para el mismo cliente')

let n = 0
const rpc = async (method, params, token = nuevo.access_token) => {
  const r = await fetch(`${base}/api/mcp`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'MCP-Protocol-Version': '2025-06-18' }, body: JSON.stringify({ jsonrpc: '2.0', id: ++n, method, params }) })
  return r.ok ? (await r.json()).result : { http: r.status }
}
const usar = async (name, args = {}) => { const r = await rpc('tools/call', { name, arguments: args }); return { mal: Boolean(r.isError), texto: r.content[0].text } }
assert.equal((await rpc('tools/list', {}, nuevo.refresh_token)).http, 401)
const inicio = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'prueba', version: '1' } })
assert.match(inicio.instructions, /publicidad excesiva/)
const { tools } = await rpc('tools/list', {})
paso(`${tools.length} herramientas: ${tools.map((x) => x.name).join(', ')}`)

const pagina = async (r) => (await fetch(base + r)).text()
const antes = JSON.parse((await usar('ver_sitio')).texto)
assert.ok(!(await usar('editar_datos', { cambios: { horaCierra: '17:30' } })).mal)
assert.match(await pagina('/contacto'), /17:30/)
paso('un cambio de horario se ve enseguida en el sitio')
assert.ok((await usar('editar_datos', { cambios: { horaCierra: 'a la tarde' } })).mal)
assert.ok((await usar('editar_datos', { cambios: { instagram: 'javascript:alert(1)' } })).mal)
paso('los datos inválidos se rechazan')
const alta = await usar('guardar_noticia', { campos: { titulo: 'Prueba </script><img src=x onerror=alert(1)>', resumen: 'Resumen de prueba', texto: '## Uno\n- [mal](javascript:alert(1))\n- [bien](https://claude.ai)' } })
assert.ok(!alta.mal, alta.texto)
const ruta = new URL(alta.texto.match(/https:\S+/)[0]).pathname
const html = await pagina(ruta)
assert.ok(!html.includes('<img src=x') && !html.includes('href="javascript:') && html.includes('href="https://claude.ai"'))
paso('una noticia nueva se publica y su texto no puede meter código')
const slug = ruta.split('/').pop()
await usar('guardar_noticia', { slug, campos: { publicada: false } })
assert.equal((await fetch(base + ruta)).status, 404)
assert.ok(!(await usar('borrar_noticia', { slug })).mal)
assert.ok((await usar('borrar_servicio', { slug: 'no-existe' })).mal)
paso('despublicar y borrar funcionan')
const [a, b] = await Promise.all([usar('editar_portada', { cambios: { bajada: 'Uno' } }), usar('editar_nosotros', { cambios: { texto: 'Dos' } })])
const final = JSON.parse((await usar('ver_sitio')).texto)
const nosotros = JSON.parse((await usar('ver_seccion', { seccion: 'nosotros' })).texto)
assert.ok(!a.mal && !b.mal)
assert.equal(final.inicio.bajada, 'Uno')
assert.equal(nosotros.texto, 'Dos')
paso('dos cambios a la vez no se pisan')
for (const direccion of ['https://127.0.0.1/a.png', 'https://localhost/a.png', 'http://claude.ai/a.png', 'https://169.254.169.254/latest', 'https://[::1]/a.png'])
  assert.ok((await usar('subir_archivo', { direccion, nombre: 'x' })).mal, direccion)
paso('no baja archivos de direcciones internas')
await usar('restaurar_version', { version: antes.version })
assert.deepEqual(JSON.parse((await usar('ver_sitio')).texto).datos, antes.datos)
paso('volver a la versión anterior deja todo como estaba')
