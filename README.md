# OBI SORTER
1. Jalankan `supabase/schema.sql` di Supabase SQL Editor.
2. Buat user admin: Supabase > Authentication > Users > Add user (email + password).
3. Salin `.env.example` ke `.env.local`, isi URL & anon key.
4. `npm install && npm run dev`. Ganti logo di `public/logo.png`.
5. Deploy ke Vercel, isi 2 environment variable yang sama.
Admin: buka langsung `/kelola-obi-admin` (tidak ada link dari halaman publik).
