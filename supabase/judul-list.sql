-- Jalankan SEKALI di Supabase > SQL Editor (untuk fitur judul list)
create table if not exists public.list_settings (
  id int primary key default 1 check (id = 1),
  title text not null default '' check (char_length(title) <= 500),
  updated_at timestamptz not null default now()
);

alter table public.list_settings enable row level security;

grant select, insert, update on public.list_settings to anon;

create policy "anon boleh melihat judul"  on public.list_settings for select to anon using (true);
create policy "anon boleh menambah judul" on public.list_settings for insert to anon with check (true);
create policy "anon boleh mengubah judul" on public.list_settings for update to anon using (true) with check (true);
