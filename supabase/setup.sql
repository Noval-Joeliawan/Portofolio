-- =========================================================================
--  PORTOFOLIO ADMIN — SUPABASE SETUP SCRIPT
-- =========================================================================
--  Cara pakai:
--  1. Buka Supabase Dashboard → SQL Editor → New query.
--  2. SEBELUM menempel: ganti 'admin@example.com' pada bagian SEED (akhir file)
--     dengan email admin kamu — yaitu email yang akan kamu daftarkan di
--     Authentication → Users → "Add user".
--  3. Paste seluruh isi file ini lalu klik RUN.
--  4. Amankan: pastikan tidak ada error. Tabel, RLS, storage bucket, dan
--     data awal akan dibuat sekaligus.
--
--  File ini aman dijalankan ulang (idempoten).
-- =========================================================================

-- ---------- 1. EXTENSIONS ----------
create extension if not exists pgcrypto; -- menyediakan gen_random_uuid()

-- ---------- 2. TABLES ----------
create table if not exists public.profiles (
  id            uuid primary key default gen_random_uuid(),
  name          text not null default '',
  description   text not null default '',
  about         text not null default '',
  profile_image text,
  cv_url        text,
  email         text,
  github_url    text,
  linkedin_url  text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.projects (
  id            uuid primary key default gen_random_uuid(),
  title         text not null unique,
  description   text not null default '',
  image_url     text,
  tech          text[] not null default '{}',
  demo_url      text,
  source_url    text,
  display_order int not null default 0,
  is_published  boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.certificates (
  id             uuid primary key default gen_random_uuid(),
  title          text not null unique,
  issuer         text not null default '',
  issue_date     text,
  image_url      text,
  credential_id  text,
  credential_url text,
  display_order  int not null default 0,
  is_published   boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table if not exists public.skills (
  id            uuid primary key default gen_random_uuid(),
  name          text not null unique,
  category      text not null default 'Lainnya',
  icon          text,
  display_order int not null default 0,
  created_at    timestamptz not null default now()
);

create table if not exists public.site_settings (
  id            uuid primary key default gen_random_uuid(),
  setting_key   text unique not null,
  setting_value text,
  updated_at    timestamptz not null default now()
);

-- ---------- 2b. UNIQUE CONSTRAINTS (cegah duplikat seed) ----------
-- projects/certificates: title unik. skills: name unik. Dipakai sebagai
-- target `on conflict` di bagian SEED supaya setup.sql benar-benar idempoten
-- (sebelumnya `on conflict do nothing` tanpa target tidak pernah konflik
-- karena id auto-generate -> baris duplikat tiap kali setup dijalankan).
-- Dibungkus DO block agar aman saat tabel sudah ada tanpa constraint ini.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'projects_title_key') then
    alter table public.projects add constraint projects_title_key unique (title);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'certificates_title_key') then
    alter table public.certificates add constraint certificates_title_key unique (title);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'skills_name_key') then
    alter table public.skills add constraint skills_name_key unique (name);
  end if;
end $$;

-- ---------- 3. updated_at TRIGGER ----------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['profiles','projects','certificates','site_settings']
  loop
    execute format('drop trigger if exists set_updated_at on public.%I;', t);
    execute format(
      'create trigger set_updated_at before update on public.%I '
      'for each row execute function public.set_updated_at();', t);
  end loop;
end $$;

-- ---------- 4. ADMIN HELPER ----------
-- Mengembalikan true jika email user yang sedang login tercatat di
-- site_settings('admin_emails') (dipisah koma). Dipakai oleh semua policy RLS.
-- SECURITY DEFINER wajib dipakai karena helper ini membaca site_settings saat
-- policy site_settings sedang dievaluasi; tanpa ini PostgreSQL dapat mengalami
-- infinite recursion pada RLS.
-- INI adalah satu-satunya penjaga izin tulis — bukan pengecekan role di frontend.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.site_settings
    where setting_key = 'admin_emails'
      and coalesce(auth.jwt() ->> 'email', '') <> ''
      and lower(coalesce(auth.jwt() ->> 'email', '')) = any (
        select lower(trim(x)) from unnest(string_to_array(coalesce(setting_value, ''), ',')) as x
      )
  );
