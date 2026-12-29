import 'server-only'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import { Contenido, Datos, Inicio, Nosotros, Noticia, Pregunta, Servicio, type Seccion } from '@/contenido/esquema'
import { hacerSlug } from '@/contenido/campos'
import { guardarArchivo, traerDeInternet } from './archivos'
import { ErrorDeEdicion, guardarSeccion, historial, leerVersion, restaurar, type Autor } from './contenido'
import { SITIO } from './sitio'
import type { Usuario } from './sesion'

const INSTRUCCIONES = `Editás el sitio público de la Escribanía Ringuelet Scatolini (${SITIO}). Los cambios se publican al instante.

- Antes de cambiar algo, leé lo que hay con ver_sitio o ver_seccion.
- Mostrale a la persona el texto exacto y esperá su confirmación antes de guardar, salvo que ya te lo haya dictado.
- No inventes datos: años, cantidades, premios, matrículas, montos o normas salen de la persona o de una fuente oficial que cites.
- El Reglamento Notarial de la Provincia de Buenos Aires prohíbe la publicidad excesiva. No uses superlativos ni comparaciones ("la mejor", "la número uno") ni promesas de resultado: informá con hechos.
- Escribí en español rioplatense, claro y con respuestas directas. Los textos largos aceptan "## " para subtítulos, "- " para listas y [texto](https://…) para enlaces.
- Si algo sale mal, deshacé con restaurar_version.`

type Respuesta = { content: { type: 'text'; text: string }[]; isError?: boolean }
const texto = (t: string): Respuesta => ({ content: [{ type: 'text', text: t }] })
const json = (x: unknown) => texto(JSON.stringify(x, null, 2))

async function intentar(tarea: () => Promise<Respuesta>): Promise<Respuesta> {
  try {
    return await tarea()
  } catch (e) {
    if (!(e instanceof ErrorDeEdicion)) console.error('Error en el MCP:', e)
    return { ...texto(e instanceof ErrorDeEdicion ? e.message : 'No se pudo completar. Probá de nuevo en un momento.'), isError: true }
  }
}

const leer = { readOnlyHint: true, openWorldHint: false }
const escribir = { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false }

