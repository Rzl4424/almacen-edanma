-- Almacen EDANMA: pega TODO esto en Supabase > SQL Editor > New query > Run.
-- Se puede correr varias veces sin problema.

-- 1) Tabla donde vive todo (productos, terceros, facturas, config)
create table if not exists public.almacen_docs (
  coleccion  text not null check (coleccion in ('productos','terceros','facturas','config')),
  id         text not null,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (coleccion, id)
);

-- 2) Lista de correos que pueden usar la app
create table if not exists public.almacen_usuarios (
  email text primary key
);

alter table public.almacen_docs     enable row level security;
alter table public.almacen_usuarios enable row level security;

create or replace function public.es_usuario_almacen()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from auth.users au
    join public.almacen_usuarios u on u.email = lower(au.email)
    where au.id = auth.uid()
      and au.email_confirmed_at is not null
  );
$$;
revoke all on function public.es_usuario_almacen() from public, anon;
grant execute on function public.es_usuario_almacen() to authenticated;

grant select, insert, update, delete on public.almacen_docs to authenticated;
revoke all on public.almacen_docs from anon;

-- 3) Reglas: solo usuarios con sesion y en la lista
drop policy if exists almacen_leer      on public.almacen_docs;
drop policy if exists almacen_crear     on public.almacen_docs;
drop policy if exists almacen_modificar on public.almacen_docs;
drop policy if exists almacen_borrar    on public.almacen_docs;
create policy almacen_leer      on public.almacen_docs for select to authenticated using (public.es_usuario_almacen());
create policy almacen_crear     on public.almacen_docs for insert to authenticated with check (public.es_usuario_almacen());
create policy almacen_modificar on public.almacen_docs for update to authenticated using (public.es_usuario_almacen()) with check (public.es_usuario_almacen());
create policy almacen_borrar    on public.almacen_docs for delete to authenticated using (public.es_usuario_almacen());

-- 4) Cambios en vivo entre PCs
do $$ begin
  alter publication supabase_realtime add table public.almacen_docs;
exception when duplicate_object then null;
end $$;

-- 5) CAMBIA ESTE CORREO por el tuyo (y agrega una linea por cada persona)
insert into public.almacen_usuarios (email) values (lower('TU_CORREO@ejemplo.com')) on conflict do nothing;
