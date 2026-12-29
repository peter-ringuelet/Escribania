import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import { SITIO } from '@/lib/sitio'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const viewport: Viewport = { themeColor: '#1d1d1f' }

export const metadata: Metadata = {
  metadataBase: new URL(SITIO),
  title: 'Escribanía Ringuelet Scatolini',
  icons: { icon: [{ url: '/logo-112x112.png', sizes: '112x112', type: 'image/png' }] },
  ...(process.env.GOOGLE_VERIFICACION && { verification: { google: process.env.GOOGLE_VERIFICACION } }),
}

export default function Raiz({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR" data-scroll-behavior="smooth">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
