import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'Panel de la escribanía', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'
export default function Panel({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-muted">{children}</div>
}
