import type { Metadata } from 'next'
import { Bancos, Equipo, QuienesSomos, Trayectoria } from '@/componentes/Bloques'
import { DatosEstructurados } from '@/componentes/DatosEstructurados'
import { Portadilla } from '@/componentes/Portadilla'
import { leerContenido } from '@/lib/contenido'
import { metadatos, migas, refEscribania } from '@/lib/seo'
import { SITIO } from '@/lib/sitio'

export async function generateMetadata(): Promise<Metadata> {
  const { datos: d } = await leerContenido()
  return metadatos('/nosotros', `Escribanos en ${d.localidad}, desde ${d.fundada} | Ringuelet Scatolini`, `Quiénes somos: ${d.registro}, fundada en ${d.fundada}. Conocé a los escribanos y la historia de la escribanía en ${d.partido} y ${d.localidad}.`)
}

export default async function Nosotros() {
  const { nosotros, datos: d } = await leerContenido()
  return (
    <>
      <DatosEstructurados fichas={[{ '@type': 'AboutPage', url: `${SITIO}/nosotros`, about: refEscribania }, migas([['Nosotros', '/nosotros']])]} />
      <Portadilla titulo={`Escribanos en ${d.localidad} y ${d.partido} desde ${d.fundada}`}><p>{d.registro}</p></Portadilla>
      <div className="ancho py-12 md:py-16"><QuienesSomos nosotros={nosotros} /></div>
      <section className="ancho py-12"><h2 className="titulo mb-10">Nuestro equipo</h2><Equipo nosotros={nosotros} /></section>
      <section className="ancho py-12"><h2 className="titulo mb-10">Nuestra trayectoria</h2><Trayectoria nosotros={nosotros} /></section>
      <Bancos nosotros={nosotros} />
    </>
  )
}
