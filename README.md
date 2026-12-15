# PINTARA · Frontend

Aplikasi web **PINTARA**, Sistem Informasi Manajemen LBB Jelajah Ilmu. Satu aplikasi untuk tiga peran: **Wali Murid**, **Tutor**, dan **Pengelola LBB**, mulai dari pendaftaran siswa, pencocokan tutor, jadwal les, presensi, sampai tagihan dan honor.

Dibangun mobile-first dengan versi desktop untuk setiap alur, dan bisa dipasang sebagai PWA.

## Daftar isi

- [Teknologi](#teknologi)
- [Prasyarat](#prasyarat)
- [Menjalankan secara lokal](#menjalankan-secara-lokal)
- [Variabel lingkungan](#variabel-lingkungan)
- [Script](#script)
- [Struktur folder](#struktur-folder)
- [Peran dan menu](#peran-dan-menu)
- [Desain dan tampilan](#desain-dan-tampilan)
- [Konvensi pengembangan](#konvensi-pengembangan)

## Teknologi

| Bagian           | Pustaka                                               |
| ---------------- | ----------------------------------------------------- |
| Framework        | React 19, TypeScript, Vite                            |
| Routing          | React Router (data router, lazy route)                |
| Data dari API    | TanStack Query, Axios                                 |
| Form & validasi  | React Hook Form, Zod                                  |
| Styling          | Tailwind CSS v4, komponen gaya shadcn di atas Base UI |
| Ikon & tanggal   | Lucide, date-fns, React Day Picker                    |
| Notifikasi layar | Sonner                                                |
| PWA              | vite-plugin-pwa                                       |
| Test             | Vitest, Testing Library                               |

## Prasyarat

- [Bun](https://bun.sh) 1.x. Proyek ini memakai **Bun** sebagai package manager (`bun.lock`); jangan memakai `npm install` agar tidak muncul `package-lock.json`.
- Backend PINTARA (repo `Pintara-Backend`) berjalan, secara default di `http://localhost:4000`.

## Menjalankan secara lokal

```bash
# 1. Pasang dependensi
bun install

# 2. Siapkan variabel lingkungan
cp .env.example .env
# lalu sesuaikan VITE_API_URL dengan alamat backend

# 3. Jalankan server pengembangan
bun run dev
```

Buka `http://localhost:5173`. Pengunjung tanpa sesi melihat landing page; masuk lewat **Masuk ke Akun** (`/masuk`). Akun dibuat oleh Pengelola LBB, jadi untuk pengembangan gunakan akun dari seed backend.

> Backend mengizinkan origin `http://localhost:5173` lewat `CORS_ORIGIN`. Bila Vite memakai port lain (mis. 5174 karena 5173 sedang dipakai), sesuaikan `CORS_ORIGIN` di backend.

## Variabel lingkungan

| Nama                          | Wajib | Keterangan                                                                                                                                                                                            |
| ----------------------------- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_API_URL`                | Ya    | URL dasar API backend, tanpa garis miring di akhir. Contoh: `http://localhost:4000`                                                                                                                   |
| `VITE_MIDTRANS_CLIENT_KEY`    | Tidak | Client key Midtrans (publik) untuk popup Snap; samakan dengan `MIDTRANS_CLIENT_KEY` di BE. Kosong = pembayaran dibuka di halaman Snap penuh (tab yang sama), lalu kembali lewat `PAYMENT_FINISH_URL`. |
| `VITE_MIDTRANS_IS_PRODUCTION` | Tidak | `true` untuk Snap produksi; default sandbox.                                                                                                                                                          |

Semua variabel yang dibaca di browser harus berawalan `VITE_`. File `.env` tidak ikut di-commit.

## Script

| Perintah                 | Fungsi                                                                   |
| ------------------------ | ------------------------------------------------------------------------ |
| `bun run dev`            | Server pengembangan Vite dengan HMR                                      |
| `bun run build`          | Cek TypeScript (`tsc -b`) lalu build produksi ke `dist/`                 |
| `bun run preview`        | Menjalankan hasil build secara lokal                                     |
| `bun run lint`           | ESLint untuk seluruh proyek                                              |
| `bun run test`           | Vitest                                                                   |
| `bun run midtrans:relay` | Relay notifikasi Midtrans untuk uji pembayaran di lokal (lihat di bawah) |

Format kode dengan Prettier (tanpa titik koma, trailing comma `es5`, urutan class Tailwind lewat `prettier-plugin-tailwindcss`):

```bash
bunx prettier --no-semi --trailing-comma es5 --write <file>
```

### Uji pembayaran Midtrans di lokal

Midtrans tidak bisa mengirim webhook ke `localhost`, sehingga tanpa bantuan BE baru menandai pembayaran berhasil lewat job rekonsiliasi tiap 5 menit. Selama menguji, jalankan relay di terminal terpisah:

```bash
bun run midtrans:relay
```

Relay (`scripts/midtrans-relay.ts`) membaca transaksi Midtrans berstatus menunggu dari DB lokal, menanyakan statusnya ke API sandbox Midtrans tiap 3 detik, lalu meneruskan status final ke webhook BE (`POST /publik/pembayaran/midtrans`) dengan signature yang sama seperti yang diverifikasi BE. Layar pembayaran langsung berubah dalam beberapa detik setelah pembayaran di simulator.

- Konfigurasi dibaca dari `../Pintara-Backend/.env` saat berjalan (`PAYMENT_PROVIDER=midtrans`, `MIDTRANS_SERVER_KEY`, `DATABASE_URL`, `PORT`); tidak ada kunci di repo ini.
- Hanya untuk sandbox/pengembangan; relay menolak berjalan bila `MIDTRANS_IS_PRODUCTION=true`.
- Opsional: `MIDTRANS_RELAY_BE_ENV` (path `.env` BE), `MIDTRANS_RELAY_BE_URL`, `MIDTRANS_RELAY_INTERVAL` (ms).

Agar wali kembali ke PINTARA setelah membayar di halaman Snap (bukan popup), isi `.env` BE dengan `PAYMENT_FINISH_URL=http://localhost:5173/wali/pembayaran/selesai`. Rute itu membaca `order_id` dari Midtrans lalu meneruskan ke layar status pembayaran.

## Struktur folder

```
src/
├── app/          # router, provider, auth guard, menu tiap peran, tema, layar memuat
│   └── routes/   # definisi route per peran (wali.ts, tutor.ts, pengelola.ts) + halaman error/404
├── components/
│   ├── ui/       # komponen dasar dari Figma (Button, Sidebar, DataState, …)
│   └── layouts/  # AppFrame, AppShell (sidebar/bottom nav), TabScreen, DetailScreen, AuthLayout
├── features/     # satu folder per modul: api/, components/, hooks/, lib/, schemas/, screens/
├── hooks/        # hook bersama (useMediaQuery, state UI, …)
├── lib/          # http client, query client, format, konstanta, utilitas style
├── styles/       # tokens.css: Style Tokens PINTARA (warna, tipografi, spacing, mode gelap)
├── test/         # semua test (vitest), struktur mengikuti src/
└── types/
```

Gunakan path alias `@/` (mis. `@/components`, `@/lib/api`) dan impor lewat barrel `index.ts` bila tersedia.

### Isi folder fitur

| Folder        | Isi                                                                              |
| ------------- | -------------------------------------------------------------------------------- |
| `api/`        | Fungsi pemanggil endpoint dan `queryOptions`; query key diambil dari `queryKeys` |
| `components/` | Komponen tampilan pendukung screen                                               |
| `hooks/`      | Custom hook (`use-*.ts`): state form, efek samping, alur mutation                |
| `lib/`        | Helper murni dan konstanta milik fitur                                           |
| `schemas/`    | Schema zod untuk validasi form                                                   |
| `screens/`    | Komponen yang dipasang di route (`src/app/routes/<peran>.ts`)                    |

Screen hanya **memanggil** hook dan menyusun komponen, ditambah percabangan sederhana untuk kondisi memuat, gagal, dan kosong. Logika dipindah ke `hooks/`:

- `useEffect` apa pun (polling, timer, sinkronisasi)
- beberapa `useState` yang saling terkait, mis. state form beserta error-nya
- mutation dengan alur `onSuccess`/`onError` (invalidasi, toast, navigasi)

Buat hook per tanggung jawab (`useAttendanceForm`, `usePaymentStatus`), bukan satu hook per screen, dan jangan membungkus panggilan satu baris seperti `useQuery(billQuery(id))`.

### Test

Semua test berada di `src/test/` dengan struktur yang mengikuti `src/`, lalu dikelompokkan per kategori folder:

```
src/test/
├── app/                          # router (snapshot pemetaan URL ke screen)
├── lib/api/                      # query key
├── features/<fitur>/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── schemas/
│   └── screens/                  # test perilaku screen (render + interaksi)
└── utils/                        # helper test bersama, mis. renderRoute()
```

Impor kode yang diuji lewat alias `@/`, mis. `@/features/presensi/lib/correction`. Jalankan dengan `bun run test`. Sebelum memecah screen, tulis dulu test perilakunya di `screens/`, commit, lalu refactor sampai test itu lulus tanpa diubah.

## Peran dan menu

Menu tiap peran didefinisikan di `src/app/navigation.ts` dan dipakai bersama oleh bottom navigation (mobile) serta sidebar (tablet & desktop).

| Peran         | Menu utama                                                                                                                                                                                                                                |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Wali Murid    | Beranda, Jadwal, Absensi, Tagihan, Riwayat les, Notifikasi, Akun                                                                                                                                                                          |
| Tutor         | Beranda, Jadwal, Presensi, Riwayat les, Notifikasi, Akun                                                                                                                                                                                  |
| Pengelola LBB | Beranda, Pendaftaran, Pencocokan, Penawaran, Jadwal (aktif · pengajuan perubahan · perlu dijadwalkan), Presensi, Keuangan, Data tutor, Data siswa, Manajemen akun, Rekap & riwayat les, Laporan keuangan, Riwayat & pengaturan notifikasi |

Route tiap peran berada di bawah `/wali`, `/tutor`, dan `/pengelola`; halaman `/` menampilkan beranda sesuai peran pengguna yang masuk. Untuk menambah halaman, buat screen di `features/<modul>/screens/` lalu daftarkan di `src/app/routes/<peran>.ts` dengan `page()` atau `detailPage()` (yang terakhir menyembunyikan bottom nav).

## Desain dan tampilan

- Sumber desain: file Figma **PINTARA** (page _Design System_, _Components_, _Icons_, _UI Screen_). Komponen di `components/ui` mencantumkan lokasi Figma-nya di komentar.
- Perubahan desain yang belum diimplementasikan dicatat di page Figma **Changelog · Perlu Implementasi**.
- Warna, tipografi, dan spacing memakai Style Tokens di `src/styles/tokens.css`. Hindari nilai hex langsung.
- Tema terang, gelap, dan mengikuti sistem.

**Breakpoint**

| Lebar             | Tata letak                                                     |
| ----------------- | -------------------------------------------------------------- |
| < 768px           | Mobile: bottom navigation, satu kolom selebar layar            |
| 768–1023px (`lg`) | Tablet: sidebar berupa rail 80px, dibuka sebagai laci melayang |
| ≥ 1024px (`wide`) | Desktop: sidebar penuh, grid dua panel berdampingan            |

Untuk grid dua panel dengan kolom kanan tetap gunakan prefix `wide:`, bukan `lg:`. Lebar konten di layar sangat lebar diatur oleh `TabScreen`/`DetailScreen`.

## Konvensi pengembangan

- Branch dibuat dari `develop` dan PR ditujukan ke `develop`. Nama branch: `feature/...` atau `fix/...`.
- Pesan commit mengikuti Conventional Commits: `feat(scope): ...`, `fix(scope): ...`, `chore: ...`, `docs: ...`, `refactor: ...`.
- Sebelum membuka PR, pastikan `bun run build` dan `bun run lint` lulus, dan tampilan sudah dicek di mobile, tablet, dan desktop.
- Isi template PR (`.github/pull_request_template.md`), sertakan screenshot untuk perubahan UI.
- Catatan endpoint dan temuan integrasi API ada di `.docs/api-docs.md`.
