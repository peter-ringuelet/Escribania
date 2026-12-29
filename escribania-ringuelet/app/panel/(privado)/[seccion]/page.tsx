import { notFound } from 'next/navigation'
import { Editor } from '@/componentes/panel/Editor'
import { PANTALLAS } from '@/contenido/campos'
import { esSeccion, SECCIONES } from '@/contenido/esquema'
import { leerVersion } from '@/lib/contenido'
import { exigirUsuario } from '@/lib/sesion'

export default async function EditarSeccion({ params, searchParams }: { params: Promise<{ seccion: string }>; searchParams: Promise<{ nueva?: string }> }) {
  const { seccion } = await params
  const nueva = (await searchParams).nueva === '1'
  await exigirUsuario(`/panel/${seccion}`)
  if (!esSeccion(seccion)) notFound()
  const { contenido } = await leerVersion()
  return (
    <>
      <h1 className="text-2xl font-bold">{SECCIONES[seccion]}</h1>
      <p className="mb-6 mt-1 text-muted-foreground">{PANTALLAS[seccion].ayuda}</p>
      <Editor key={seccion} seccion={seccion} inicial={contenido[seccion]} nueva={nueva} />
    </>
  )
}
