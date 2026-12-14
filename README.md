# UPGIRLS / OBI SORTER

Aplikasi web berbasis Next.js dan Supabase untuk mengelola data member serta melakukan penyortiran/pemeringkatan member berdasarkan batch dan status.

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Teknologi yang Digunakan](#teknologi-yang-digunakan)
- [Struktur Folder](#struktur-folder)
- [Konfigurasi Environment Variables](#konfigurasi-environment-variables)
- [Setup Database & Storage di Supabase](#setup-database--storage-di-supabase)
- [Alur Penggunaan](#alur-penggunaan)
- [Menjalankan Secara Lokal](#menjalankan-secara-lokal)
- [Deployment ke Vercel & Push ke GitHub](#deployment-ke-vercel--push-ke-github)
- [Troubleshooting Umum](#troubleshooting-umum)

## Fitur Utama

- **Sorter Member**: Menampilkan daftar member dengan filter batch (`Batch 1`–`Batch 4`) dan status (`Active`, `Graduated`, dll.) serta proses pemeringkatan/penyortiran.
- **Manajemen Admin (`/kelola-obi-admin`)**: Autentikasi admin via Supabase, tambah/edit/hapus data member, unggah foto member, serta penyaringan data berdasarkan batch dan status.
- **Database & Storage Terintegrasi**: Menyimpan metadata member pada tabel `members` di PostgreSQL/Supabase dan foto member pada bucket `member-photos` di Supabase Storage.

## Teknologi yang Digunakan

- **Frontend**: Next.js (`app/`, `components/`), React, Tailwind CSS
- **Backend / BaaS**: Supabase (Authentication, PostgreSQL Database, Storage)
- **Version Control & Hosting**: Git / GitHub dan Vercel

## Struktur Folder

```text
├── app/
│   └── kelola-obi-admin/
├── components/
│   └── Header.jsx
├── lib/
├── supabase/
├── public/
├── .env.example
├── .gitignore
├── jsconfig.json
├── next.config.mjs
├── package.json
├── postcss.config.mjs
├── tailwind.config.mjs
└── README.md
