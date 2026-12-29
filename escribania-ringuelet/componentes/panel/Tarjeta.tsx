import Image from 'next/image'

/** Marco de las pantallas sueltas: ingreso, alta y permiso para Claude. */
export function TarjetaPanel({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted p-4">
      <div className="w-full max-w-md overflow-hidden rounded-lg border bg-white shadow-sm">
        <div className="flex justify-center bg-[#1d1d1f] py-4"><Image src="/logoR.png" alt="Escribanía Ringuelet Scatolini" width={170} height={70} priority /></div>
        <div className="space-y-5 p-6 sm:p-8"><h1 className="text-xl font-semibold">{titulo}</h1>{children}</div>
      </div>
    </main>
  )
}
