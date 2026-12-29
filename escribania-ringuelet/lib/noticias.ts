import type { Noticia } from '@/contenido/esquema'

export const noticiasVisibles = (lista: Noticia[]) =>
  lista.filter((n) => n.publicada).sort((a, b) => b.fecha.localeCompare(a.fecha))
