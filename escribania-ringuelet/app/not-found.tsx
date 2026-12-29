import Link from 'next/link'

export const metadata = { title: 'Página no encontrada', robots: { index: false } }

export default function NoEncontrada() {
  return (
    <main className="ancho flex min-h-screen flex-col items-center justify-center gap-6 text-center">
      <h1 className="text-3xl font-bold">No encontramos esa página</h1>
      <p>Puede que haya cambiado de dirección.</p>
      <div className="flex flex-wrap justify-center gap-4"><Link href="/" className="boton">Ir al inicio</Link><Link href="/servicios" className="boton-borde">Ver servicios</Link></div>
    </main>
  )
}
