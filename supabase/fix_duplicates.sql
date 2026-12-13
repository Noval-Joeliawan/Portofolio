-- =========================================================================
--  FIX: Data proyek/sertifikat/skills terduplikat di dashboard
-- =========================================================================
--  PENYEBAB:
--  Seed di setup.sql pakai `on conflict do nothing` TANPA target constraint.
--  Karena id di-generate otomatis (gen_random_uuid), tidak pernah terjadi
--  conflict → tiap kali setup.sql dijalankan, baris projects/certificates/
--  skills bertambah duplikatnya.
--
--  CARA PAKAI:
--  1. Supabase Dashboard → SQL Editor → New query.
--  2. Paste seluruh isi file ini → klik RUN.
--  3. Refresh halaman admin/dashboard → duplikat hilang.
--
--  Script ini idempoten — aman dijalankan ulang.
-- =========================================================================

-- ---------- 1. DEDUP: hapus baris duplikat, simpan 1 per judul/nama ----------
-- Strategi: partisi per natural key (title / name), urutkan updated_at desc
-- (baris yang paling baru di-edit dipertahankan), hapus sisanya.

-- projects: duplikat = title sama
delete from public.projects
where id in (
  select id from (
    select id,
           row_number() over (partition by title order by updated_at desc, created_at desc) as rn
    from public.projects
  ) d where rn > 1
);

-- certificates: duplikat = title sama
delete from public.certificates
where id in (
  select id from (
    select id,
           row_number() over (partition by title order by updated_at desc, created_at desc) as rn
    from public.certificates
  ) d where rn > 1
);

-- skills: duplikat = name sama
delete from public.skills
where id in (
  select id from (
    select id,
           row_number() over (partition by name order by created_at desc) as rn
    from public.skills
  ) d where rn > 1
);

-- ---------- 2. UNIQUE CONSTRAINT (cegah duplikat di masa depan) ----------
-- Dibungkus DO block agar idempoten: hanya tambah jika belum ada.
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

-- ---------- 3. Verifikasi cepat ----------
select 'projects' as tabel, count(*) as jumlah from public.projects
union all select 'certificates', count(*) from public.certificates
union all select 'skills',       count(*) from public.skills;

-- =========================================================================
--  SELESAI. Refresh dashboard → data harusnya tunggal (tidak double lagi).
--  Catatan: untuk projects/certificates, title dianggap unik (wajar untuk
--  portofolio). Untuk skills, name dianggap unik.
-- =========================================================================
