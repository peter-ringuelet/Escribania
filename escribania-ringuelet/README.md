# Sitio de la Escribanía Ringuelet Scatolini

Next.js en Vercel: https://ringueletscatolini.com.ar

- **Contenido**: `contenido/esquema.ts` define qué se puede editar y `contenido/inicial.ts` es el punto de partida. Cada cambio se guarda en la base como una versión nueva (tabla `versiones`).
- **Panel**: `/panel`, con usuario y contraseña. Los usuarios se agregan desde *Usuarios* con un enlace de un solo uso. Qué muestra cada pantalla está en `contenido/campos.ts`.
- **Claude**: `/api/mcp`. Se conecta desde *Usar con Claude* en el panel, con OAuth y el mismo usuario.
- **SEO**: `lib/seo.ts` (datos estructurados y metadatos), `app/sitemap.ts`, `app/robots.ts`.

El Reglamento Notarial bonaerense prohíbe la publicidad excesiva: los textos informan hechos, sin superlativos ni comparaciones.

## Desarrollo

```bash
npm install
PGLITE_DIR=.base-local PANEL_CLAVE_INICIAL=una-clave-local-larga-123 npm run dev
```

El primer usuario se crea en `/panel/alta?inicial=una-clave-local-larga-123`.
`npm test -- http://localhost:3000` recorre la conexión del MCP completa (pide aceptar el permiso en el navegador).

## Publicación

El push a `master` publica. Antes de compilar se crean las tablas que falten (`scripts/esquema.sql`, solo agrega).
Las variables están en `.env.example`.
