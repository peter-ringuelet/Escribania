import { ImageResponse } from 'next/og'
import { leerContenido } from '@/lib/contenido'

export const alt = 'Escribanía Ringuelet Scatolini'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const revalidate = 3600

export default async function Imagen() {
  const { datos: d } = await leerContenido()
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 90, background: '#1d1d1f', color: '#fff' }}>
        <div style={{ width: 110, height: 6, background: '#e8c17d', marginBottom: 40 }} />
        <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.1 }}>{d.nombre}</div>
        <div style={{ fontSize: 36, marginTop: 30, color: '#e8c17d' }}>{`${d.localidad}, ${d.partido} · Desde ${d.fundada}`}</div>
        <div style={{ fontSize: 30, marginTop: 14, color: '#d0d0d0' }}>{d.registro.replace('N.º', 'N°')}</div>
      </div>
    ),
    size,
  )
}
