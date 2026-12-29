import { Analytics } from '@vercel/analytics/react'
import { DatosEstructurados } from '@/componentes/DatosEstructurados'
import { Encabezado } from '@/componentes/Encabezado'
import { Pie } from '@/componentes/Pie'
import { WhatsApp } from '@/componentes/WhatsApp'
import { leerContenido } from '@/lib/contenido'
import { fichaEscribania, refEscribania } from '@/lib/seo'
import { enlaceWhatsApp, SITIO } from '@/lib/sitio'

// Las páginas quedan guardadas y se rehacen al guardar un cambio; esto es el respaldo.
export const revalidate = 3600

export default async function Sitio({ children }: { children: React.ReactNode }) {
  const c = await leerContenido()
  return (
    <>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-white focus:p-3 focus:text-black">Ir al contenido</a>
      <DatosEstructurados fichas={[fichaEscribania(c), { '@type': 'WebSite', '@id': `${SITIO}/#sitio`, url: SITIO, name: c.datos.nombre, inLanguage: 'es-AR', publisher: refEscribania }]} />
      <Encabezado nombre={c.datos.nombre} />
      <main id="contenido" className="overflow-x-clip">{children}</main>
      <Pie contenido={c} />
      <WhatsApp href={enlaceWhatsApp(c.datos)} />
      <Analytics />
    </>
  )
}
