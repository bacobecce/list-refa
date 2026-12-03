-- Jalankan di Supabase > SQL Editor (untuk fitur edit item)
-- Izin update hanya untuk kolom content, jadi id dan created_at (penentu nomor urut) tidak ikut berubah.
grant update (content) on public.items to anon;

drop policy if exists "anon boleh mengubah" on public.items;
create policy "anon boleh mengubah" on public.items for update to anon using (true) with check (true);
