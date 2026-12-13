# Portfolio Noval Joeliawan

Website portofolio pribadi (React 18 + Vite 5 + JavaScript + CSS) dengan
**Admin Dashboard** terhubung ke **Supabase** untuk mengelola seluruh konten
secara dinamis dan online.

Butuh Node.js 18+.

    npm install
    npm run dev      # buka alamat yang muncul (website publik)
    npm run build    # hasil siap deploy di folder dist/

## Halaman

- **Website publik** → `/` (desain asli tetap utuh: navbar magnetik, background
  animasi, music player, back-to-top, dll).
- **Admin Dashboard** → `/admin` (login email + password).

## Mengelola konten

Setelah Supabase dikonfigurasi, seluruh konten (profil, proyek, sertifikat,
skills, pengaturan) dikelola dari Admin Dashboard dan tersimpan online di
Supabase — bukan LocalStorage, bukan data statis.

Sebelum Supabase dikonfigurasi (`.env` masih kosong), website otomatis memakai
data cadangan dari `src/data.js` agar tetap tampil.

## Setup Supabase

Panduan lengkap (bikin project Supabase, jalankan SQL, buat akun admin, isi
`.env`, deploy) ada di **[SETUP.md](./SETUP.md)**. SQL setup ada di
`supabase/setup.sql`.

Singkatnya:

1. Buat project di https://supabase.com.
2. Jalankan `supabase/setup.sql` di SQL Editor (ganti `admin@example.com`
   dengan email admin kamu).
3. Buat user admin di Authentication → Users (Auto Confirm).
4. Isi `.env`:
   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```
5. `npm run dev` → buka `/admin` → login.

## Mengganti placeholder (opsional, mode dev)

`src/data.js` sekarang berfungsi sebagai data cadangan saat Supabase belum
dikonfigurasi. Setelah integrasi selesai, kelola konten via dashboard, bukan
dengan mengedit file ini.
