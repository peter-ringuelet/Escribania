import type { Contenido } from '@/contenido/esquema'
import { direccionCompleta, enlaceTelefono } from '@/lib/sitio'
import { Aparece, PAREJA } from './Aparece'
import { Formulario } from './Formulario'

const MAPA =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3273.7407669770393!2d-58.50352548477072!3d-34.86483908039491!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x95bcd0f3cae9e92f%3A0x7f891ca3f4f7f24a!2sAv.%20Mariano%20Castex%203489%2C%20B1802EZE%20Canning%2C%20Provincia%20de%20Buenos%20Aires!5e0!3m2!1ses-419!2sar!4v1659638015407!5m2!1ses-419!2sar'

export function Contacto({ contenido: { datos: d, servicios } }: { contenido: Contenido }) {
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <Aparece desde="translateX(200px)" dura={[0.4, 0.8]} demora={[0.2, 0.4]} curva={PAREJA}><Formulario servicios={servicios.map((s) => s.titulo)} /></Aparece>
      <Aparece desde="translateX(200px)" dura={[0.4, 0.8]} demora={[0.2, 0.4]} curva={PAREJA}>
        <h2 className="mb-4 text-xl font-semibold">Información de Contacto</h2>
        <address className="space-y-2 not-italic">
          <p>{direccionCompleta(d)}</p>
          <p>Teléfono: {d.telefonos.map((t, i) => <span key={t}>{i > 0 && ' / '}<a href={enlaceTelefono(t)} className="underline-offset-4 hover:underline">{t}</a></span>)}</p>
          <p>Email: <a href={`mailto:${d.email}`} className="break-all underline-offset-4 hover:underline">{d.email}</a></p>
        </address>
        <h3 className="mb-2 mt-4 text-lg font-semibold">Horario de Atención</h3>
        <p className="mb-4">{d.diasAtencion} de {d.horaAbre} a {d.horaCierra}</p>
        <iframe src={MAPA} title={`Mapa: ${d.nombre}`} className="h-64 w-full md:h-80 rounded-lg border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      </Aparece>
    </div>
  )
}
