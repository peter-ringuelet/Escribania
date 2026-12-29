import Link from 'next/link'
import { DIBUJOS } from '@/componentes/panel/dibujos'
import { MasOpciones } from '@/componentes/panel/Navegacion'
import type { Seccion } from '@/contenido/esquema'
import { historial } from '@/lib/contenido'
import { exigirUsuario } from '@/lib/sesion'

const TAREAS: [Seccion, string, string][] = [
  ['noticias', 'Publicar una noticia', 'Con foto y PDF, si querés'],
  ['datos', 'Cambiar teléfonos, horario o dirección', 'Se actualizan en toda la web'],
  ['servicios', 'Editar los servicios', 'Textos y documentos de cada trámite'],
  ['nosotros', 'Editar quiénes somos', 'Historia, equipo, fotos y bancos'],
  ['preguntas', 'Editar las preguntas frecuentes', 'Agregar, cambiar o quitar'],
  ['inicio', 'Cambiar la portada', 'Título, foto y datos principales'],
]

export default async function Panel() {
  const u = await exigirUsuario()
  const [ultimo] = await historial(1)
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">¿Qué querés hacer?</h1>
      <ul className="grid gap-3 sm:grid-cols-2">
        {TAREAS.map(([seccion, titulo, detalle]) => {
          const Dibujo = DIBUJOS[seccion]
          return (
            <li key={seccion}>
              <Link href={`/panel/${seccion}${seccion === 'noticias' ? '?nueva=1' : ''}`} className="flex h-full items-center gap-4 rounded-lg border bg-white p-4 transition-colors hover:border-black sm:p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary"><Dibujo className="h-5 w-5" aria-hidden /></span>
                <span><span className="block font-semibold leading-snug">{titulo}</span><span className="mt-0.5 block text-sm text-muted-foreground">{detalle}</span></span>
              </Link>
            </li>
          )
        })}
      </ul>
      <MasOpciones admin={u.rol === 'admin'} />
      <p className="mt-6 text-sm text-muted-foreground">
        {ultimo && <>Último cambio: {ultimo.resumen}, por {ultimo.autor}. </>}
        Si algo sale mal, desde <Link href="/panel/historial" className="text-black underline underline-offset-4">Historial</Link> se vuelve atrás.
      </p>
    </>
  )
}
