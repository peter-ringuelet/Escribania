-- Solo agrega: se puede correr en cada publicación sin perder datos.
create table if not exists usuarios (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  nombre text not null,
  rol text not null default 'editor' check (rol in ('admin', 'editor')),
  clave text,
  creado timestamptz not null default now()
);
create table if not exists sesiones (
  token text primary key,
  usuario uuid not null references usuarios(id) on delete cascade,
  vence timestamptz not null
);
create table if not exists invitaciones (
  token text primary key,
  usuario uuid not null references usuarios(id) on delete cascade,
  vence timestamptz not null
);
create table if not exists intentos (
  clave text not null,
  fecha timestamptz not null default now()
);
create index if not exists intentos_clave on intentos (clave, fecha);
-- "anterior" es único: si dos personas guardan sobre la misma versión, entra una sola.
create table if not exists versiones (
  id bigint generated always as identity primary key,
  anterior bigint not null unique,
  contenido jsonb not null,
  resumen text not null,
  autor text not null,
  origen text not null check (origen in ('panel', 'claude')),
  creada timestamptz not null default now()
);
create table if not exists archivos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  tipo text not null,
  bytes bytea not null,
  autor text not null,
  creado timestamptz not null default now()
);
create table if not exists oauth_clientes (
  id text primary key,
  nombre text not null,
  redirecciones jsonb not null,
  creado timestamptz not null default now()
);
create table if not exists oauth_codigos (
  codigo text primary key,
  cliente text not null references oauth_clientes(id) on delete cascade,
  usuario uuid not null references usuarios(id) on delete cascade,
  redireccion text not null,
  desafio text not null,
  vence timestamptz not null
);
create table if not exists oauth_tokens (
  token text primary key,
  tipo text not null check (tipo in ('acceso', 'renovacion')),
  cliente text not null references oauth_clientes(id) on delete cascade,
  usuario uuid not null references usuarios(id) on delete cascade,
  vence timestamptz not null
);
