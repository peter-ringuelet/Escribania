'use client'

import { Heading2, List } from 'lucide-react'
import { useRef, useState } from 'react'

/*
 * Se escribe viendo el texto como queda en el sitio. Se guarda en el formato mínimo de componentes/Texto.tsx:
 * "## " subtítulo, "- " lista, [texto](enlace) y renglón en blanco entre párrafos.
 */

const escapar = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const ENLACES = /\[([^\]]+)\]\((https:\/\/[^\s)]+|\/(?!\/)[^\s)]*)\)/g
const renglon = (t: string) => escapar(t).replace(ENLACES, '<a href="$2">$1</a>')

export function aHtml(texto: string): string {
  const salida: string[] = []
  let parrafo: string[] = []
  let lista: string[] = []
  const cerrar = () => {
    if (parrafo.length) salida.push(`<p>${parrafo.map(renglon).join('<br>')}</p>`)
    if (lista.length) salida.push(`<ul>${lista.map((l) => `<li>${renglon(l)}</li>`).join('')}</ul>`)
    parrafo = []
    lista = []
  }
  for (const l of texto.split(/\r?\n/)) {
    if (l.startsWith('## ')) { cerrar(); salida.push(`<h2>${renglon(l.slice(3))}</h2>`) }
    else if (l.startsWith('- ')) { if (parrafo.length) cerrar(); lista.push(l.slice(2)) }
    else if (!l.trim()) cerrar()
    else { if (lista.length) cerrar(); parrafo.push(l) }
  }
  cerrar()
  return salida.join('') || '<p><br></p>'
}

const BLOQUES = 'p,div,ul,ol,li,h1,h2,h3,h4,h5,h6'

function enLinea(n: Node): string {
  if (n.nodeType === Node.TEXT_NODE) return (n.textContent ?? '').replace(/\s+/g, ' ')
  if (!(n instanceof HTMLElement)) return ''
  if (n.tagName === 'BR') return '\n'
  const dentro = [...n.childNodes].map(enLinea).join('')
  const href = n.tagName === 'A' && n.getAttribute('href')
  return href && dentro.trim() && /^(https:\/\/|\/(?!\/))[^\s)]*$/.test(href) ? `[${dentro.trim()}](${href})` : dentro
}
const limpio = (t: string) => t.split('\n').map((l) => l.trim()).filter(Boolean)

function aTexto(raiz: HTMLElement): string {
  const salida: string[] = []
  let suelto = ''
  const cerrar = () => { const l = limpio(suelto); if (l.length) salida.push(l.join('\n')); suelto = '' }
  for (const n of raiz.childNodes) {
    if (!(n instanceof HTMLElement) || !n.matches(BLOQUES)) { suelto += enLinea(n); continue }
    cerrar()
    if (n.matches('ul,ol')) {
      const items = [...n.querySelectorAll('li')].map((li) => limpio(enLinea(li)).join(' ')).filter(Boolean)
      if (items.length) salida.push(items.map((i) => `- ${i}`).join('\n'))
    } else if (/^H\d$/.test(n.tagName)) {
      const t = limpio(enLinea(n)).join(' ')
      if (t) salida.push(`## ${t}`)
    } else if (n.querySelector(BLOQUES)) {
      const t = aTexto(n)
      if (t) salida.push(t)
    } else {
      const l = limpio(enLinea(n))
      if (l.length) salida.push(l.join('\n'))
    }
  }
  cerrar()
  return salida.join('\n\n')
}

export function EditorTexto({ id, valor, onChange, mal }: { id: string; valor: string; onChange: (v: string) => void; mal: boolean }) {
  const caja = useRef<HTMLDivElement>(null)
  // Solo se dibuja al abrir: después manda lo que se escribe, para no mover el cursor.
  const [html] = useState(() => ({ __html: aHtml(valor) }))
  const [activo, setActivo] = useState({ subtitulo: false, lista: false })

  const mirar = () => {
    const n = window.getSelection()?.anchorNode
    const e = n instanceof HTMLElement ? n : n?.parentElement
    if (e && caja.current?.contains(e)) setActivo({ subtitulo: Boolean(e.closest('h2')), lista: Boolean(e.closest('ul,ol')) })
  }
  const avisar = () => { if (caja.current) onChange(aTexto(caja.current)); mirar() }
  const ordenar = (comando: string, dato?: string) => {
    caja.current?.focus()
    document.execCommand('defaultParagraphSeparator', false, 'p')
    document.execCommand(comando, false, dato)
    avisar()
  }
  const boton = (nombre: string, Dibujo: typeof List, prendido: boolean, hacer: () => void) => (
    <button type="button" aria-pressed={prendido} onMouseDown={(e) => e.preventDefault()} onClick={hacer}
      className={`flex min-h-9 items-center gap-2 rounded px-3 text-sm ${prendido ? 'bg-primary' : 'hover:bg-muted'}`}><Dibujo className="h-4 w-4" aria-hidden />{nombre}</button>
  )
  return (
    <div className={`mt-1 overflow-hidden rounded-md border bg-white focus-within:outline focus-within:outline-2 focus-within:outline-[hsl(var(--ring))] ${mal ? 'border-destructive' : 'border-input'}`}>
      <div role="toolbar" aria-label="Formato" className="flex gap-1 border-b p-1">
        {boton('Subtítulo', Heading2, activo.subtitulo, () => ordenar('formatBlock', activo.subtitulo ? 'p' : 'h2'))}
        {boton('Lista', List, activo.lista, () => ordenar('insertUnorderedList'))}
      </div>
      <div ref={caja} id={id} role="textbox" aria-multiline contentEditable suppressContentEditableWarning dangerouslySetInnerHTML={html}
        aria-labelledby={`${id}-nombre`} aria-invalid={mal || undefined}
        className="max-h-[60vh] min-h-32 space-y-3 overflow-y-auto p-4 leading-relaxed outline-none [&_a]:underline [&_h2]:pt-2 [&_h2]:text-xl [&_h2]:font-semibold [&_ul]:my-3 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5"
        onFocus={() => document.execCommand('defaultParagraphSeparator', false, 'p')}
        onInput={avisar} onKeyUp={mirar} onMouseUp={mirar}
        onClick={(e) => { if ((e.target as HTMLElement).closest('a')) e.preventDefault() }}
        onDrop={(e) => e.preventDefault()}
        onPaste={(e) => {
          // De Word o de otra página se pega el texto, los subtítulos y las listas; nada de letras ni colores ajenos.
          e.preventDefault()
          const rico = e.clipboardData.getData('text/html')
          const doc = rico && new DOMParser().parseFromString(rico, 'text/html')
          if (doc) doc.querySelectorAll('style,script,title').forEach((x) => x.remove())
          const texto = (doc && aTexto(doc.body)) || e.clipboardData.getData('text/plain')
          if (/\n|^(## |- )/.test(texto)) document.execCommand('insertHTML', false, aHtml(texto))
          else document.execCommand('insertText', false, texto)
        }} />
    </div>
  )
}
