import { z } from 'zod'

/** Única definición de qué se puede editar: la usan el sitio, el panel y el MCP. */

export const ICONOS = [
  'documento', 'personas', 'casa', 'maletin', 'llave', 'firma', 'escudo', 'lapiz',
  'regalo', 'escudo-tilde', 'corazon', 'compartir', 'tilde', 'reloj', 'mapa', 'banco',
] as const

const VACIO = 'No puede quedar vacío'
const parrafo = (max = 6000) => z.string().trim().max(max, `Es muy largo: hasta ${max} letras`)
const linea = (max = 200) => parrafo(max).min(1, VACIO)
const slug = z
  .string()
  .min(1, VACIO)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Solo minúsculas, números y guiones (ej. compraventa-de-inmuebles)')
  .max(90)
/** Archivo propio ("/logo.png", "/archivos/…"). No se aceptan direcciones de otros sitios. */
const archivo = z.string().min(1, 'Falta subir la imagen').regex(/^\/(?!\/)[\w\-./%]+$/, 'Tiene que ser un archivo del sitio (empieza con /)')
const archivoOpcional = z.union([z.literal(''), archivo])
const enlace = z.url({ protocol: /^https$/, error: 'Tiene que empezar con https://' })
const enlaceOpcional = z.union([z.literal(''), enlace])
const hora = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Formato HH:MM')

export const Pregunta = z.object({ pregunta: linea(250), respuesta: parrafo(3000).min(1, VACIO) })

export const Servicio = z.object({
  slug,
  titulo: linea(100),
  icono: z.enum(ICONOS),
  resumen: linea(300),
  texto: parrafo(),
  documentos: z.array(linea(300)).max(20),
  preguntas: z.array(Pregunta).max(15),
  tituloSeo: parrafo(70),
  descripcionSeo: parrafo(170),
})

export const Noticia = z.object({
  slug,
  titulo: linea(200),
  resumen: linea(600),
  texto: parrafo(20000),
  fecha: z.iso.date('Elegí la fecha'),
  imagen: archivoOpcional,
  pdf: archivoOpcional,
  publicada: z.boolean(),
})

export const Datos = z.object({
  nombre: linea(100),
  descripcion: linea(400),
  registro: linea(120),
  fundada: z.string().regex(/^\d{4}$/, 'Año de cuatro cifras'),
  direccion: linea(150),
  localidad: linea(80),
  partido: linea(80),
  provincia: linea(80),
  codigoPostal: z.string().trim().max(12),
  latitud: z.number('Falta el número').min(-90).max(90),
  longitud: z.number('Falta el número').min(-180).max(180),
  mapa: enlaceOpcional,
  telefonos: z.array(linea(40)).min(1, 'Poné al menos uno').max(5, 'Hasta cinco'),
  whatsapp: z.string().regex(/^\d{8,15}$/, 'Solo números, con 549 adelante'),
  email: z.email('Revisá el correo'),
  instagram: enlaceOpcional,
  perfiles: z.array(enlace).max(10),
  diasAtencion: linea(80),
  horaAbre: hora,
  horaCierra: hora,
  zonas: z.array(linea(80)).max(20),
})

export const Inicio = z.object({
  titulo: linea(90),
  tituloDestacado: parrafo(90),
  bajada: linea(400),
  imagen: archivo,
  destacados: z
    .array(z.object({ icono: z.enum(ICONOS), titulo: linea(80), descripcion: linea(200) }))
    .max(4, 'Hasta cuatro'),
  tituloSeo: linea(70),
  descripcionSeo: linea(170),
})

export const Nosotros = z.object({
  texto: parrafo().min(1, VACIO),
  imagen: archivo,
  equipo: z
    .array(z.object({ nombre: linea(100), rol: linea(80), foto: archivoOpcional, descripcion: parrafo(800) }))
    .max(20),
  trayectoria: z
    .array(z.object({ anio: z.string().regex(/^\d{4}$/, 'Año de cuatro cifras'), titulo: linea(120), descripcion: linea(500) }))
    .max(30),
  bancos: z.array(z.object({ nombre: linea(80), logo: archivo })).max(12),
})

const sinRepetir = <T extends { slug: string }>(lista: T[]) =>
  new Set(lista.map((x) => x.slug)).size === lista.length
const REPETIDO = 'Hay dos con la misma dirección web (slug)'

export const Contenido = z.object({
  datos: Datos,
  inicio: Inicio,
  servicios: z.array(Servicio).max(40).refine(sinRepetir, REPETIDO),
  nosotros: Nosotros,
  noticias: z.array(Noticia).max(500).refine(sinRepetir, REPETIDO),
  preguntas: z.array(Pregunta).max(60),
})

export type Contenido = z.infer<typeof Contenido>
export type Seccion = keyof Contenido
export type Servicio = z.infer<typeof Servicio>
export type Noticia = z.infer<typeof Noticia>
export type Pregunta = z.infer<typeof Pregunta>
export type Datos = z.infer<typeof Datos>
export type Icono = (typeof ICONOS)[number]

export const SECCIONES: Record<Seccion, string> = {
  datos: 'Contacto y horario',
  inicio: 'Portada',
  servicios: 'Servicios',
  nosotros: 'Quiénes somos',
  noticias: 'Noticias',
  preguntas: 'Preguntas frecuentes',
}

export const esSeccion = (s: string): s is Seccion => Object.hasOwn(SECCIONES, s)

/** Errores de validación en una frase que entienda quien edita. */
export function explicarError(error: z.ZodError): string {
  return error.issues
    .slice(0, 5)
    .map((i) => `${i.path.map((p) => (typeof p === 'number' ? `n.º ${p + 1}` : String(p))).join(' › ') || 'contenido'}: ${i.message}`)
    .join(' · ')
}
