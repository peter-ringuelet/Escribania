import type { Seccion } from './esquema'

/** Cómo se muestra cada dato en el panel. La validación está en esquema.ts. */
export type Campo = {
  clave: string
  nombre: string
  ayuda?: string
  /** Subtítulo que junta este campo con los que siguen y tienen el mismo. */
  grupo?: string
  /** Va plegado al final, bajo este título: lo que casi nunca se toca. */
  plegado?: string
  /** Ocupa medio renglón en la compu. */
  medio?: true
} & (
  | { tipo: 'linea' | 'parrafo' | 'texto' | 'fecha' | 'hora' | 'numero' | 'imagen' | 'pdf' | 'icono' | 'si-no' }
  | { tipo: 'renglones'; uno: string }
  | { tipo: 'lista'; uno: string; titulo: string; campos: Campo[]; nuevo: Record<string, unknown> }
)

const GOOGLE = 'Opciones avanzadas'
const slug: Campo = { clave: 'slug', nombre: 'Dirección web', tipo: 'linea', plegado: GOOGLE, ayuda: 'Se arma sola con el título. Si la cambiás, los enlaces viejos dejan de funcionar.' }
const seo: Campo[] = [
  { clave: 'tituloSeo', nombre: 'Título en Google', tipo: 'linea', plegado: GOOGLE, ayuda: 'Hasta 60 letras. Vacío, usa el título de arriba.' },
  { clave: 'descripcionSeo', nombre: 'Descripción en Google', tipo: 'parrafo', plegado: GOOGLE, ayuda: 'Hasta 155 letras. Vacía, usa el resumen.' },
]
const preguntas: Campo[] = [
  { clave: 'pregunta', nombre: 'Pregunta', tipo: 'linea' },
  { clave: 'respuesta', nombre: 'Respuesta', tipo: 'texto' },
]
const preguntaNueva = { pregunta: '', respuesta: '' }

const CONTACTO = 'Teléfonos y correo'
const HORARIO = 'Horario'
const DIRECCION = 'Dirección'
const OTROS = 'Otros datos de la escribanía'

