'use client'

import { ArrowDown, ArrowUp, ChevronDown, Eye, FileText, Plus, Trash2, Upload, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, useTransition, type ReactNode } from 'react'
import { accionGuardar, accionSubir, type Resultado } from '@/app/panel/acciones'
import { CAMPOS, hacerSlug, LISTAS, PANTALLAS, type Campo } from '@/contenido/campos'
import { ICONOS, type Icono as NombreIcono, type Seccion } from '@/contenido/esquema'
import { Desplegable } from '@/componentes/Desplegable'
import { Icono } from '@/componentes/Icono'
import { EditorTexto } from './EditorTexto'
import { VistaPrevia } from './VistaPrevia'

type Obj = Record<string, unknown>
/** `errores`: qué corregir, por ruta ("3.titulo"). `fijos`: direcciones web ya publicadas, que no se cambian solas. */
const Ctx = createContext<{ errores: Map<string, string>; corregido: (ruta: string) => void; fijos: Set<unknown> }>({ errores: new Map(), corregido: () => {}, fijos: new Set() })

const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const esLista = (s: Seccion): s is keyof typeof LISTAS => s in LISTAS
const crear = (nuevo: Obj): Obj => ({ ...structuredClone(nuevo), ...('fecha' in nuevo && { fecha: new Date().toLocaleDateString('en-CA') }) })

const sinRenglonesVacios = (valor: unknown) => JSON.parse(JSON.stringify(valor), (_, x) =>
  Array.isArray(x) && x.some((y) => typeof y === 'string') ? x.map((y) => String(y).trim()).filter(Boolean) : x)
const sinCompletar = (x: Obj, vacio: Obj) => igual({ ...sinRenglonesVacios(x), fecha: '' }, { ...vacio, fecha: '' })

/** Saca renglones vacíos y lo que se agregó sin completar, y evita direcciones web repetidas. */
function preparar(seccion: Seccion, valor: unknown, fijos: Set<unknown>): unknown {
  const v = sinRenglonesVacios(valor)
  if (!esLista(seccion)) return v
  const vacio = LISTAS[seccion].nuevo as Obj
  const lista = (v as Obj[]).filter((x) => !sinCompletar(x, vacio))
  if ('slug' in vacio) {
    const usados = new Set(lista.map((x) => x.slug).filter((s) => fijos.has(s)))
    const vistos = new Set<unknown>()
    for (const x of seccion === 'noticias' ? [...lista].reverse() : lista) {
      const primero = x.slug || hacerSlug(String(x.titulo))
      let s = primero
      for (let n = 2; s && (vistos.has(s) || (usados.has(s) && !fijos.has(x.slug))); n++) s = `${primero}-${n}`
      x.slug = s
      vistos.add(s)
    }
  }
  return lista
}

/** Qué mostrar en la vista previa: con un servicio o una noticia abiertos, su propia página. */
function paraVista(seccion: Seccion, valor: unknown, listo: unknown, abierta: number | null) {
  const { ruta } = PANTALLAS[seccion]
  if (!esLista(seccion) || !('slug' in LISTAS[seccion].nuevo)) return { valor: listo, ruta }
  const vacio = LISTAS[seccion].nuevo as Obj
  const crudos = valor as Obj[]
  const lista = (listo as Obj[]).map((x) => (x.slug ? x : { ...x, slug: 'sin-titulo' }))
  const item = abierta === null || !crudos[abierta] || sinCompletar(crudos[abierta], vacio) ? null : lista[crudos.slice(0, abierta).filter((x) => !sinCompletar(x, vacio)).length]
  return { valor: lista, ruta: item ? `${ruta}/${item.slug}` : ruta }
}

