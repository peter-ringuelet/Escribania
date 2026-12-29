import { z } from 'zod'
import { leerContenido } from '@/lib/contenido'
import { hayBase } from '@/lib/db'
import { excedido, ip } from '@/lib/sesion'

const Consulta = z.object({
  nombre: z.string().trim().min(1).max(100),
  email: z.email().max(200),
  telefono: z.string().trim().min(5).max(40),
  servicio: z.string().trim().max(100).default(''),
  mensaje: z.string().trim().min(1).max(4000),
  sitio_web: z.string().optional(),
})

const falla = (error: string, status: number) => Response.json({ error }, { status })

export async function POST(pedido: Request) {
  const leido = Consulta.safeParse(await pedido.json().catch(() => null))
  if (!leido.success) return falla('Revisá los datos: falta algo o el email no es válido.', 400)
  const c = leido.data
  if (c.sitio_web) return Response.json({ ok: true }) // Campo invisible: lo completan los robots.

  const clave = process.env.RESEND_API_KEY
  if (!clave) {
    console.error('Falta RESEND_API_KEY')
    return falla('No pudimos enviar tu consulta. Escribinos por WhatsApp o llamanos.', 500)
  }
  if (hayBase() && (await excedido(`consulta:${await ip()}`, 5, 60)))
    return falla('Ya recibimos varias consultas tuyas. Si es urgente, llamanos.', 429)

  const { datos } = await leerContenido()
  // Texto plano: lo que escribe un visitante nunca se interpreta como HTML.
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${clave}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.CORREO_REMITENTE || 'Web de la escribanía <onboarding@resend.dev>',
      to: datos.email,
      reply_to: c.email,
      subject: `Nueva consulta de ${c.nombre.replace(/\s+/g, ' ')}`,
      text: `Nombre: ${c.nombre}\nEmail: ${c.email}\nTeléfono: ${c.telefono}\nServicio: ${c.servicio || 'Sin elegir'}\n\n${c.mensaje}`,
    }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null)
  if (!r?.ok) {
    console.error('Resend no aceptó el envío:', r?.status ?? 'sin respuesta')
    return falla('No pudimos enviar tu consulta. Escribinos por WhatsApp o llamanos.', 502)
  }
  return Response.json({ ok: true })
}
