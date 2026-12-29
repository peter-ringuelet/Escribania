export function DatosEstructurados({ fichas }: { fichas: object[] }) {
  // Se escapa "<" para que ningún texto cargado desde el panel pueda cerrar la etiqueta.
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': fichas }).replace(/</g, '\\u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