export function Editor({ seccion, inicial, nueva, children }: { seccion: Seccion; inicial: unknown; nueva?: boolean; children?: ReactNode }) {
  const router = useRouter()
  const [guardado, setGuardado] = useState(inicial)
  const [valor, setValor] = useState(() => (nueva && esLista(seccion) ? [crear(LISTAS[seccion].nuevo), ...(inicial as Obj[])] : inicial))
  const [aviso, setAviso] = useState<Resultado | null>(null)
  const [anterior, setAnterior] = useState<{ valor: unknown } | null>(null)
  const [errores, setErrores] = useState(new Map<string, string>())
  const [revisar, setRevisar] = useState(0)
  // Cambia cuando el contenido se reemplaza desde afuera, para volver a dibujar los textos.
  const [tanda, setTanda] = useState(0)
  const [salir, setSalir] = useState<string | null>(null)
  const [guardando, empezar] = useTransition()
  const ventana = useRef<HTMLDialogElement>(null)
  const [abierta, setAbierta] = useState<number | null>(null)
  const [vistaGrande, setVistaGrande] = useState(false)

  const fijos = useMemo(() => new Set(Array.isArray(guardado) ? guardado.map((x: Obj) => x.slug) : []), [guardado])
  const listo = useMemo(() => preparar(seccion, valor, fijos), [seccion, valor, fijos])
  const cambiado = !igual(listo, guardado)
  const vista = useMemo(() => paraVista(seccion, valor, listo, abierta), [seccion, valor, listo, abierta])
  const borrador = `panel:${seccion}`

  // Lo que quedó sin guardar se recupera, salvo que el sitio haya cambiado mientras tanto.
  useEffect(() => {
    try {
      const b = JSON.parse(sessionStorage.getItem(borrador) ?? 'null')
      if (!b || !igual(b.base, inicial)) return
      setValor(b.valor)
      setTanda((t) => t + 1)
      setAviso({ ok: true, mensaje: 'Recuperamos lo que no habías guardado.' })
    } catch { /* sin borrador */ }
    // Solo al abrir: después, lo que hay en pantalla es lo último.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    try {
      if (cambiado) sessionStorage.setItem(borrador, JSON.stringify({ base: guardado, valor }))
      else sessionStorage.removeItem(borrador)
    } catch { /* sin lugar: solo se pierde la recuperación */ }
  }, [borrador, cambiado, guardado, valor])

  // Con cambios sin guardar, antes de ir a otra pantalla se pregunta.
  useEffect(() => {
    if (!cambiado) return
    const cerrar = (e: BeforeUnloadEvent) => e.preventDefault()
    const irse = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href]')
      if (!a || a.target || a.isContentEditable || e.ctrlKey || e.metaKey || e.shiftKey || a.origin !== location.origin) return
      e.preventDefault()
      e.stopPropagation()
      setSalir(a.pathname + a.search)
      ventana.current?.showModal()
    }
    window.addEventListener('beforeunload', cerrar)
    window.addEventListener('click', irse, true)
    return () => { window.removeEventListener('beforeunload', cerrar); window.removeEventListener('click', irse, true) }
  }, [cambiado])

  const cambiar = (v: unknown) => { setValor(v); setAviso(null); setAnterior(null) }
  const poner = (v: unknown) => { setValor(v); setErrores(new Map()); setTanda((t) => t + 1) }

  const guardar = (nuevo: unknown, opciones: { deshacer?: boolean; despues?: string } = {}) =>
    empezar(async () => {
      const r: Resultado = await accionGuardar(seccion, nuevo, guardado).catch(() => ({ ok: false, mensaje: 'Se cortó la conexión. Probá de nuevo.' }))
      ventana.current?.close()
      if (!r.ok) {
        const mapa = new Map([...(r.donde ?? [])].reverse())
        // Sin título no hay dirección web: alcanza con marcar el título.
        for (const k of mapa.keys()) if (k.endsWith('.slug') && mapa.has(k.replace(/slug$/, 'titulo'))) mapa.delete(k)
        setErrores(mapa)
        // Los números de `donde` son los de la lista ya preparada: se muestra esa.
        if (mapa.size) { setValor(nuevo); setTanda((t) => t + 1); setRevisar((n) => n + 1) }
        setAviso(mapa.size ? { ok: false, mensaje: mapa.size === 1 ? 'Falta revisar un dato: está marcado en rojo.' : `Falta revisar ${mapa.size} datos: están marcados en rojo.` } : r)
        return
      }
      setAnterior(opciones.deshacer ? null : { valor: guardado })
      if (nueva) window.history.replaceState(null, '', location.pathname)
      setGuardado(r.valor)
      if (opciones.deshacer) poner(r.valor)
      else { setValor(r.valor); setErrores(new Map()) }
      setAviso(opciones.deshacer ? { ok: true, mensaje: 'Listo, quedó como estaba antes.' } : r)
      if (opciones.despues) { sessionStorage.removeItem(borrador); router.push(opciones.despues) }
    })

  const corregido = (ruta: string) => setErrores((e) => {
    const quedan = [...e].filter(([k]) => ruta && k !== ruta && !k.startsWith(`${ruta}.`))
    return quedan.length === e.size ? e : new Map(quedan)
  })
  // Lleva a lo primero que hay que corregir.
  useEffect(() => {
    if (!revisar) return
    const t = setTimeout(() => {
      const malo = document.querySelector<HTMLElement>('[aria-invalid]')
      malo?.scrollIntoView({ block: 'center' })
      malo?.focus({ preventScroll: true })
    }, 50)
    return () => clearTimeout(t)
  }, [revisar])

  const lista = esLista(seccion) ? LISTAS[seccion] : null
  const recienGuardado = aviso?.ok && !cambiado
  return (
    <Ctx value={{ errores, corregido, fijos }}>
      <div className="min-[1180px]:grid min-[1180px]:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] min-[1180px]:items-start min-[1180px]:gap-6">
      <div className="min-w-0">
      {children}
      <div key={tanda}>
        {lista
          ? <Lista ruta="" campos={CAMPOS[seccion]} uno={lista.uno} titulo={lista.titulo} nuevo={lista.nuevo} valor={valor as Obj[]} onChange={cambiar} porFecha={seccion === 'noticias'} abrir={nueva && valor !== inicial ? 0 : null} alAbrir={setAbierta} />
          : <Campos ruta="" enTarjetas campos={CAMPOS[seccion]} valor={valor as Obj} onChange={cambiar} />}
      </div>
      </div>
      <VistaPrevia seccion={seccion} valor={vista.valor} ruta={vista.ruta} grande={vistaGrande} onGrande={setVistaGrande} />
      </div>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t bg-white pb-[env(safe-area-inset-bottom)] md:left-60">
        <div className="mx-auto flex min-h-[4.25rem] max-w-3xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 min-[1180px]:max-w-[122rem]">
          <p role="status" className={`text-sm ${aviso && !aviso.ok ? 'font-medium text-destructive' : ''}`}>
            {aviso?.mensaje ?? (cambiado ? 'Tenés cambios sin guardar.' : <span className="hidden text-muted-foreground sm:inline">Los cambios se ven en la web al guardar.</span>)}
          </p>
          <div className="ml-auto flex items-center gap-2">
            {recienGuardado && anterior && <button type="button" className="boton-borde px-4" disabled={guardando} onClick={() => guardar(anterior.valor, { deshacer: true })}>Deshacer</button>}
            <button type="button" className="boton-borde px-4 min-[1180px]:hidden" onClick={() => setVistaGrande(true)}><Eye className="h-4 w-4" aria-hidden />Ver<span className="hidden sm:inline"> cómo queda</span></button>
            {cambiado && <button type="button" className="boton-borde px-4" disabled={guardando} onClick={() => { poner(guardado); setAviso(null) }}>Descartar</button>}
            <button type="button" className="boton px-5 sm:px-8" disabled={!cambiado || guardando} onClick={() => guardar(listo)}>{guardando ? 'Guardando…' : 'Guardar'}</button>
          </div>
        </div>
      </div>

      <dialog ref={ventana} aria-labelledby="salir" className="w-[min(26rem,calc(100vw-2rem))] rounded-lg border p-6 shadow-lg backdrop:bg-black/40">
        <h2 id="salir" className="text-lg font-semibold">Tenés cambios sin guardar</h2>
        <div className="mt-5 grid gap-2">
          <button type="button" className="boton" disabled={guardando} onClick={() => guardar(listo, { despues: salir ?? '/panel' })}>{guardando ? 'Guardando…' : 'Guardar y seguir'}</button>
          <button type="button" className="boton-borde" disabled={guardando} onClick={() => { sessionStorage.removeItem(borrador); setValor(guardado); ventana.current?.close(); router.push(salir ?? '/panel') }}>Salir sin guardar</button>
          <button type="button" className="min-h-11 text-sm underline underline-offset-4" onClick={() => ventana.current?.close()}>Volver a lo que estaba</button>
        </div>
      </dialog>
    </Ctx>
  )
}

