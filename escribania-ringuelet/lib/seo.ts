import type { Metadata } from 'next'
import type { Contenido, Pregunta } from '@/contenido/esquema'
import { enlaceTelefono, SITIO } from './sitio'

const ID = `${SITIO}/#escribania`

export function metadatos(ruta: string, titulo: string, descripcion: string, extra: Metadata = {}): Metadata {
  return {
    title: { absolute: titulo },
    description: descripcion,
    alternates: { canonical: ruta },
    openGraph: { title: titulo, description: descripcion, url: ruta, siteName: 'Escribanía Ringuelet Scatolini', locale: 'es_AR', type: 'website', images: [{ url: '/opengraph-image', width: 1200, height: 630 }] },
    ...extra,
  }
}

/** Ficha de la escribanía: lo que Google y los asistentes de IA leen como datos. */
export function fichaEscribania({ datos: d, servicios, nosotros }: Contenido) {
  return {
    '@type': 'Notary',
    '@id': ID,
    name: d.nombre,
    description: d.descripcion,
    url: SITIO,
    logo: `${SITIO}/logo-112x112.png`,
    image: `${SITIO}/opengraph-image`,
    foundingDate: d.fundada,
    identifier: d.registro,
    telephone: enlaceTelefono(d.telefonos[0]).slice(4),
    email: d.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: d.direccion,
      addressLocality: d.localidad,
      addressRegion: d.provincia,
      ...(d.codigoPostal && { postalCode: d.codigoPostal }),
      addressCountry: 'AR',
    },
    geo: { '@type': 'GeoCoordinates', latitude: d.latitud, longitude: d.longitud },
    ...(d.mapa && { hasMap: d.mapa }),
    sameAs: [d.instagram, ...d.perfiles].filter(Boolean),
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: d.horaAbre,
      closes: d.horaCierra,
    },
    areaServed: d.zonas.map((name) => ({ '@type': 'Place', name })),
    founder: nosotros.equipo.filter((p) => /fundador/i.test(p.rol)).map((p) => ({ '@type': 'Person', name: p.nombre })),
    employee: nosotros.equipo
      .filter((p) => !/fundador/i.test(p.rol))
      .map((p) => ({ '@type': 'Person', name: p.nombre, jobTitle: p.rol, ...(p.foto && { image: SITIO + p.foto }) })),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Servicios notariales',
      itemListElement: servicios.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: s.titulo, url: `${SITIO}/servicios/${s.slug}` },
      })),
    },
  }
}

export const refEscribania = { '@id': ID }

export const migas = (camino: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Inicio', '/'], ...camino].map(([name, ruta], i) => ({
    '@type': 'ListItem', position: i + 1, name, item: ruta === '/' ? SITIO : SITIO + ruta,
  })),
})

export const fichaPreguntas = (lista: Pregunta[]) => ({
  '@type': 'FAQPage',
  mainEntity: lista.map((p) => ({ '@type': 'Question', name: p.pregunta, acceptedAnswer: { '@type': 'Answer', text: p.respuesta } })),
})

