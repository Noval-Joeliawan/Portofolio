-- =========================================================================
--  FIX: "permission denied for table ..."
-- =========================================================================
--  PENYEBAB:
--  Tabel dibuat lewat SQL Editor (bukan Table Editor Supabase) → role
--  `anon` dan `authenticated` TIDAK otomatis dapat GRANT SELECT/INSERT/
--  UPDATE/DELETE. Policy RLS baru diperiksa SETELAH GRANT ada, jadi walau
--  policy `skills_read using (true)` sudah benar, role tetap ditolak di
--  level GRANT → muncul error "permission denied for table skills".
--
--  CARA PAKAI:
--  1. Supabase Dashboard → SQL Editor → New query.
--  2. Paste seluruh isi file ini → klik RUN.
--  3. Selesai. Refresh halaman admin/dashboard, data akan termuat.
--
-- Script ini idempoten — aman dijalankan ulang.
-- =========================================================================

-- ---------- 1. PERBAIKI HELPER & POLICY RLS LAMA ----------
-- SECURITY DEFINER mencegah recursion saat is_admin() dipanggil oleh policy
-- pada site_settings. Perbandingan lower() juga toleran terhadap kapitalisasi.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1 from public.site_settings
    where setting_key = 'admin_emails'
      and lower(coalesce(auth.jwt() ->> 'email', '')) <> ''
      and lower(coalesce(auth.jwt() ->> 'email', '')) = any (
        select lower(trim(x))
        from unnest(string_to_array(coalesce(setting_value, ''), ',')) as x
      )
  );
$$;

drop policy if exists "settings_read" on public.site_settings;
create policy "settings_read" on public.site_settings
  for select to anon, authenticated
  using (setting_key in ('site_title', 'site_description'));

-- ---------- 2. GRANT pada tabel-tabel aplikasi ----------
-- anon & authenticated butuh SELECT supaya dashboard/publik bisa baca,
-- serta INSERT/UPDATE/DELETE supaya admin (yang lolos policy is_admin())
-- bisa menulis. service_role bypass RLS tapi tetap butuh GRANT.
grant select, insert, update, delete
  on public.profiles, public.projects, public.certificates,
       public.skills, public.site_settings
  to anon, authenticated;

grant select, insert, update, delete
  on public.profiles, public.projects, public.certificates,
       public.skills, public.site_settings
  to service_role;

-- ---------- 3. GRANT EXECUTE pada fungsi helper ----------
-- is_admin() dipanggil dari dalam policy RLS; harus bisa dieksekusi oleh
-- anon & authenticated (default-nya PUBLIC, tapi kita pastikan).
grant execute on function public.is_admin()      to anon, authenticated;
grant execute on function public.set_updated_at() to anon, authenticated;

-- ---------- 4. GRANT USAGE pada schema public ----------
-- Biasanya sudah ada default-nya, tapi dipastikan.
grant usage on schema public to anon, authenticated;

-- ---------- 5. Verifikasi cepat ----------
-- (Hanya menampilkan jumlah policy per tabel — bukan bagian dari perbaikan,
--  cuma untuk konfirmasi. Boleh diabaikan/dihapus.)
select tablename, count(*) as policy_count
from pg_policies
where schemaname = 'public'
group by tablename
order by tablename;

-- =========================================================================
--  SELESAI. Refresh browser → buka /admin/dashboard → data harus termuat.
--  Jika masih ada error, jalankan sekali lagi (idempoten) lalu cek
--  Authentication → Users: pastikan user admin sudah "Confirmed" dan
--  email-nya sama persis dengan di site_settings.admin_emails.
-- =========================================================================