const TARJETA = 'rounded-lg border bg-white p-4 sm:p-6'
const GRILLA = 'grid gap-5 sm:grid-cols-2'

function Campos({ ruta, campos, valor, onChange, enTarjetas }: { ruta: string; campos: Campo[]; valor: Obj; onChange: (v: Obj) => void; enTarjetas?: boolean }) {
  const { errores, fijos } = useContext(Ctx)
  const uno = (c: Campo) => (
    <div key={c.clave} className={`min-w-0 ${c.medio ? '' : 'sm:col-span-2'}`}>
      <UnCampo ruta={ruta + c.clave} campo={c} valor={valor[c.clave]} onChange={(v) => {
        const nuevo = { ...valor, [c.clave]: v }
        // La dirección web acompaña al título hasta que se publica; después queda fija para no romper enlaces.
        if (c.clave === 'titulo' && 'slug' in valor && !fijos.has(valor.slug) && valor.slug === hacerSlug(String(valor.titulo))) nuevo.slug = hacerSlug(String(v))
        onChange(nuevo)
      }} />
    </div>
  )
  // Bloques de campos seguidos con el mismo subtítulo; los plegados van al final.
  const bloques: { titulo?: string; campos: Campo[] }[] = []
  for (const c of campos.filter((x) => !x.plegado)) {
    const ultimo = bloques.at(-1)
    if (ultimo && ultimo.titulo === c.grupo && c.tipo !== 'lista' && ultimo.campos[0].tipo !== 'lista') ultimo.campos.push(c)
    else bloques.push({ titulo: c.grupo, campos: [c] })
  }
  const plegados = campos.filter((x) => x.plegado)
  return (
    <div className={enTarjetas ? 'space-y-4' : 'space-y-6'}>
      {bloques.map((b) => (
        <section key={b.campos[0].clave} className={enTarjetas ? TARJETA : ''}>
          {b.titulo && <h2 className="mb-4 text-lg font-semibold">{b.titulo}</h2>}
          <div className={GRILLA}>{b.campos.map(uno)}</div>
        </section>
      ))}
      {plegados.length > 0 && (
        <details open={plegados.some((c) => errores.has(ruta + c.clave)) || undefined} className={`group ${enTarjetas ? TARJETA : 'rounded-md border p-4'}`}>
          <summary className="flex cursor-pointer list-none items-center justify-between font-medium [&::-webkit-details-marker]:hidden">{plegados[0].plegado}<ChevronDown className="h-5 w-5 transition-transform group-open:rotate-180" aria-hidden /></summary>
          <div className={`mt-5 ${GRILLA}`}>{plegados.map(uno)}</div>
        </details>
      )}
    </div>
  )
}

