-- Jalankan SEKALI di Supabase > SQL Editor
create table if not exists public.items (
  id bigint generated always as identity primary key,
  content text not null check (char_length(trim(content)) > 0),
  created_at timestamptz not null default now()
);

alter table public.items enable row level security;

grant select, insert, delete on public.items to anon;

create policy "anon boleh melihat"   on public.items for select to anon using (true);
create policy "anon boleh menambah"  on public.items for insert to anon with check (true);
create policy "anon boleh menghapus" on public.items for delete to anon using (true);