export const CAMPOS: Record<Seccion, Campo[]> = {
  datos: [
    { clave: 'telefonos', nombre: 'Teléfonos', tipo: 'renglones', uno: 'teléfono', grupo: CONTACTO },
    { clave: 'whatsapp', nombre: 'WhatsApp', tipo: 'linea', medio: true, grupo: CONTACTO, ayuda: 'Solo números, con 549 adelante. Ej.: 5491122334455' },
    { clave: 'email', nombre: 'Correo', tipo: 'linea', medio: true, grupo: CONTACTO, ayuda: 'Acá llegan las consultas de la web' },
    { clave: 'instagram', nombre: 'Instagram', tipo: 'linea', grupo: CONTACTO, ayuda: 'El enlace completo. Ej.: https://www.instagram.com/tu_cuenta' },
    { clave: 'diasAtencion', nombre: 'Días de atención', tipo: 'linea', grupo: HORARIO },
    { clave: 'horaAbre', nombre: 'Abre', tipo: 'hora', medio: true, grupo: HORARIO },
    { clave: 'horaCierra', nombre: 'Cierra', tipo: 'hora', medio: true, grupo: HORARIO },
    { clave: 'direccion', nombre: 'Calle, número y oficina', tipo: 'linea', grupo: DIRECCION },
    { clave: 'localidad', nombre: 'Localidad', tipo: 'linea', medio: true, grupo: DIRECCION },
    { clave: 'partido', nombre: 'Partido', tipo: 'linea', medio: true, grupo: DIRECCION },
    { clave: 'provincia', nombre: 'Provincia', tipo: 'linea', medio: true, grupo: DIRECCION },
    { clave: 'codigoPostal', nombre: 'Código postal', tipo: 'linea', medio: true, grupo: DIRECCION },
    { clave: 'mapa', nombre: 'Enlace a Google Maps', tipo: 'linea', grupo: DIRECCION, ayuda: 'En Google Maps: Compartir → Copiar vínculo' },
    { clave: 'nombre', nombre: 'Nombre', tipo: 'linea', plegado: OTROS },
    { clave: 'descripcion', nombre: 'Descripción', tipo: 'parrafo', plegado: OTROS, ayuda: 'La leen Google y los asistentes de IA. Usá datos concretos.' },
    { clave: 'registro', nombre: 'Registro notarial', tipo: 'linea', medio: true, plegado: OTROS },
    { clave: 'fundada', nombre: 'Año de fundación', tipo: 'linea', medio: true, plegado: OTROS },
    { clave: 'zonas', nombre: 'Zonas donde trabajan', tipo: 'renglones', uno: 'zona', plegado: OTROS },
    { clave: 'perfiles', nombre: 'Otras páginas de la escribanía', tipo: 'renglones', uno: 'enlace', plegado: OTROS, ayuda: 'Ficha de Google, LinkedIn, Colegio de Escribanos' },
    { clave: 'latitud', nombre: 'Latitud', tipo: 'numero', medio: true, plegado: OTROS },
    { clave: 'longitud', nombre: 'Longitud', tipo: 'numero', medio: true, plegado: OTROS },
  ],
  inicio: [
    { clave: 'titulo', nombre: 'Título', tipo: 'linea', medio: true },
    { clave: 'tituloDestacado', nombre: 'Parte del título en dorado', tipo: 'linea', medio: true },
    { clave: 'bajada', nombre: 'Texto debajo del título', tipo: 'parrafo' },
    { clave: 'imagen', nombre: 'Foto de fondo', tipo: 'imagen' },
    {
      clave: 'destacados', nombre: 'Los datos que van debajo de la foto', ayuda: 'Hasta cuatro', tipo: 'lista', uno: 'dato', titulo: 'titulo',
      nuevo: { icono: 'tilde', titulo: '', descripcion: '' },
      campos: [
        { clave: 'titulo', nombre: 'Título', tipo: 'linea' },
        { clave: 'descripcion', nombre: 'Texto', tipo: 'linea' },
        { clave: 'icono', nombre: 'Dibujo', tipo: 'icono' },
      ],
    },
    { clave: 'tituloSeo', nombre: 'Título en Google', tipo: 'linea', plegado: GOOGLE, ayuda: 'Hasta 60 letras' },
    { clave: 'descripcionSeo', nombre: 'Descripción en Google', tipo: 'parrafo', plegado: GOOGLE, ayuda: 'Hasta 155 letras' },
  ],
  servicios: [
    { clave: 'titulo', nombre: 'Nombre', tipo: 'linea' },
    { clave: 'resumen', nombre: 'Resumen', tipo: 'parrafo', ayuda: 'Es lo que se lee en la tarjeta' },
    { clave: 'texto', nombre: 'Texto de la página', tipo: 'texto' },
    { clave: 'documentos', nombre: 'Documentos que hay que traer', tipo: 'renglones', uno: 'documento' },
    { clave: 'preguntas', nombre: 'Preguntas sobre este servicio', tipo: 'lista', uno: 'pregunta', titulo: 'pregunta', campos: preguntas, nuevo: preguntaNueva },
    { clave: 'icono', nombre: 'Dibujo', tipo: 'icono' },
    slug,
    ...seo,
  ],
  nosotros: [
    { clave: 'texto', nombre: 'Quiénes somos', tipo: 'texto' },
    { clave: 'imagen', nombre: 'Foto', tipo: 'imagen' },
    {
      clave: 'equipo', nombre: 'Equipo', tipo: 'lista', uno: 'persona', titulo: 'nombre',
      nuevo: { nombre: '', rol: '', foto: '', descripcion: '' },
      campos: [
        { clave: 'nombre', nombre: 'Nombre', tipo: 'linea', medio: true },
        { clave: 'rol', nombre: 'Cargo', tipo: 'linea', medio: true, ayuda: 'Ej.: Escribano' },
        { clave: 'foto', nombre: 'Foto', tipo: 'imagen' },
        { clave: 'descripcion', nombre: 'Descripción', tipo: 'parrafo' },
      ],
    },
    {
      clave: 'trayectoria', nombre: 'Trayectoria', tipo: 'lista', uno: 'año', titulo: 'anio',
      nuevo: { anio: '', titulo: '', descripcion: '' },
      campos: [
        { clave: 'anio', nombre: 'Año', tipo: 'linea', medio: true },
        { clave: 'titulo', nombre: 'Título', tipo: 'linea', medio: true },
        { clave: 'descripcion', nombre: 'Texto', tipo: 'parrafo' },
      ],
    },
    {
      clave: 'bancos', nombre: 'Bancos', tipo: 'lista', uno: 'banco', titulo: 'nombre', nuevo: { nombre: '', logo: '' },
      campos: [
        { clave: 'nombre', nombre: 'Nombre', tipo: 'linea' },
        { clave: 'logo', nombre: 'Logo', tipo: 'imagen' },
      ],
    },
  ],
  noticias: [
    { clave: 'titulo', nombre: 'Título', tipo: 'linea' },
    { clave: 'resumen', nombre: 'Resumen', tipo: 'parrafo', ayuda: 'Es lo que se lee en la tarjeta' },
    { clave: 'texto', nombre: 'Texto', tipo: 'texto' },
    { clave: 'imagen', nombre: 'Foto', tipo: 'imagen', medio: true },
    { clave: 'pdf', nombre: 'PDF para descargar', tipo: 'pdf', medio: true },
    { clave: 'fecha', nombre: 'Fecha', tipo: 'fecha', medio: true },
    { clave: 'publicada', nombre: 'Mostrarla en la web', tipo: 'si-no' },
    slug,
  ],
  preguntas,
}

/** Secciones que son una lista de cosas: se editan de a una. */
export const LISTAS = {
  servicios: { uno: 'servicio', titulo: 'titulo', nuevo: { slug: '', titulo: '', icono: 'documento', resumen: '', texto: '', documentos: [], preguntas: [], tituloSeo: '', descripcionSeo: '' } },
  noticias: { uno: 'noticia', titulo: 'titulo', nuevo: { slug: '', titulo: '', resumen: '', texto: '', fecha: '', imagen: '', pdf: '', publicada: true } },
  preguntas: { uno: 'pregunta', titulo: 'pregunta', nuevo: preguntaNueva },
} as const

/** Qué explica cada pantalla y dónde se ve en el sitio. */
export const PANTALLAS: Record<Seccion, { ayuda: string; ruta: string }> = {
  datos: { ayuda: 'Se actualizan en toda la web a la vez.', ruta: '/contacto' },
  inicio: { ayuda: 'Lo primero que se ve al entrar.', ruta: '/' },
  servicios: { ayuda: 'Tocá uno para cambiarlo.', ruta: '/servicios' },
  nosotros: { ayuda: 'La historia, el equipo y los bancos.', ruta: '/nosotros' },
  noticias: { ayuda: 'Se ordenan solas por fecha.', ruta: '/noticias' },
  preguntas: { ayuda: 'Las que valen para toda la escribanía. Las de cada trámite están en su servicio.', ruta: '/preguntas-frecuentes' },
}

export const hacerSlug = (t: string) =>
  t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 80).replace(/^-|-$/g, '')