export function crearServidor(usuario: Usuario) {
  const autor: Autor = { nombre: usuario.nombre, origen: 'claude' }
  const mcp = new McpServer({ name: 'escribania-ringuelet-scatolini', version: '1.0.0' }, { instructions: INSTRUCCIONES })
  const guardado = (r: { version: number; cambio: boolean }, ruta: string) =>
    texto(r.cambio ? `Guardado y publicado (versión ${r.version}). Se ve en ${SITIO}${ruta}` : 'No había nada para cambiar: ya estaba así.')

  mcp.registerTool('ver_sitio', {
    title: 'Ver el sitio', annotations: leer,
    description: 'Resumen de todo el sitio: datos de contacto, portada, lista de servicios, noticias y preguntas. Usala primero.',
  }, () => intentar(async () => {
    const { contenido: c, version } = await leerVersion()
    return json({
      version, sitio: SITIO, datos: c.datos, inicio: c.inicio,
      servicios: c.servicios.map((s) => ({ slug: s.slug, titulo: s.titulo, resumen: s.resumen })),
      noticias: c.noticias.map((n) => ({ slug: n.slug, titulo: n.titulo, fecha: n.fecha, publicada: n.publicada })),
      equipo: c.nosotros.equipo.map((p) => `${p.nombre} (${p.rol})`),
      preguntas: c.preguntas.map((p) => p.pregunta),
    })
  }))

  mcp.registerTool('ver_seccion', {
    title: 'Ver una sección completa', annotations: leer,
    description: 'Contenido completo de una sección. Para un servicio o una noticia, pasá también su slug.',
    inputSchema: { seccion: z.enum(Object.keys(Contenido.shape) as [Seccion, ...Seccion[]]), slug: z.string().optional() },
  }, ({ seccion, slug }) => intentar(async () => {
    const valor = (await leerVersion()).contenido[seccion]
    if (!slug) return json(valor)
    const uno = Array.isArray(valor) && valor.find((x) => 'slug' in x && x.slug === slug)
    if (!uno) throw new ErrorDeEdicion(`No hay nada con el slug "${slug}" en ${seccion}.`)
    return json(uno)
  }))

  const parcial = <S extends 'datos' | 'inicio' | 'nosotros'>(seccion: S, nombre: string, titulo: string, descripcion: string, forma: z.ZodObject, ruta: string) =>
    mcp.registerTool(nombre, {
      title: titulo, annotations: escribir,
      description: `${descripcion} Mandá solo lo que cambia. Las listas se reemplazan enteras: leé la actual y mandala completa.`,
      inputSchema: { cambios: forma.partial() },
    }, ({ cambios }) => intentar(async () => {
      const claves = Object.keys(cambios)
      if (!claves.length) throw new ErrorDeEdicion('No mandaste ningún cambio.')
      return guardado(await guardarSeccion(seccion, (a) => ({ ...a, ...cambios }), autor, { resumen: `${titulo}: ${claves.join(', ')}` }), ruta)
    }))
  parcial('datos', 'editar_datos', 'Editar datos y contacto', 'Cambia horario, teléfonos, dirección, WhatsApp, email, redes o zonas.', Datos, '/contacto')
  parcial('inicio', 'editar_portada', 'Editar portada', 'Cambia título, bajada, imagen y destacados de la página principal.', Inicio, '/')
  parcial('nosotros', 'editar_nosotros', 'Editar nosotros', 'Cambia el texto institucional, el equipo, la trayectoria o los bancos.', Nosotros, '/nosotros')

  const conSlug = <T extends { slug: string; titulo: string }>(
    seccion: 'servicios' | 'noticias', uno: string, base: Omit<T, 'slug' | 'titulo' | 'resumen'>, forma: z.ZodObject,
  ) => {
    mcp.registerTool(`guardar_${uno}`, {
      title: `Crear o editar ${uno}`, annotations: escribir,
      description: `Con un slug que existe, cambia solo los campos que mandes. Sin slug, crea ${uno === 'noticia' ? 'una noticia nueva' : 'un servicio nuevo'} (hacen falta titulo y resumen).`,
      inputSchema: { slug: z.string().optional().describe('El de la que querés editar. Vacío para crear.'), campos: forma.partial() },
    }, ({ slug, campos }) => intentar(async () => {
      let final = slug ?? ''
      const r = await guardarSeccion(seccion, (lista) => {
        const actual = lista as unknown as T[]
        if (slug) {
          const i = actual.findIndex((x) => x.slug === slug)
          if (i < 0) throw new ErrorDeEdicion(`No existe "${slug}". Mirá los slugs con ver_sitio, o no mandes slug para crear.`)
          actual[i] = { ...actual[i], ...campos }
          final = actual[i].slug
          return actual
        }
        const nuevo = { ...base, slug: hacerSlug(String(campos.titulo ?? '')), ...campos } as T
        final = nuevo.slug
        return seccion === 'noticias' ? [nuevo, ...actual] : [...actual, nuevo]
      }, autor, { resumen: `${slug ? 'Editó' : 'Creó'} ${uno}: ${campos.titulo ?? slug}` })
      return guardado(r, `/${seccion}/${final}`)
    }))
    mcp.registerTool(`borrar_${uno}`, {
      title: `Borrar ${uno}`, annotations: escribir,
      description: 'Lo saca del sitio. Pedí confirmación antes. Se puede deshacer con restaurar_version.',
      inputSchema: { slug: z.string() },
    }, ({ slug }) => intentar(async () => {
      const r = await guardarSeccion(seccion, (lista) => {
        const queda = (lista as { slug: string }[]).filter((x) => x.slug !== slug)
        if (queda.length === lista.length) throw new ErrorDeEdicion(`No existe "${slug}".`)
        return queda
      }, autor, { resumen: `Borró ${uno}: ${slug}` })
      return guardado(r, `/${seccion}`)
    }))
  }
  conSlug<Servicio>('servicios', 'servicio', { icono: 'documento', texto: '', documentos: [], preguntas: [], tituloSeo: '', descripcionSeo: '' }, Servicio)
  const hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' })
  conSlug<Noticia>('noticias', 'noticia', { texto: '', fecha: hoy, imagen: '', pdf: '', publicada: true }, Noticia)

  mcp.registerTool('guardar_preguntas', {
    title: 'Editar preguntas frecuentes', annotations: escribir,
    description: 'Reemplaza la lista entera de preguntas frecuentes generales. Leé la actual con ver_seccion y mandala completa con tus cambios. Las cinco primeras salen en la portada.',
    inputSchema: { preguntas: z.array(Pregunta) },
  }, ({ preguntas }) => intentar(async () =>
    guardado(await guardarSeccion('preguntas', () => preguntas, autor), '/preguntas-frecuentes')))

  mcp.registerTool('subir_archivo', {
    title: 'Subir imagen o PDF', annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    description: 'Guarda en el sitio una imagen (JPG, PNG, WebP) o un PDF desde una dirección https pública, de hasta 4 MB. Devuelve la ruta para usar en imagen, foto, logo o pdf. Si la persona tiene el archivo en su computadora, se sube desde el panel.',
    inputSchema: { direccion: z.url(), nombre: z.string().min(1).max(100).describe('Nombre descriptivo, ej. "frente-escribania"') },
  }, ({ direccion, nombre }) => intentar(async () =>
    texto(`Archivo guardado. Usá esta ruta: ${await guardarArchivo(nombre, await traerDeInternet(direccion), usuario.nombre)}`)))

  mcp.registerTool('ver_historial', {
    title: 'Ver historial', annotations: leer,
    description: 'Últimos cambios del sitio: qué, quién y cuándo.',
    inputSchema: { cantidad: z.number().int().min(1).max(50).default(15) },
  }, ({ cantidad }) => intentar(async () => json(await historial(cantidad))))

  mcp.registerTool('restaurar_version', {
    title: 'Volver a una versión', annotations: escribir,
    description: 'Vuelve TODO el sitio a una versión del historial (0 = contenido original). Para deshacer el último cambio, usá la versión anterior a la actual. Pedí confirmación antes.',
    inputSchema: { version: z.number().int().min(0) },
  }, ({ version }) => intentar(async () => texto(`Listo: el sitio volvió a la versión ${version} (quedó como versión ${await restaurar(version, autor)}).`)))

  return mcp
}
