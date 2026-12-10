-- Jalankan SEKALI di Supabase > SQL Editor
-- Untuk form baru (customer, jenis cetakan, desainer, pembayaran, OPS, REFA)
-- dan antrian pengisi form. Aman dijalankan ulang.

-- 1) Kolom baru di tabel items. Kolom content tetap dipakai (diisi nama customer)
--    supaya data lama tetap tampil dan aturan "tidak boleh kosong" tetap terpenuhi.
alter table public.items
  add column if not exists customer   text    not null default '',
  add column if not exists print_type text    not null default '',
  add column if not exists qty        integer not null default 0 check (qty >= 0),
  add column if not exists designer   text    not null default '',
  add column if not exists paid       boolean not null default false,
  add column if not exists ops_no     text    not null default '',
  add column if not exists refa_no    text    not null default '';

grant update (content, customer, print_type, qty, designer, paid, ops_no, refa_no) on public.items to anon;

drop policy if exists "anon boleh mengubah" on public.items;
create policy "anon boleh mengubah" on public.items for update to anon using (true) with check (true);

-- 2) Daftar pilihan: jenis cetakan dan desainer
create table if not exists public.print_types (
  id bigint generated always as identity primary key,
  name text not null check (char_length(trim(name)) > 0 and char_length(name) <= 100),
  created_at timestamptz not null default now()
);
-- Harga per lembar (rupiah), dipakai untuk rekap harga. Tidak ditampilkan di daftar pesanan.
alter table public.print_types add column if not exists price integer not null default 0 check (price >= 0);

create unique index if not exists print_types_name_key on public.print_types (lower(name));

create table if not exists public.designers (
  id bigint generated always as identity primary key,
  name text not null check (char_length(trim(name)) > 0 and char_length(name) <= 100),
  created_at timestamptz not null default now()
);
create unique index if not exists designers_name_key on public.designers (lower(name));

alter table public.print_types enable row level security;
alter table public.designers   enable row level security;

grant select, insert, update, delete on public.print_types to anon;
grant select, insert, update, delete on public.designers   to anon;

drop policy if exists "anon akses jenis cetakan" on public.print_types;
create policy "anon akses jenis cetakan" on public.print_types for all to anon using (true) with check (true);
drop policy if exists "anon akses desainer" on public.designers;
create policy "anon akses desainer" on public.designers for all to anon using (true) with check (true);

-- Desainer awal
insert into public.designers (name) values ('Widy'), ('Takim') on conflict do nothing;

-- 3) Antrian pengisi form
--    Tabel ini tidak bisa diakses langsung; semua lewat dua fungsi di bawah.
create table if not exists public.form_queue (
  id bigint generated always as identity primary key,
  session_id uuid not null unique,
  joined_at timestamptz not null default now(),
  last_seen timestamptz not null default now()
);
alter table public.form_queue enable row level security;

-- Dipanggil tiap beberapa detik oleh browser yang membuka halaman.
-- Peserta yang tidak mengirim ping selama 20 detik (tab ditutup, HP mati, dsb.) dikeluarkan.
-- Hasil: nomor antrian peserta ini (1 = giliran sekarang).
create or replace function public.queue_ping(p_session uuid)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  my_id bigint;
  pos int;
begin
  delete from form_queue where last_seen < now() - interval '20 seconds';

  insert into form_queue (session_id) values (p_session)
  on conflict (session_id) do update set last_seen = now()
  returning id into my_id;

  select count(*) into pos from form_queue where id <= my_id;
  return pos;
end;
$$;

create or replace function public.queue_leave(p_session uuid)
returns void
language sql
security definer
set search_path = public
as $$
  delete from form_queue where session_id = p_session;
$$;

revoke all on function public.queue_ping(uuid)  from public;
revoke all on function public.queue_leave(uuid) from public;
grant execute on function public.queue_ping(uuid)  to anon;
grant execute on function public.queue_leave(uuid) to anon;

-- Muat ulang schema cache API supaya tabel dan fungsi baru langsung dikenali.
notify pgrst, 'reload schema';
