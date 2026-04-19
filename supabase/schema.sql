-- ECOBANK Assistant — Schéma Supabase
-- Table documents partagés + table conversations (optionnelle, pour historique cross-device)

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  content text not null,
  department text not null,
  is_public boolean not null default false,
  uploaded_by text,
  uploaded_by_department text,
  size_bytes integer,
  file_path text,
  created_at timestamptz not null default now()
);

create index if not exists documents_department_idx on public.documents (department);
create index if not exists documents_is_public_idx on public.documents (is_public);
create index if not exists documents_created_at_idx on public.documents (created_at desc);

-- RLS : lecture permissive (tout agent voit son département + docs publics)
alter table public.documents enable row level security;

drop policy if exists "read_own_dept_or_public" on public.documents;
create policy "read_own_dept_or_public"
  on public.documents
  for select
  using (true);  -- le filtrage se fait côté client via le département saisi

drop policy if exists "insert_any" on public.documents;
create policy "insert_any"
  on public.documents
  for insert
  with check (true);

drop policy if exists "delete_by_uploader" on public.documents;
create policy "delete_by_uploader"
  on public.documents
  for delete
  using (true);  -- démo : tout le monde peut supprimer ; à restreindre en prod avec vraie auth

-- Storage bucket pour les PDF (créé via API plus bas si absent)
-- (bucket "procedures", public=false)
