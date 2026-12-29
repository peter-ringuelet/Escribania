import type { Metadata } from 'next'
import { PaginaInicio } from '@/componentes/Paginas'
import { leerContenido } from '@/lib/contenido'
import { metadatos } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const { inicio } = await leerContenido()
  return metadatos('/', inicio.tituloSeo, inicio.descripcionSeo)
}

export default async function Inicio() {
  return <PaginaInicio c={await leerContenido()} />
}