$$;

-- ---------- 5. ROW LEVEL SECURITY ----------
alter table public.profiles      enable row level security;
alter table public.projects      enable row level security;
alter table public.certificates  enable row level security;
alter table public.skills        enable row level security;
alter table public.site_settings enable row level security;

-- -- profiles: publik boleh baca (singleton profil), hanya admin tulis --
drop policy if exists "profiles_read"  on public.profiles;
drop policy if exists "profiles_admin" on public.profiles;
create policy "profiles_read"  on public.profiles for select to anon, authenticated using (true);
create policy "profiles_admin" on public.profiles for all    to authenticated using (is_admin()) with check (is_admin());

-- -- projects: publik hanya lihat is_published=true, admin lihat & kelola semua --
drop policy if exists "projects_read_public" on public.projects;
drop policy if exists "projects_read_admin"  on public.projects;
drop policy if exists "projects_admin"       on public.projects;
create policy "projects_read_public" on public.projects for select to anon, authenticated using (is_published = true);
create policy "projects_read_admin"  on public.projects for select to authenticated using (is_admin());
create policy "projects_admin"       on public.projects for all    to authenticated using (is_admin()) with check (is_admin());

-- -- certificates --
drop policy if exists "certificates_read_public" on public.certificates;
drop policy if exists "certificates_read_admin"  on public.certificates;
drop policy if exists "certificates_admin"       on public.certificates;
create policy "certificates_read_public" on public.certificates for select to anon, authenticated using (is_published = true);
create policy "certificates_read_admin"  on public.certificates for select to authenticated using (is_admin());
create policy "certificates_admin"       on public.certificates for all    to authenticated using (is_admin()) with check (is_admin());

-- -- skills: publik baca semua, admin kelola --
drop policy if exists "skills_read" on public.skills;
drop policy if exists "skills_admin" on public.skills;
create policy "skills_read" on public.skills for select to anon, authenticated using (true);
create policy "skills_admin" on public.skills for all    to authenticated using (is_admin()) with check (is_admin());

-- -- site_settings: publik hanya baca metadata publik, admin baca/tulis semua --
drop policy if exists "settings_read"  on public.site_settings;
drop policy if exists "settings_admin" on public.site_settings;
create policy "settings_read"  on public.site_settings for select to anon, authenticated
  using (setting_key in ('site_title', 'site_description'));
create policy "settings_admin" on public.site_settings for all    to authenticated using (is_admin()) with check (is_admin());

-- ---------- 5b. GRANT TABLE PRIVILEGES (PENTING!) ----------
-- Tabel yang dibuat via SQL Editor (bukan Table Editor Supabase) TIDAK
-- otomatis memberi GRANT SELECT/INSERT/UPDATE/DELETE ke role anon &
-- authenticated. Tanpa GRANT ini, walau policy RLS sudah benar, akses
-- tetap ditolak dengan error "permission denied for table ...".
-- Policy RLS baru diperiksa SETELAH GRANT ada.
grant select, insert, update, delete
  on public.profiles, public.projects, public.certificates,
       public.skills, public.site_settings
  to anon, authenticated;

grant select, insert, update, delete
  on public.profiles, public.projects, public.certificates,
       public.skills, public.site_settings
  to service_role;

-- Fungsi is_admin() dipanggil dari dalam policy → harus bisa dieksekusi.
grant execute on function public.is_admin()      to anon, authenticated;
grant execute on function public.set_updated_at() to anon, authenticated;

-- USAGE pada schema public (default-nya sudah, dipastikan).
grant usage on schema public to anon, authenticated;

