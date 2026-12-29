import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'

const enlaces = /\[([^\]]+)\]\((https:\/\/[^\s)]+|\/(?!\/)[^\s)]*)\)/g

function conEnlaces(t: string): ReactNode[] {
  const salida: ReactNode[] = []
  let desde = 0
  for (const m of t.matchAll(enlaces)) {
    salida.push(t.slice(desde, m.index))
    salida.push(<Link key={m.index} href={m[2]} className="underline underline-offset-4">{m[1]}</Link>)
    desde = m.index + m[0].length
  }
  return [...salida, t.slice(desde)]
}

/** Formato mínimo: renglón en blanco = párrafo, "## " = subtítulo, "- " = lista, [texto](enlace). */
export function Texto({ children }: { children: string }) {
  const bloques: ReactNode[] = []
  let parrafo: string[] = []
  let lista: string[] = []
  const cerrar = () => {
    if (parrafo.length) bloques.push(<p>{parrafo.map((l, i) => <Fragment key={i}>{i > 0 && <br />}{conEnlaces(l)}</Fragment>)}</p>)
    if (lista.length) bloques.push(<ul className="list-disc space-y-2 pl-5">{lista.map((l, i) => <li key={i}>{conEnlaces(l)}</li>)}</ul>)
    parrafo = []
    lista = []
  }
  for (const linea of children.split(/\r?\n/)) {
    if (linea.startsWith('## ')) { cerrar(); bloques.push(<h2 className="pt-4 text-xl font-semibold">{linea.slice(3)}</h2>) }
    else if (linea.startsWith('- ')) { if (parrafo.length) cerrar(); lista.push(linea.slice(2)) }
    else if (!linea.trim()) cerrar()
    else { if (lista.length) cerrar(); parrafo.push(linea) }
  }
  cerrar()
  return <div className="space-y-4 leading-relaxed">{bloques.map((b, i) => <Fragment key={i}>{b}</Fragment>)}</div>
}