/** Cada media hora, más la que ya estaba cargada. */
const horas = (actual: string) =>
  [...new Set([...Array.from({ length: 33 }, (_, i) => `${String(6 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`), ...(actual ? [actual] : [])])].sort().map((h) => [h, h] as const)

function UnCampo({ ruta, campo: c, valor, onChange }: { ruta: string; campo: Campo; valor: unknown; onChange: (v: unknown) => void }) {
  const id = useId()
  const { errores, corregido } = useContext(Ctx)
  const error = errores.get(ruta) ?? (c.tipo === 'renglones' ? [...errores].find(([k]) => k.startsWith(`${ruta}.`))?.[1] : undefined)
  const poner = (v: unknown) => { if (c.tipo !== 'lista') corregido(ruta); onChange(v) }
  const comun = { id, className: `campo mt-1 ${error ? 'border-destructive' : ''}`, 'aria-invalid': error ? true : undefined, 'aria-describedby': c.ayuda || error ? `${id}-pie` : undefined }
  const pie = (error || c.ayuda) && <p id={`${id}-pie`} className={`mt-1 text-sm ${error ? 'font-medium text-destructive' : 'text-muted-foreground'}`}>{error ?? c.ayuda}</p>

  if (c.tipo === 'si-no')
    return (
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium">
        <input type="checkbox" role="switch" className="peer sr-only" checked={Boolean(valor)} onChange={(e) => poner(e.target.checked)} />
        <span aria-hidden className="relative h-6 w-11 shrink-0 rounded-full bg-neutral-300 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-green-700 peer-checked:after:translate-x-5 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2" />
        {c.nombre}
      </label>
    )
  if (c.tipo === 'lista')
    return (
      <section aria-labelledby={id}>
        <h2 id={id} className="text-lg font-semibold">{c.nombre}</h2>
        <div className="mb-4">{pie}</div>
        <Lista ruta={`${ruta}.`} campos={c.campos} uno={c.uno} titulo={c.titulo} nuevo={c.nuevo} valor={valor as Obj[]} onChange={poner} />
      </section>
    )
  if (c.tipo === 'icono')
    return (
      <fieldset>
        <legend className="mb-1 text-sm font-medium">{c.nombre}</legend>
        <div className="flex flex-wrap gap-2">
          {ICONOS.map((i: NombreIcono) => (
            <button key={i} type="button" aria-label={i.replace('-', ' con ')} aria-pressed={valor === i} onClick={() => poner(i)} className={`grid h-11 w-11 place-items-center rounded-md border ${valor === i ? 'border-black bg-primary' : 'hover:bg-muted'}`}><Icono nombre={i} className="h-5 w-5" /></button>
          ))}
        </div>
      </fieldset>
    )
  if (c.tipo === 'imagen' || c.tipo === 'pdf')
    return <div><p className="mb-1 text-sm font-medium">{c.nombre}</p><Archivo esPdf={c.tipo === 'pdf'} mal={Boolean(error)} valor={String(valor)} onChange={poner} />{pie}</div>
  if (c.tipo === 'renglones')
    return <div><p className="text-sm font-medium">{c.nombre}</p>{pie}<Renglones uno={c.uno} nombre={c.nombre} mal={Boolean(error)} valor={valor as string[]} onChange={poner} /></div>
  if (c.tipo === 'texto')
    return <div><p id={`${id}-nombre`} className="text-sm font-medium">{c.nombre}</p><EditorTexto id={id} valor={String(valor)} onChange={poner} mal={Boolean(error)} />{pie}</div>
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">{c.nombre}</label>
      {c.tipo === 'hora' ? <div className="mt-1"><Desplegable id={id} nombre={c.nombre} mal={Boolean(error)} className={`campo ${error ? 'border-destructive' : ''}`} valor={String(valor)} onChange={poner} opciones={horas(String(valor))} /></div>
        : c.tipo === 'parrafo'
        ? <textarea {...comun} rows={3} value={String(valor)} onChange={(e) => poner(e.target.value)} style={{ fieldSizing: 'content' } as React.CSSProperties} />
        : c.tipo === 'numero'
          ? <input {...comun} type="number" step="any" value={valor == null || Number.isNaN(valor) ? '' : String(valor)} onChange={(e) => poner(e.target.valueAsNumber)} />
          : <input {...comun} type={c.tipo === 'fecha' ? 'date' : 'text'} value={String(valor)} onChange={(e) => poner(e.target.value)} />}
      {pie}
    </div>
  )
}