-- ---------- 6. STORAGE BUCKETS ----------
-- 4 bucket publik-read (admin-only write via policy di bawah).
-- documents dipublikasikan supaya tombol "Download CV" dapat mengaksesnya
-- langsung; ubah ke private + signed URL bila ingin akses terkontrol.
insert into storage.buckets (id, name, public) values
  ('profile',      'profile',      true),
  ('projects',     'projects',     true),
  ('certificates', 'certificates', true),
  ('documents',    'documents',    true)
on conflict (id) do nothing;

-- Policy storage.objects
drop policy if exists "storage_read_public"  on storage.objects;
drop policy if exists "storage_admin_insert" on storage.objects;
drop policy if exists "storage_admin_update" on storage.objects;
drop policy if exists "storage_admin_delete" on storage.objects;

create policy "storage_read_public" on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('profile','projects','certificates','documents'));

create policy "storage_admin_insert" on storage.objects
  for insert to authenticated
  with check (is_admin() and bucket_id in ('profile','projects','certificates','documents'));

create policy "storage_admin_update" on storage.objects
  for update to authenticated
  using  (is_admin() and bucket_id in ('profile','projects','certificates','documents'))
  with check (is_admin() and bucket_id in ('profile','projects','certificates','documents'));

create policy "storage_admin_delete" on storage.objects
  for delete to authenticated
  using (is_admin() and bucket_id in ('profile','projects','certificates','documents'));

-- ---------- 7. SEED DATA ----------
-- >>> GANTI 'admin@example.com' DI BAWAH DENGAN EMAIL ADMIN KAMU <<<
-- admin_emails: hanya di-insert jika belum ada (do nothing). Ini penting
-- supaya re-run setup.sql TIDAK menimpa email admin yang sudah kamu set
-- (kalau ditimpa kembali ke 'admin@example.com', kamu terkunci dari admin).
insert into public.site_settings (setting_key, setting_value) values
  ('admin_emails', 'novaljoeliawan@gmail.com')
on conflict (setting_key) do nothing;

-- site_title & site_description: default aman, boleh di-refresh tiap run.
insert into public.site_settings (setting_key, setting_value) values
  ('site_title',       'Noval Joeliawan | Web Developer'),
  ('site_description', 'Portfolio Noval Joeliawan, pelajar SMK Rekayasa Perangkat Lunak.')
on conflict (setting_key) do update set setting_value = excluded.setting_value;

-- Profil singleton (satu baris, id tetap).
insert into public.profiles
  (id, name, description, about, profile_image, cv_url, email, github_url, linkedin_url)
values
  ('00000000-0000-0000-0000-000000000001',
   'Noval Joeliawan',
   'Web Developer | Software Developer Enthusiast',
   'Saya pelajar SMK jurusan Rekayasa Perangkat Lunak yang tertarik pada pengembangan website, teknologi, dan software development.',
   '/Assets/foto.jpeg',
   'https://drive.google.com/file/d/1miwJr1U7X8w7yzJWeMRRIBQUp_agwTFz/view?usp=sharing',
   'novaljoeliawan@gmail.com',
   'https://github.com/Noval-Joeliawan',
   'https://www.linkedin.com/in/noval-joeliawan/')
on conflict (id) do nothing;

-- Projects
insert into public.projects
  (title, description, image_url, tech, demo_url, source_url, display_order, is_published) values
  ('Bomskuy', 'Game Bomskuy dengan gameplay puzzle berbasis strategi.', '/Projects/bomskuy.png', '{HTML,CSS}', '', '', 1, true),
  ('Bill Splitter', 'Aplikasi untuk menghitung dan membagi tagihan agar lebih mudah mengetahui jumlah pembayaran setiap orang.', '/Projects/split.png', '{}', '', '', 2, true),
  ('Tetris', 'Game puzzle klasik Tetris dengan mekanisme menyusun balok dan mendapatkan skor.', '/Projects/Tetris.png', '{}', '', '', 3, true)
on conflict (title) do nothing;

