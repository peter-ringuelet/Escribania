import { HelpCircle, LayoutTemplate, Newspaper, Phone, Scale, Users, type LucideIcon } from 'lucide-react'
import type { Seccion } from '@/contenido/esquema'

/** El mismo dibujo en el menú y en el inicio del panel. */
export const DIBUJOS: Record<Seccion, LucideIcon> = {
  datos: Phone, inicio: LayoutTemplate, servicios: Scale, nosotros: Users, noticias: Newspaper, preguntas: HelpCircle,
}
