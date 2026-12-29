import type { Datos } from '@/contenido/esquema'

export const SITIO = 'https://ringueletscatolini.com.ar'

export const enlaceTelefono = (t: string) => {
  const n = t.replace(/\D/g, '').replace(/^54/, '').replace(/^0/, '')
  return `tel:+54${n}`
}
export const enlaceWhatsApp = (d: Datos) => `https://wa.me/${d.whatsapp}`
export const direccionCompleta = (d: Datos) => `${d.direccion}, ${d.localidad}, partido de ${d.partido}, ${d.provincia}`

/** Las fechas de noticias no tienen hora: en UTC no se corren de día. */
export const fechaLarga = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