-- Certificates
insert into public.certificates
  (title, issuer, issue_date, image_url, credential_id, credential_url, display_order, is_published) values
  ('Juara 2 Web Programming - FITCOM', 'FITCOM', '2026', '/Certificates/Sertifikat Fitcom.jpg', null, null, 1, true),
  ('Juara 3 FIKSI', 'Cabang Dinas Pendidikan Wilayah Sidoarjo', '2026', '/Certificates/Sertifikat Fiksi.jpg', null, null, 2, true),
  ('Game Edukasi Construct', 'GameLab', 'September 2026', '/Certificates/Sertifikat Gamelab.jpg', null, null, 3, true),
  ('Belajar Dasar Pemrograman Web', 'Dicoding Indonesia', '30 November 2025', '/Certificates/sertifikat dicoding 1.jpg', null, null, 4, true),
  ('Belajar Dasar AI', 'Dicoding Indonesia', '25 September 2025', '/Certificates/sertifikat dicoding 2.jpg', null, null, 5, true),
  ('Introduction to Financial Literacy', 'Dicoding Indonesia', '08 Agustus 2026', '/Certificates/sertifikat dicoding 3.jpg', null, null, 6, true),
  ('Belajar Strategi Pengembangan Diri', 'Dicoding Indonesia', '10 Agustus 2026', '/Certificates/sertifikat dicoding 4.jpg', null, null, 7, true),
  ('Belajar Dasar Pemrograman JavaScript', 'Dicoding Indonesia', '08 Agustus 2026', '/Certificates/sertifikat dicoding 5.jpg', null, null, 8, true),
  ('Belajar Membuat Front-End Web untuk Pemula', 'Dicoding Indonesia', '08 Agustus 2026', '/Certificates/sertifikat dicoding 6.jpg', null, null, 9, true),
  ('HTML', 'Mimo', '', '/Certificates/Sertifikat Mimo.jpg', null, null, 10, true),
  ('Introduction to HTML', 'SoloLearn', '', '/Certificates/Sertifikat Sololearn 1.jpg', null, null, 11, true),
  ('Introduction to CSS', 'SoloLearn', '', '/Certificates/Sertifikat Sololearn 2.jpg', null, null, 12, true),
  ('Introduction to JavaScript', 'SoloLearn', '', '/Certificates/Sertifikat Sololearn 3.jpg', null, null, 13, true)
on conflict (title) do nothing;

-- Skills (icon = nama komponen Lucide, dipetakan di src/sections/Skills.jsx)
insert into public.skills (name, category, icon, display_order) values
  ('HTML',     'Bahasa & database',   null,        1),
  ('CSS',      'Bahasa & database',   null,        2),
  ('JavaScript','Bahasa & database',  null,        3),
  ('PHP',      'Bahasa & database',   null,        4),
  ('C++',      'Bahasa & database',   null,        5),
  ('MySQL',    'Bahasa & database',   'Database',  6),
  ('Laravel',  'Framework & library', 'Layers',    1),
  ('React',    'Framework & library', 'Layers',    2),
  ('Bootstrap','Framework & library', 'Layers',    3),
  ('Git',      'Tools & desain',      'GitBranch', 1),
  ('GitHub',   'Tools & desain',      'Github',    2),
  ('Visual Studio Code','Tools & desain','Terminal',3),
  ('XAMPP',    'Tools & desain',      'Server',    4),
  ('Laragon',  'Tools & desain',      'Server',    5),
  ('Figma',    'Tools & desain',      'Figma',     6),
  ('Blynk',    'IoT',                 'Cpu',       1),
  ('Wokwi',    'IoT',                 'CircuitBoard', 2)
on conflict (name) do nothing;

-- =========================================================================
--  SELESAI. Langkah berikutnya:
--  1. Authentication → Users → "Add user" dengan email yang kamu isi di
--     admin_emails tadi, beri password, centang "Auto Confirm User".
--  2. Isi .env (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY) di project.
--  3. npm run dev → buka /admin → login.
-- =========================================================================
