-- FLMX · solicitudes de carga y licencia
-- Prefijo flmx_ para convivir con otros proyectos en el mismo Supabase.
-- Ejecutar en el SQL Editor del proyecto o con `supabase db push`.

create table if not exists public.flmx_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  kind text not null check (kind in ('upload', 'license')),
  status text not null default 'new' check (status in ('new', 'reviewing', 'accepted', 'rejected', 'spam')),
  title text not null check (char_length(title) between 2 and 200),
  requester text,
  contact text,
  payload jsonb not null default '{}'::jsonb,
  source text not null default 'web',
  notes text
);

create index if not exists flmx_requests_created_at_idx
  on public.flmx_requests (created_at desc);

create index if not exists flmx_requests_status_idx
  on public.flmx_requests (status, created_at desc);

create index if not exists flmx_requests_kind_idx
  on public.flmx_requests (kind, created_at desc);

comment on table public.flmx_requests is
  'Solicitudes enviadas desde FLMX. Solo el service_role escribe y lee; el público usa /api/request.';

create or replace function public.flmx_requests_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists flmx_requests_touch_updated_at on public.flmx_requests;
create trigger flmx_requests_touch_updated_at
  before update on public.flmx_requests
  for each row execute function public.flmx_requests_touch_updated_at();

alter table public.flmx_requests enable row level security;

-- Sin políticas para anon/authenticated: nadie lee ni escribe esta tabla
-- desde el navegador. La función serverless usa la service role key.
revoke all on table public.flmx_requests from anon, authenticated;
grant all on table public.flmx_requests to service_role;