function Renglones({ uno, nombre, valor, onChange, mal }: { uno: string; nombre: string; valor: string[]; onChange: (v: string[]) => void; mal: boolean }) {
  const caja = useRef<HTMLDivElement>(null)
  const agregar = () => {
    onChange([...valor, ''])
    setTimeout(() => caja.current?.querySelector<HTMLInputElement>('li:last-of-type input')?.focus())
  }
  return (
    <div ref={caja} className="mt-1">
      <ul className="space-y-2">
        {valor.map((v, i) => (
          <li key={i} className="flex gap-1">
            <input className={`campo ${mal ? 'border-destructive' : ''}`} aria-invalid={mal || undefined} aria-label={`${nombre}, ${i + 1}`} value={v} onChange={(e) => onChange(valor.map((x, j) => (j === i ? e.target.value : x)))}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); agregar() } }} />
            <button type="button" aria-label={`Quitar ${v || uno}`} onClick={() => onChange(valor.filter((_, j) => j !== i))} className="grid w-11 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-black"><X className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={agregar} className="mt-1 flex min-h-11 items-center gap-2 rounded-md px-2 text-sm font-medium hover:bg-muted"><Plus className="h-4 w-4" aria-hidden />Agregar {uno}</button>
    </div>
  )
}

/** Las fotos del celular pesan de más: se achican antes de subirlas. */
async function achicar(f: File): Promise<Blob> {
  if (!/^image\/(jpeg|png|webp)$/.test(f.type)) return f
  const foto = await createImageBitmap(f)
  const escala = Math.min(1, 2000 / Math.max(foto.width, foto.height))
  if (escala === 1 && f.size < 1.5 * 1024 * 1024) return f
  const lienzo = document.createElement('canvas')
  lienzo.width = Math.round(foto.width * escala)
  lienzo.height = Math.round(foto.height * escala)
  lienzo.getContext('2d')!.drawImage(foto, 0, 0, lienzo.width, lienzo.height)
  const chica = await new Promise<Blob | null>((r) => lienzo.toBlob(r, f.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp', 0.86))
  return chica && chica.size < f.size ? chica : f
}

function Archivo({ esPdf, valor, onChange, mal }: { esPdf: boolean; valor: string; onChange: (v: string) => void; mal: boolean }) {
  const [error, setError] = useState('')
  const [subiendo, empezar] = useTransition()
  const subir = (f: File | undefined) =>
    f && empezar(async () => {
      setError('')
      const listo = esPdf ? f : await achicar(f).catch(() => f)
      if (listo.size > 4 * 1024 * 1024) return setError('El archivo pesa más de 4 MB. Probá con uno más liviano.')
      const datos = new FormData()
      datos.set('archivo', listo, f.name)
      const r: Resultado = await accionSubir(datos).catch(() => ({ ok: false, mensaje: 'No se pudo subir. Probá de nuevo.' }))
      if (r.ok) onChange(String(r.valor))
      else setError(r.mensaje)
    })
  return (
    <div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {valor && !esPdf && <img src={valor} alt="" className="mb-2 h-36 max-w-full rounded-md border bg-muted object-contain" />}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {valor && esPdf && <a href={valor} target="_blank" className="flex items-center gap-2 text-sm underline underline-offset-4"><FileText className="h-5 w-5" aria-hidden />Ver el PDF</a>}
        <label className={`boton-borde cursor-pointer px-4 focus-within:outline focus-within:outline-2 ${mal ? 'border-destructive' : ''}`}>
          <Upload className="h-4 w-4" aria-hidden />{subiendo ? 'Subiendo…' : `${valor ? 'Cambiar' : 'Subir'} ${esPdf ? 'PDF' : 'foto'}`}
          <input type="file" className="sr-only" disabled={subiendo} aria-invalid={mal || undefined} accept={esPdf ? 'application/pdf' : 'image/jpeg,image/png,image/webp'} onChange={(e) => { subir(e.target.files?.[0]); e.target.value = '' }} />
        </label>
        {valor && <button type="button" className="min-h-11 text-sm underline underline-offset-4" onClick={() => onChange('')}>Quitar</button>}
      </div>
      {error && <p role="alert" className="mt-1 text-sm text-destructive">{error}</p>}
    </div>
  )
}

const fechaLarga = (f: string) => (/^\d{4}-\d\d-\d\d$/.test(f) ? new Date(`${f}T12:00`).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' }) : '')

function Lista({ ruta, campos, uno, titulo, nuevo, valor, onChange, porFecha, abrir = null, alAbrir }: {
  ruta: string; campos: Campo[]; uno: string; titulo: string; nuevo: Obj; valor: Obj[]; onChange: (v: Obj[]) => void; porFecha?: boolean; abrir?: number | null; alAbrir?: (i: number | null) => void
}) {
  const { errores, corregido } = useContext(Ctx)
  const conError = (i: number) => [...errores.keys()].some((k) => k.startsWith(`${ruta}${i}.`))
  const [abierto, setAbierto] = useState<number | null>(() => { const i = valor.findIndex((_, n) => conError(n)); return i >= 0 ? i : abrir })
  const [quitar, setQuitar] = useState(false)
  useEffect(() => { alAbrir?.(abierto) }, [abierto, alAbrir])
  // Al mover o quitar cambia, para que cada texto se dibuje con lo suyo.
  const [orden, setOrden] = useState(0)
  const caja = useRef<HTMLDivElement>(null)
  const reordenar = (v: Obj[], queda: number | null) => { corregido(ruta.slice(0, -1)); onChange(v); setAbierto(queda); setQuitar(false); setOrden(orden + 1) }
  const mover = (i: number, a: number) => {
    const copia = [...valor]
    copia.splice(a, 0, ...copia.splice(i, 1))
    reordenar(copia, a)
  }
  const enfocar = () => setTimeout(() => caja.current?.querySelector<HTMLElement>('[data-abierto] input, [data-abierto] textarea')?.focus())
  const agregar = () => {
    reordenar(porFecha ? [crear(nuevo), ...valor] : [...valor, crear(nuevo)], porFecha ? 0 : valor.length)
    enfocar()
  }
  useEffect(() => { if (abrir !== null && !errores.size) enfocar() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const boton = <button type="button" className={porFecha ? 'boton' : 'boton-borde'} onClick={agregar}><Plus className="h-4 w-4" aria-hidden />Agregar {uno}</button>
  const chico = 'flex min-h-11 items-center gap-2 rounded-md px-3 text-sm hover:bg-muted disabled:opacity-30'
  return (
    <div ref={caja} className="space-y-3">
      {porFecha && boton}
      <ul className="divide-y rounded-lg border bg-white">
        {valor.map((item, i) => {
          const foto = item.imagen ?? item.foto ?? item.logo
          const abiertoEste = abierto === i
          const detalle = [item.fecha && fechaLarga(String(item.fecha)), item.publicada === false && 'No se muestra en la web', 'anio' in item && item.titulo, 'rol' in item && item.rol].filter(Boolean).join(' · ')
          return (
            <li key={i} {...(abiertoEste && { 'data-abierto': '' })}>
              <button type="button" aria-expanded={abiertoEste} onClick={() => { setAbierto(abiertoEste ? null : i); setQuitar(false) }} className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left hover:bg-muted/60">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {typeof foto === 'string' && (foto ? <img src={foto} alt="" loading="lazy" className={`h-10 w-14 shrink-0 rounded ${'logo' in item ? 'object-contain' : 'object-cover'}`} /> : <span className="h-10 w-14 shrink-0 rounded bg-muted" />)}
                {'icono' in item && <Icono nombre={item.icono as NombreIcono} className="h-5 w-5 shrink-0 text-primary" />}
                <span className="min-w-0 flex-1">
                  <span className={`block font-medium ${abiertoEste ? '' : 'line-clamp-2'} ${conError(i) ? 'text-destructive' : ''}`}>{String(item[titulo] || `Sin completar`)}</span>
                  {detalle && <span className="block truncate text-sm text-muted-foreground">{detalle}</span>}
                </span>
                <ChevronDown className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform ${abiertoEste ? 'rotate-180' : ''}`} aria-hidden />
              </button>
              {abiertoEste && (
                <div key={orden} className="border-t bg-white p-4 sm:p-6">
                  <Campos ruta={`${ruta}${i}.`} campos={campos} valor={item} onChange={(v) => onChange(valor.map((x, j) => (j === i ? v : x)))} />
                  <div className="-mx-1 mt-6 flex flex-wrap items-center gap-1 border-t pt-3">
                    {!porFecha && valor.length > 1 && <>
                      <button type="button" disabled={i === 0} onClick={() => mover(i, i - 1)} className={chico}><ArrowUp className="h-4 w-4" aria-hidden />Subir</button>
                      <button type="button" disabled={i === valor.length - 1} onClick={() => mover(i, i + 1)} className={chico}><ArrowDown className="h-4 w-4" aria-hidden />Bajar</button>
                    </>}
                    {quitar
                      ? <button type="button" autoFocus className="ml-auto min-h-11 rounded-md bg-destructive px-4 text-sm text-white" onBlur={() => setQuitar(false)} onClick={() => reordenar(valor.filter((_, j) => j !== i), null)}>Sí, quitar</button>
                      : <button type="button" onClick={() => setQuitar(true)} className={`${chico} ml-auto text-destructive`}><Trash2 className="h-4 w-4" aria-hidden />Quitar</button>}
                  </div>
                </div>
              )}
            </li>
          )
        })}
        {!valor.length && <li className="p-4 text-sm text-muted-foreground">Todavía no hay nada cargado.</li>}
      </ul>
      {!porFecha && boton}
    </div>
  )
}
