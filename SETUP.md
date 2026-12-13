# SETUP — Portfolio + Admin Dashboard (Supabase)

Panduan lengkap untuk mengaktifkan Admin Dashboard yang terhubung ke Supabase.
Website publik tetap berjalan bahkan sebelum Supabase dikonfigurasi (memakai data
cadangan dari `src/data.js`); setelah `.env` diisi, seluruh konten diambil dari
Supabase secara dinamis.

---

## 0. Prasyarat

- Node.js 18+
- Akun Supabase (gratis di https://supabase.com)

---

## 1. Buat Project Supabase

1. Login ke https://supabase.com → **New project**.
2. Catat **Project URL** dan **anon public key** (Project Settings → API).
   Yang dipakai di frontend HANYA **anon key** — jangan pernah taruh
   **service_role key** di frontend.

---

## 2. Jalankan SQL Setup

1. Buka **SQL Editor** → **New query** di dashboard Supabase.
2. Buka file `supabase/setup.sql` dari project ini.
3. **PENTING:** ganti `admin@example.com` pada bagian **SEED** (baris
   `('admin_emails', 'admin@example.com'),`) dengan email admin kamu —
   yaitu email yang akan kamu daftarkan di langkah 3.
4. Paste seluruh isi file lalu **Run**.

Script ini membuat sekaligus:
- Tabel: `profiles`, `projects`, `certificates`, `skills`, `site_settings`.
- Fungsi `is_admin()` — penjaga izin tulis berbasis email JWT.
- **Row Level Security** di semua tabel: publik hanya baca data
  `is_published = true`; hanya admin (email terdaftar) yang bisa
  INSERT/UPDATE/DELETE.
- 4 storage bucket publik-read: `profile`, `projects`, `certificates`,
  `documents` (policy: admin-only write).
- Data awal (profil, 3 proyek, 13 sertifikat, 18 skill) dari `src/data.js`.

Script aman dijalankan ulang (idempoten).

---

## 3. Buat Akun Admin

1. Dashboard Supabase → **Authentication → Users** → **Add user**.
2. Isi email (harus sama dengan yang kamu tulis di `admin_emails` pada
   langkah 2) dan password.
3. Centang **Auto Confirm User** (supaya langsung bisa login tanpa verifikasi email).

> Catatan keamanan: izin tulis diverifikasi via RLS + `is_admin()`, bukan hanya
> pengecekan role di frontend. Akun yang belum terdaftar di `admin_emails` tidak
> bisa menulis meskipun berhasil login. Daftar admin bisa diubah kapan saja lewat
> **Pengaturan Website** di dashboard.

---

## 4. Isi Environment Variables

Salin `.env.example` menjadi `.env` (atau edit `.env` yang sudah ada) lalu isi:

```
VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...anon-key...
```

---

## 5. Jalankan Project

```bash
npm install
npm run dev
```

- Website publik: alamat yang muncul (mis. http://localhost:5173/).
- Admin Dashboard: **http://localhost:5173/admin** → login dengan email &
  password admin.

---

## 6. Deploy (production)

Build: `npm run build` → hasil di folder `dist/`.

Karena ini SPA dengan route `/admin`, **server hosting harus mengembalikan
`index.html` untuk semua route** (SPA fallback):

- **Netlify:** tambah file `public/_redirects` berisi `/* /index.html 200`.
- **Vercel:** otomatis (Vite preset).
- **Nginx:** `try_files $uri /index.html;`.
- **Apache:** pakai `.htaccess` dengan `mod_rewrite` fallback ke `/index.html`.

Setelah deploy, set environment variables `VITE_SUPABASE_URL` &
`VITE_SUPABASE_ANON_KEY` di platform hosting (build-time variables Vite).

---

## 7. Struktur Project

```
src/
├── admin/                  # Admin Dashboard (route /admin/*)
│   ├── AdminApp.jsx        #   routing admin + provider auth/toast
│   ├── components/         #   AdminLayout, ProtectedRoute, DataTable,
│   │                       #   Modal, ImageUploader, Toast, Feedback, FormField
│   ├── hooks/              #   useAuth (context), useToast
│   ├── pages/              #   Login, Dashboard, ProfileManager,
│   │                       #   ProjectsManager, CertificatesManager,
│   │                       #   SkillsManager, SiteSettings
│   └── styles/admin.css    #   tema biru #005A9C + putih (scoped adm-*)
├── components/             # komponen publik (navbar, background, dll — tak diubah desainnya)
├── sections/               # Hero, About, Skills, Projects, Certificates, Contact
├── services/               # supabase.js + service tiap tabel + storage + auth
├── hooks/                  # useProfile, useProjects, useCertificates, useSkills
├── data.js                 # data cadangan (dipakai saat .env belum diisi / saat request gagal)
└── App.jsx                 # BrowserRouter: "/" publik, "/admin/*" dashboard
supabase/setup.sql          # SQL setup (tabel, RLS, storage, seed)
```

---

## 8. Fitur Admin Dashboard

- **Login** terpisah (email + password via Supabase Auth).
- **ProtectedRoute:** semua halaman dashboard dilindungi; redirect ke login bila belum auth.
- **Dashboard:** statistik total proyek/sertifikat/skills + status koneksi Supabase + daftar proyek & sertifikat terbaru.
- **Profil:** edit nama, deskripsi, tentang, email, GitHub, LinkedIn; upload foto profil & CV (Storage).
- **Proyek (CRUD):** tambah/edit/hapus, upload/ganti/hapus gambar (Storage dikelola aman), tech, demo, source, urutan, status publikasi.
- **Sertifikat (CRUD):** tambah/edit/hapus, gambar, penerbit, tanggal, credential ID/URL, urutan, publikasi.
- **Skills (CRUD):** tambah/edit/hapus, kategori, ikon (Lucide), urutan.
- **Pengaturan Website:** judul/deskripsi situs + daftar email admin.
- **Notifikasi toast**, **loading/empty/error state**, **konfirmasi hapus**, **validasi tipe & ukuran file**, **preview sebelum upload**.
- **Responsive** desktop/tablet/mobile (sidebar off-canvas di layar kecil).

---

## 9. Catatan Keamanan

- **Tidak ada** service_role key di frontend.
- **Tidak ada** password disimpan di database sendiri (Supabase Auth mengelola).
- Izin tulis **diverifikasi via RLS** (`is_admin()` cek email JWT), bukan role frontend.
- Pengunjung biasa hanya bisa membaca data `is_published = true`.
- Saat mengganti/menghapus gambar, file lama di Storage dihapus otomatis (path lokal diabaikan).

---

## 10. Troubleshooting

- **Admin login gagal ("Email atau password salah"):** pastikan user dikonfirmasi
  di Authentication → Users, dan email sama persis dengan `admin_emails` di
  `site_settings` (cek via SQL Editor: `select * from site_settings;`).
- **Data tidak berubah setelah edit dashboard:** refresh — website publik memanggil
  ulang Supabase setiap load. Pastikan RLS policy mengizinkan admin (cek email).
- **Upload gambar gagal:** periksa ukuran (maks 5MB gambar / 10MB PDF) dan tipe file.
  Pastikan policy storage `is_admin()` mengizinkan user kamu.
- **Website publik menampilkan data lama (static):** berarti `.env` belum diisi —
  ini mode dev. Isi `.env` agar beralih ke data Supabase.
