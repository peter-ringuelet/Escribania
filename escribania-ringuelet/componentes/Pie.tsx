import Link from 'next/link'
import { Mail, MapPin, Phone } from 'lucide-react'
import type { Contenido } from '@/contenido/esquema'
import { direccionCompleta, enlaceTelefono } from '@/lib/sitio'

export function Pie({ contenido: { datos: d } }: { contenido: Contenido }) {
  return (
    <footer className="bg-[#1d1d1f] text-sm text-white">
      <div className="ancho py-12 md:py-16">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <h2 className="mb-4 text-base font-semibold text-primary">{d.nombre}</h2>
            <p>{d.registro}<br />Fundada en {d.fundada}</p>
          </div>
          <address className="space-y-2 not-italic">
            <h2 className="mb-4 text-base font-semibold text-primary">Contacto</h2>
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden />
              <a href={d.mapa || '/contacto'} className="hover:text-primary">{direccionCompleta(d)}</a>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden />
              <span>{d.telefonos.map((t, i) => <span key={t}>{i > 0 && ' / '}<a href={enlaceTelefono(t)} className="hover:text-primary">{t}</a></span>)}</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden />
              <a href={`mailto:${d.email}`} className="whitespace-nowrap hover:text-primary">{d.email}</a>
            </p>
            {d.instagram && (
              <p>
                <a href={d.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-primary">
                  <svg className="h-4 w-4 shrink-0 text-primary" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 2.163c3.204 0 3.584.012 4.85.07 1.366.062 2.633.334 3.608 1.31.975.975 1.248 2.242 1.31 3.608.058 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.062 1.366-.334 2.633-1.31 3.608-.975.975-2.242 1.248-3.608 1.31-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.366-.062-2.633-.334-3.608-1.31-.975-.975-1.248-2.242-1.31-3.608-.058-1.266-.07-1.646-.07-4.85s.012-3.584.07-4.85c.062-1.366.334-2.633 1.31-3.608.975-.975 2.242-1.248 3.608-1.31 1.266-.058 1.646-.07 4.85-.07zm0-2.163c-3.259 0-3.668.014-4.948.072-4.914.222-6.717 2.025-6.94 6.94-.058 1.28-.072 1.689-.072 4.948 0 3.259.014 3.668.072 4.948.223 4.915 2.026 6.717 6.94 6.94 1.28.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.914-.223 6.717-2.025 6.94-6.94.058-1.28.072-1.689.072-4.948 0-3.259-.014-3.668-.072-4.948-.223-4.915-2.026-6.717-6.94-6.94-.28-.058-1.689-.072-4.948-.072zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" /></svg>
                  @{new URL(d.instagram).pathname.split('/')[1] || 'Instagram'}
                </a>
              </p>
            )}
          </address>
          <nav aria-label="Enlaces rápidos">
            <h2 className="mb-4 text-base font-semibold text-primary">Enlaces Rápidos</h2>
            <ul className="space-y-3">
              <li><Link href="/#servicios" className="hover:text-primary">Nuestros Servicios</Link></li>
              <li><Link href="/#noticias" className="hover:text-primary">Noticias</Link></li>
              <li><Link href="/#consulta" className="hover:text-primary">Solicitar Consulta</Link></li>
            </ul>
          </nav>
          <div>
            <h2 className="mb-4 text-base font-semibold text-primary">Horario de Atención</h2>
            <p>{d.diasAtencion}<br />{d.horaAbre} - {d.horaCierra}</p>
          </div>
        </div>
        <p className="mt-8 border-t border-[#231f20] pt-8 text-center">© {new Date().getFullYear()} {d.nombre}. Todos los derechos reservados.</p>
      </div>
    </footer>
  )
}
