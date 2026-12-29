import { Clock, HelpCircle, Home, Newspaper, Scale, Users } from 'lucide-react'
import Link from 'next/link'
import { historial } from '@/lib/contenido'
import { exigirUsuario } from '@/lib/sesion'

const TAREAS = [
  ['/panel/noticias?nueva=1', Newspaper, 'Publicar una noticia', 'Con foto y PDF, si querés'],
  ['/panel/datos', Clock, 'Cambiar teléfonos, horario o dirección', 'Se actualizan en toda la web'],
  ['/panel/servicios', Scale, 'Editar los servicios', 'Textos y documentos de cada trámite'],
  ['/panel/nosotros', Users, 'Editar quiénes somos', 'Historia, equipo, fotos y bancos'],
  ['/panel/preguntas', HelpCircle, 'Editar las preguntas frecuentes', 'Agregar, cambiar o quitar'],
  ['/panel/inicio', Home, 'Cambiar la portada', 'Título, foto y datos principales'],
] as const

export default async function Panel() {
  await exigirUsuario()
  const [ultimo] = await historial(1)
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">¿Qué querés hacer?</h1>
      <ul className="grid gap-3 sm:grid-cols-2">
        {TAREAS.map(([href, Dibujo, titulo, detalle]) => (
          <li key={href}>
            <Link href={href} className="flex h-full items-center gap-4 rounded-lg border bg-white p-4 transition-colors hover:border-black sm:p-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary"><Dibujo className="h-5 w-5" aria-hidden /></span>
              <span><span className="block font-semibold leading-snug">{titulo}</span><span className="mt-0.5 block text-sm text-muted-foreground">{detalle}</span></span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-muted-foreground">
        {ultimo && <>Último cambio: {ultimo.resumen}, por {ultimo.autor}. </>}
        Si algo sale mal, desde <Link href="/panel/historial" className="text-black underline underline-offset-4">Historial</Link> se vuelve atrás.
      </p>
    </>
  )
}
