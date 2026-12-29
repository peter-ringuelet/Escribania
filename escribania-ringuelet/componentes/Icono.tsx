import {
  Briefcase, CheckCircle, Clock, Edit3, FileSignature, FileText, Gift, Heart, Home, Key, Landmark, MapPin, Share2,
  Shield, ShieldCheck, Users, type LucideIcon,
} from 'lucide-react'
import type { Icono as Nombre } from '@/contenido/esquema'

const iconos: Record<Nombre, LucideIcon> = {
  documento: FileText, personas: Users, casa: Home, maletin: Briefcase, llave: Key, firma: FileSignature,
  escudo: Shield, lapiz: Edit3, regalo: Gift, 'escudo-tilde': ShieldCheck, corazon: Heart, compartir: Share2,
  tilde: CheckCircle, reloj: Clock, mapa: MapPin, banco: Landmark,
}

export function Icono({ nombre, className }: { nombre: Nombre; className?: string }) {
  const I = iconos[nombre]
  return <I className={className} aria-hidden />
}
