# Laporan Integrasi FE ↔ BE · PINTARA

Untuk: tim Backend (`Pintara-Backend`) · Dari: tim Frontend (`pintara-frontend`) · Per 30 November 2026

## 1. Konteks

- **Integrasi selesai.** Ke-102 endpoint BE yang dibutuhkan layar sudah disambungkan ke FE dan tidak ada lagi data mock (`pintara-frontend` cabang `develop` @ `066cd3b`, PR #8–#25). 10 endpoint lain tidak dipakai karena alias/duplikat atau cek server (Lampiran A).
- **Cara uji.** Setiap endpoint diuji manual di browser terhadap BE lokal (`Pintara-Backend` @ `2ca594c`) dengan data seed `prisma/seed.ts`, mengikuti alur tiap peran (wali, tutor, pengelola), termasuk kasus error (404, 409, 422, 429).
- **Isi dokumen.** 40 temuan di sisi BE: bug, kontrak yang tidak konsisten, dan hal kecil. Sebagian temuan sudah ditambal sementara di FE; tambalan itu akan dihapus setelah BE diperbaiki.
- **Penomoran.** Nomor temuan (`#1`–`#40`) sama dengan catatan FE dan komentar `temuan #N` di kode FE, jadi tidak berurutan menurut prioritas. Mohon tetap pakai nomor ini saat membahas atau membuat commit.
- **Lokasi kode** relatif terhadap `Pintara-Backend/src/`, nomor baris per commit `2ca594c`.

## 2. Cara membaca

| Prioritas | Arti |
| --- | --- |
| 🔴 Kritis | Alur pengguna terhambat atau data bisa rusak. Mohon diperbaiki lebih dulu. |
| 🟡 Penting | Perilaku salah atau tidak konsisten yang terlihat pengguna, atau memaksa FE menambal. |
| 🟢 Kecil | Kerapian kontrak, dokumentasi, lingkungan lokal. |

Setiap temuan di bagian 4 berisi **Masalah**, **Dampak**, **Usulan**, dan bila ada **Tambalan FE** (yang akan dihapus FE setelah perbaikan). Kolom **Status** di bagian 3 mohon diisi tim BE (mis. `✅ diperbaiki di <commit>`, `⏳ dikerjakan`, `💬 perlu diskusi`, `❌ tidak diperbaiki + alasan`).

**Mohon kabari tim FE** bila perbaikan mengubah bentuk respons atau kode error yang tercantum di bagian 5, supaya tambalan FE bisa dihapus bersamaan.

## 3. Ringkasan & pelacakan

| Prioritas | Jumlah | Nomor |
| --- | --- | --- |
| 🔴 Kritis | 4 | #1, #13, #20, #22 |
| 🟡 Penting | 17 | #4, #5, #6, #8, #14, #18, #19, #21, #23, #25, #28, #31, #33, #34, #37, #39, #40 |
| 🟢 Kecil | 19 | #2, #3, #7, #9, #10, #11, #12, #15, #16, #17, #24, #26, #27, #29, #30, #32, #35, #36, #38 |

| # | Prioritas | Area | Ringkasan | Lokasi utama | Status |
| --- | --- | --- | --- | --- | --- |
| 13 | 🔴 | Rate limit | Throttler `auth` (20 req/15 menit) berlaku untuk semua route | `app.module.ts:19` | |
| 1 | 🔴 | Pendaftaran | Tidak ada endpoint daftar pendaftaran berjalan milik wali | `modules/wali/wali.service.ts:304` | |
| 20 | 🔴 | Pencocokan | Tidak ada endpoint untuk melepas tutor terpilih | `modules/pengelola/pengelola.service.ts:426` | |
| 22 | 🔴 | Jadwal | Tinjau pengajuan jadwal tidak memeriksa bentrok dengan pasangan lain | `modules/pengelola/pengelola.service.ts:2522` | |
| 14 | 🟡 | Pendaftaran | Nomor pendaftaran dari `count() + 1`, bisa bentrok → 500 | `modules/wali/wali.service.ts:247` | |
| 18 | 🟡 | Pendaftaran | Tidak ada endpoint perbaiki data pendaftaran | - | |
| 19 | 🟡 | Pencocokan | Skor kandidat tidak memperhitungkan jadwal yang sudah terisi | `modules/pengelola/pengelola.service.ts:2653` | |
| 21 | 🟡 | Penawaran | `POST /pengelola/penawaran` tidak mencegah penawaran ganda / tanpa tutor | `modules/pengelola/pengelola.service.ts:523` | |
| 23 | 🟡 | Jadwal tutor | Detail sesi tutor tanpa kelas, alamat, `routineId` | `modules/tutor/tutor.service.ts:422` | |
| 25 | 🟡 | Jadwal tutor | Pengajuan perubahan tutor mencatat sesi asal & tanggal berlaku yang salah | `modules/tutor/tutor.service.ts:426` | |
| 28 | 🟡 | Absensi wali | Setujui/keberatan/ulasan tidak memeriksa status presensi | `modules/wali/wali.service.ts:567` | |
| 31 | 🟡 | Presensi pengelola | Data keberatan tidak membawa nama tutor | `modules/shared/serializers.ts:45` | |
| 33 | 🟡 | Tagihan | Nomor transaksi dari `8841 + count`, `externalId` tidak unik | `modules/wali/wali.service.ts:744` | |
| 34 | 🟡 | Honor | Pembayaran honor kedua menimpa yang pertama; bukti tanpa file | `modules/pengelola/pengelola.service.ts:1368` | |
| 37 | 🟡 | Notifikasi | `kind` tidak sesuai peran; notifikasi pengingat tidak dibuat otomatis | `modules/shared/notifications.service.ts` | |
| 39 | 🟡 | Pengaturan notifikasi | `timing` tidak divalidasi; kirim ulang hanya simulasi | `modules/pengelola/pengelola.dto.ts:118` | |
| 40 | 🟡 | Dashboard | `routineId` hilang, sesi dobel, tugas tanpa atribut tampilan | `modules/wali/wali.service.ts:53` | |
| 4 | 🟡 | Format error | Penulisan `error.code` campur `UPPER_CASE` dan `snake_case` | `common/all-exceptions.filter.ts` | |
| 5 | 🟡 | Format error | Bentuk `error.details` berbeda-beda per error | `common/errors.ts` | |
| 6 | 🟡 | Format error | Pesan validasi DTO masih bahasa Inggris | `modules/**/*.dto.ts` | |
| 8 | 🟡 | Akun | Tutor bisa dibuat tanpa email, padahal password dikirim lewat email | `modules/pengelola/pengelola.dto.ts:74` | |
| 2 | 🟢 | Pendaftaran | `GET /wali/profil` duplikat `GET /wali/pendaftaran/defaults` | `modules/wali/wali.service.ts` | |
| 3 | 🟢 | Kontrak | Endpoint alias ganda (`read`/`dibaca`, `bayar`/`pembayaran`, …) | controller wali/tutor/pengelola | |
| 7 | 🟢 | Auth | Akun dinonaktifkan saat login aktif → `FORBIDDEN`, bukan `account_inactive` | `modules/auth/jwt.strategy.ts:10` | |
| 9 | 🟢 | Auth | Logout tidak mencabut token (JWT 7 hari) | `modules/auth/auth.service.ts:72` | |
| 10 | 🟢 | Lingkungan | Port Postgres tetap di `docker-compose.yml` | `docker-compose.yml:11` | |
| 11 | 🟢 | Lingkungan | `CORS_ORIGIN` default hanya port 5173 | `config/env.ts:11` | |
| 12 | 🟢 | Lingkungan | Konfigurasi `package.json#prisma` akan dihapus di Prisma 7 | `package.json` | |
| 15 | 🟢 | Pendaftaran | `GET /wali/pendaftaran/:id` tak dikenal → 200 `null`, bukan 404 | `modules/wali/wali.service.ts:304` | |
| 16 | 🟢 | Verifikasi | Urutan tab terverifikasi/ditolak memakai `updatedAt` | `modules/pengelola/pengelola.service.ts:228` | |
| 17 | 🟢 | Pendaftaran | Sapaan wali ditebak dari nama | `modules/shared/serializers.ts:326` | |
| 24 | 🟢 | Jadwal wali | `pendingRequest.tutor` kosong di detail jadwal | `modules/wali/wali.service.ts:450` | |
| 26 | 🟢 | Presensi tutor | Pilihan bulan memuat bulan yang belum berjalan; dokumentasi `students` salah | `modules/tutor/tutor.service.ts:197` | |
| 27 | 🟢 | Presensi tutor | Berkas dokumentasi tidak tertaut ke presensi (`attachmentId` kosong) | `modules/tutor/tutor.service.ts:311` | |
| 29 | 🟢 | Absensi wali | Detail sesi belum diisi tampil "Hadir"; sesi wali lain → 403 | `modules/wali/wali.service.ts:562` | |
| 30 | 🟢 | Absensi wali | Sesi tidak terlaksana tanpa `cancelReason` | `modules/shared/serializers.ts:3` | |
| 32 | 🟢 | Presensi pengelola | Endpoint keberatan: 200 untuk sesi apa pun, kode `already_filled`, data lama terbawa | `modules/pengelola/pengelola.service.ts:1064` | |
| 35 | 🟢 | Tagihan | Pembayaran manual: bukti tanpa file, tanggal pakai `createdAt`, kode error beda | `modules/pengelola/pengelola.service.ts:2102` | |
| 36 | 🟢 | Data master | Tutor baru tanpa undangan; `lessons` siswa memuat pasangan selesai | `modules/pengelola/pengelola.service.ts:1432` | |
| 38 | 🟢 | Notifikasi | Tandai dibaca ID tak dikenal tetap 200 | `modules/shared/notifications.service.ts:155` | |

## 4. Detail temuan

### 4.1 🔴 Kritis

#### #13 · Throttler `auth` berlaku untuk semua route

- **Lokasi:** `app.module.ts:19` (dua throttler bernama `default` dan `auth`), `modules/auth/auth.controller.ts:13` (`@Throttle` di login).
- **Masalah:** Throttler bernama di NestJS berlaku global. `@Throttle` di login hanya mengubah nilai untuk route itu, jadi batas `auth` (20 request / 15 menit per IP) ikut berlaku di semua endpoint. Bukti: `GET /health` mengirim header `X-RateLimit-Limit-auth: 20`.
- **Dampak:** Satu sesi pemakaian normal cepat terkena `429`. Contoh nyata saat uji: setelah tambah lalu ubah akun, `GET /pengelola/akun` membalas 429 dan layar menampilkan "Daftar akun gagal dimuat". Beranda wali saja memanggil 4 endpoint sekaligus.
- **Usulan:** Batasi throttler `auth` hanya untuk login, mis. `@SkipThrottle({ auth: true })` di controller lain, atau `skipIf` pada throttler `auth` yang hanya aktif untuk `POST /auth/login`.
- **Tambalan FE:** 429 ditampilkan sebagai "Terlalu banyak permintaan…" + tombol coba lagi. Selama uji, penghitung direset manual: `docker exec pintara-redis sh -c "redis-cli --scan --pattern 'throttle:*' | xargs -r redis-cli del"`.

#### #1 · Tidak ada endpoint daftar pendaftaran berjalan milik wali

- **Lokasi:** `modules/wali/wali.service.ts:304` (`registrationStatus`), `modules/wali/wali.service.ts:53` (`dashboard`).
- **Masalah:** Kartu "Pendaftaran berjalan" di Beranda wali butuh semua pendaftaran wali yang masih `menunggu_verifikasi`/`pencocokan_tutor`. Tidak ada `GET /wali/pendaftaran?status=berjalan`, dan respons `GET /wali/dashboard` juga tidak memuat data pendaftaran.
- **Dampak:** Bila wali mendaftarkan dua siswa berturut-turut, hanya yang terbaru yang tampil di Beranda.
- **Usulan:** Tambah `GET /wali/pendaftaran?status=berjalan` → `Registration[]` (bentuk sama dengan `registration` di `GET /wali/pendaftaran/terbaru`, terbaru dulu), **atau** field `ongoingRegistrations` di `GET /wali/dashboard`.
- **Tambalan FE:** `ongoingRegistrationsQuery` (`features/pendaftaran/api/pendaftaran.ts`) memakai `GET /wali/pendaftaran/terbaru`. Tampilan kartu sudah mendukung banyak baris; setelah endpoint ada, cukup ganti `queryFn`.

#### #20 · Tidak ada endpoint untuk melepas tutor terpilih

- **Lokasi:** `modules/pengelola/pengelola.service.ts:426` (`selectTutor`), `:523` (`sendOffer`).
- **Masalah:** Satu-satunya yang mengosongkan `matchedTutorId` adalah `POST /pengelola/penawaran/:id/ditolak`, yang butuh penawaran sudah terkirim.
- **Dampak:** Saat `POST /pengelola/penawaran` membalas `409 tutor_unavailable` (slot tutor bentrok), siswa terjebak dengan tutor itu dan tidak bisa dicocokkan ulang.
- **Usulan:** Tambah `DELETE /pengelola/pencocokan/:id` (hanya bila belum ada penawaran aktif) yang mengosongkan `matchedTutorId`/`matchedAt`. Opsional: masukkan tutor itu ke `declinedTutorIds`.
- **Tambalan FE:** Tombol "Pilih Tutor Lain" menampilkan toast "Memilih tutor lain belum didukung server" (`features/penawaran/api/penawaran.ts`).

#### #22 · Tinjau pengajuan jadwal tidak memeriksa bentrok dengan pasangan lain

- **Lokasi:** `modules/pengelola/pengelola.service.ts:2522` (`buildChangeReview`, dipakai `GET`/`POST /pengelola/pengajuan-jadwal/:id` di `:855` dan `:880`); bandingkan dengan `findScheduleConflict` di `:2453`.
- **Masalah:** `buildChangeReview` hanya memeriksa bentrok antarsesi **di pasangan yang sama**, tidak memeriksa jadwal tutor/siswa di pasangan lain (berbeda dengan `PUT /pengelola/jadwal`). Terbukti: pengajuan pindah ke Sabtu 11.00 dibalas `conflict: null`, padahal Kak Laila sudah mengajar siswa lain Sabtu 11.00–12.30.
- **Dampak:** Pengelola bisa menyetujui perubahan yang membuat tutor atau siswa punya dua les di jam yang sama. Banner bentrok di layar Tinjau Pengajuan tidak pernah muncul.
- **Usulan:** Pakai `findScheduleConflict({ pairId, tutor, student }, [...remaining, toSession])` di `buildChangeReview`, lalu set `index: 0`.

### 4.2 🟡 Penting

#### #14 · Nomor pendaftaran bisa bentrok

- **Lokasi:** `modules/wali/wali.service.ts:247` (`registration.count() + 1`).
- **Masalah:** Kolom `number` `@unique`, dan seed sudah memakai `REG-2026-0100`–`0104`. Pendaftaran baru di data demo mendapat `REG-2026-0011` dst. Saat jumlah baris mencapai 99, nomor berikutnya bentrok dengan seed → `500`. Dua submit bersamaan juga bisa mendapat nomor sama.
- **Dampak:** Submit pendaftaran gagal dengan "Terjadi kendala pada server".
- **Usulan:** Sequence/kolom autoincrement, atau nomor terbesar tahun berjalan + 1 di dalam transaksi dengan retry saat `P2002`.

#### #18 · Tidak ada endpoint perbaiki data pendaftaran

- **Masalah:** Menu ⋯ "Perbaiki data" di detail pendaftaran pengelola (`/pengelola/pendaftaran/:id/ubah`) tidak punya endpoint (tidak ada `PUT /pengelola/pendaftaran/:id`).
- **Dampak:** Pengelola tidak bisa memperbaiki data pendaftaran sebelum verifikasi, padahal layar menyarankannya. Layar FE masih placeholder.
- **Usulan:** Tambah `PUT /pengelola/pendaftaran/:id` (hanya saat `menunggu_verifikasi`), atau sepakati untuk menyembunyikan menu itu.

#### #19 · Skor kandidat tidak memperhitungkan jadwal yang sudah terisi

- **Lokasi:** `modules/pengelola/pengelola.service.ts:2653` (`evaluateTutor`).
- **Masalah:** Hanya mencocokkan hari/jam **ketersediaan** tutor; `pairs` aktif diambil tapi tidak dipakai. Contoh: Kak Budi ditandai "Tersedia Jumat, 16.00" padahal sudah mengajar Aisyah Rabu & Jumat 16.00. Bentrok baru ketahuan di draf penawaran.
- **Dampak:** Pengelola memilih tutor yang ternyata bentrok, lalu terjebak (lihat #20).
- **Usulan:** Tandai kriteria hari dengan `met: false` bila slot sudah terisi, mis. label "Jumat 16.00 sudah terisi".

#### #21 · `POST /pengelola/penawaran` tidak mencegah penawaran ganda

- **Lokasi:** `modules/pengelola/pengelola.service.ts:523` (`sendOffer`); pemeriksaan yang benar ada di `offerDraft` (`:494`).
- **Masalah:** Tidak memeriksa penawaran aktif maupun `no_match`. Terbukti: kirim dua kali untuk siswa yang sama → dua penawaran `menunggu_konfirmasi` (200), padahal `docs/API.md` menjanjikan `409 already_sent`. Tanpa tutor terpilih, Prisma dipanggil dengan `id: null` → `500`.
- **Dampak:** Klik ganda atau dua pengelola bersamaan membuat penawaran ganda ke tutor yang sama.
- **Usulan:** Jalankan pemeriksaan yang sama dengan `offerDraft` (status, `matchedTutorId`, penawaran aktif → `409 already_sent` + `details.offerId`) di awal `sendOffer`.

#### #23 · Detail sesi tutor tanpa kelas, alamat, dan `routineId`

- **Lokasi:** `modules/tutor/tutor.service.ts:422` (`scheduleSession`).
- **Masalah:** `GET /tutor/jadwal/:id` memakai ulang bentuk detail presensi: `student` hanya `{ name, parentName, parentSalutation }`, tanpa `grade`, `address`, `shortAddress`, `routineId` (yang ada di item `GET /tutor/jadwal`).
- **Usulan:** Tambahkan field tersebut, sama dengan item daftar.
- **Tambalan FE:** `getTutorScheduleSession` (`features/jadwal/api/jadwal-tutor.ts`) memanggil `GET /tutor/jadwal?minggu=` lagi untuk melengkapi field yang hilang (1 request tambahan).

#### #25 · Pengajuan perubahan jadwal dari tutor mencatat data yang salah

- **Lokasi:** `modules/tutor/tutor.service.ts:426` (`submitChange`); bandingkan dengan `modules/wali/wali.service.ts:456`.
- **Masalah:** (a) `routineId` diartikan sebagai **ID pasangan**, lalu sesi asal selalu diambil dari mapel pertama pasangan, jadi tutor tidak bisa memilih sesi mana yang dipindah (Rizky: IPA Selasa tercatat sebagai Matematika Sabtu). (b) `effectiveDate` dihitung dari hari **tujuan**, berbeda dengan wali (dari sesi asal berikutnya); terlihat "Berlaku: Sesi Senin, 2 Des" padahal 2 Des hari Rabu. (c) Tidak ada pengecekan pengajuan terbuka ganda (sama seperti wali).
- **Dampak:** Untuk pasangan dengan lebih dari satu sesi per minggu, pengajuan tutor mencatat sesi asal yang salah.
- **Usulan:** Terima `routineId` = ID `PairSession` (seperti wali, dan kirim `routineId` itu di item `GET /tutor/jadwal`), hitung `effectiveDate` dengan `nextSessionFor(pairSession.dayOfWeek, pairSession.startTime)`, tolak bila sudah ada pengajuan terbuka untuk sesi itu.

#### #28 · Aksi wali atas presensi tidak memeriksa status

- **Lokasi:** `modules/wali/wali.service.ts:567` (`approveSession`), `:585` (`objection`), `:636` (`reviewSession`).
- **Masalah:** Hanya menolak bila presensi belum diisi tutor. Presensi berstatus keberatan bisa disetujui lagi, keberatan bisa diajukan atas presensi yang sudah divalidasi/final, dan ulasan bisa dikirim berulang (menimpa) atau untuk sesi yang belum disetujui.
- **Dampak:** FE menyembunyikan tombol sesuai status, tapi dua tab/perangkat atau request langsung tetap bisa mengubah status diam-diam, termasuk presensi yang sedang ditinjau pengelola.
- **Usulan:** `409 already_processed` bila status bukan `belum_divalidasi` (setujui/keberatan) atau bukan `sudah_divalidasi` / ulasan sudah ada (ulasan), seperti pola verifikasi pendaftaran.

#### #31 · Data keberatan tidak membawa nama tutor

- **Lokasi:** `modules/shared/serializers.ts:45` (`serializeTutorSession`), dipakai `GET /pengelola/presensi` (`objections`) dan `GET/POST /pengelola/presensi/:id/keberatan`.
- **Masalah:** Untuk tutor sendiri tidak masalah, tapi pengelola melihat presensi semua tutor.
- **Dampak:** Judul keberatan hanya "Matematika · Aisyah", kartu data tutor menulis "Diisi tutor".
- **Usulan:** Tambahkan `tutor: { name }` (dari `pair.tutor.user.name`), minimal di endpoint pengelola.
- **Tambalan FE:** Tipe FE sudah punya `tutor?: { name }` opsional; nama langsung tampil begitu BE mengirimnya.

#### #33 · Nomor transaksi pembayaran bisa ganda

- **Lokasi:** `modules/wali/wali.service.ts:744` (`createPayment`), `prisma/schema.prisma` (`PaymentTransaction.externalId`).
- **Masalah:** Nomor dibentuk dari `8841 + jumlah seluruh PaymentTransaction` (bukan per hari, tanpa transaksi DB), dan `externalId` tidak `@unique`. `GET /wali/pembayaran/:trxId` memakai `findFirst`, jadi nomor ganda mengembalikan transaksi yang salah.
- **Dampak:** Halaman hasil pembayaran (`?trx=`) dan riwayat bisa menampilkan transaksi lain.
- **Usulan:** Nomor dari sequence/ID unik atau dalam transaksi, plus `@unique` pada `externalId`.

#### #34 · Pembayaran honor bertahap menimpa riwayat

- **Lokasi:** `modules/pengelola/pengelola.service.ts:1368` (`honorPayment.upsert`), `:1245` (`honorLine.deleteMany` di `calculateHonor`).
- **Masalah:** Satu `HonorPayment` per honor dengan `upsert`: pembayaran kedua menimpa nominal, tanggal, metode, dan bukti yang pertama. `proofFileId` tidak diisi (hanya `proofName`/`proofSize`), sehingga berkas bukti tertinggal tanpa referensi di `uploads/`. `POST /pengelola/honor/hitung` juga menghapus lalu membuat ulang semua `HonorLine`.
- **Dampak:** Riwayat cicilan honor hilang; bukti tidak bisa dibuka dari aplikasi.
- **Usulan:** Satu baris per pembayaran (atau tabel riwayat), isi `proofFileId` dan kembalikan URL bukti, terima `amount` per pembayaran.
- **Tambalan FE:** FE mengirim `amount` kumulatif (sudah dibayar + pembayaran baru) agar total tetap benar. **Bila diubah menjadi per pembayaran, FE perlu disesuaikan bersamaan.**

#### #37 · Notifikasi: `kind` tidak sesuai peran, pengingat tidak dibuat otomatis

- **Lokasi:** `modules/shared/notifications.service.ts`, pemanggil `notifications.create`/`notifyRole` di service wali/tutor/pengelola, `prisma/seed.ts` (±baris 397).
- **Masalah:** (a) `kind` tidak selalu sesuai daftar jenis peran penerima: seed memberi tutor `validasi` dan pengelola `les`; penawaran baru ke tutor dikirim sebagai `pengingat`. (b) Notifikasi yang dulu dihitung FE tidak dibuat BE: "Isi presensi yang terlewat" & "Pengingat jadwal" (tutor), "N sesi perlu divalidasi" (wali; hanya dari seed atau saat tutor mengisi presensi), "N notifikasi gagal terkirim" (pengelola). (c) Notifikasi tidak ikut berubah saat sumbernya selesai (tagihan sudah lunas tetap "belum lunas").
- **Dampak:** Tutor tidak lagi diingatkan presensi yang terlewat atau jadwal yang akan dimulai.
- **Usulan:** (a) Samakan `kind` dengan daftar per peran (lihat komentar `NotificationKind` di `notifications.service.ts`); penawaran ke tutor sebaiknya jenis tersendiri. (b) Job terjadwal yang membuat notifikasi pengingat & presensi terlewat sesuai Pengaturan Notifikasi. (c) Opsional: tandai dibaca/hapus notifikasi terkait saat aksinya selesai.
- **Tambalan FE:** `kind` yang tidak dikenal ditampilkan dengan ikon lonceng.

#### #39 · Pengaturan & riwayat notifikasi

- **Lokasi:** `modules/pengelola/pengelola.dto.ts:118` (`SettingInputDto`), `modules/pengelola/pengelola.service.ts:2263` (`resendNotification`), `:2294` (`resendAllNotifications`).
- **Masalah:** (a) `timing` hanya `@IsObject()`, jadi bentuk apa pun diterima (mis. `{ kind: "sebelum_sesi" }` tanpa `hoursBefore`) dan disimpan. (b) Kirim ulang hanya mengubah status log menjadi `terkirim` tanpa benar-benar mengirim pesan; status `gagal` awal pun hanya dari seed. (c) Kirim ulang semua mengabaikan `status` di body dan menyaring periode dari `sentAt`, sedangkan daftar memakai `resentAt ?? sentAt`.
- **Dampak:** (a) Ringkasan waktu di layar menjadi kosong/`undefined jam`. (b) Riwayat bisa menampilkan "Terkirim" padahal tidak ada pesan terkirim.
- **Usulan:** (a) DTO bertingkat per `kind` (`hoursBefore` 1–72, `time` HH.mm, `daysAfter`/`maxRepeat` ≥ 1). (b) Sambungkan ke penyedia pesan, atau dokumentasikan bahwa pengiriman masih simulasi. (c) Samakan dasar periode dan hapus `status` dari `ResendAllDto`.

#### #40 · Dashboard: `routineId` hilang, sesi dobel, tugas tanpa atribut tampilan

- **Lokasi:** `modules/wali/wali.service.ts:53`, `modules/tutor/tutor.service.ts:45`, `modules/pengelola/pengelola.service.ts:96`; helper `findRoutineId` sudah ada di `modules/wali/wali.service.ts:839`.
- **Masalah:** (a) `GET /wali/dashboard` tidak mengirim `routineId` di `nextSession` & `weekSchedule`. (b) `weekSchedule` (wali) dan `upcoming` (tutor) ikut memuat les berikutnya yang sudah ada di `nextSession`. (c) Tugas "Perlu tindakan" tidak membawa `actionLabel`/`primary`/`urgent`/`highlight`, dan jumlah lewat jatuh tempo ditulis di dalam `description` (termasuk "· 0 lewat jatuh tempo"). (d) Dashboard pengelola menghitung sesi hari ini dari semua pasangan, termasuk yang tidak aktif.
- **Dampak:** (a) Les berikutnya di luar 7 hari tidak punya tautan "Ajukan perubahan". (b) Sesi tampil dua kali. (c) FE harus mengurai teks deskripsi.
- **Usulan:** (a) `routineId: findRoutineId(lesson, pairs)` di kedua daftar. (b) Kecualikan `nextSession` dari `weekSchedule`/`upcoming`. (c) Kirim `highlight` & `urgent` (opsional `actionLabel`) dan jangan tulis jumlah 0. (d) Filter `pair.status = 'aktif'` dan sesi tidak dibatalkan.
- **Tambalan FE:** `features/dashboard/api/tasks.ts` (`presentTasks`: label dari `id` tugas, urai "· N lewat jatuh tempo"), `wali-dashboard.ts` (1 request tambahan ke `GET /wali/jadwal` untuk `routineId`, buang sesi dobel), `tutor-dashboard.ts` (buang sesi dobel).

#### #4 · Penulisan `error.code` tidak seragam

- **Lokasi:** `common/all-exceptions.filter.ts` (kode umum), `common/errors.ts` (kode fitur).
- **Masalah:** Error umum `UPPER_CASE` (`NOT_FOUND`, `VALIDATION_ERROR`, `FORBIDDEN`), error fitur `snake_case` (`invalid_credentials`, `active_schedule`, …).
- **Usulan:** Sepakati satu gaya; paling mudah semua `snake_case` karena kode fitur sudah dipakai FE (bagian 5). **Mohon kabari FE sebelum mengubah kode yang sudah tercantum di bagian 5.**

#### #5 · Bentuk `error.details` berbeda-beda

- **Masalah:** Validasi DTO berupa `[{ field, message }]`, error lain objek bebas (`{ schedules }`, `{ variables }`, `{ conflict }`, `{ offerId }`, `{ reason }`, …).
- **Dampak:** FE hanya bisa membaca bentuk daftar sebagai error per field; bentuk lain ditangani khusus per layar.
- **Usulan:** Dokumentasikan bentuk `details` per kode error di `docs/API.md` (bagian 5 bisa jadi titik awal). Validasi template notifikasi sebaiknya `[{ field: "template", message }]`.

#### #6 · Pesan validasi DTO masih bahasa Inggris

- **Masalah:** Mis. `"identifier must be longer than or equal to 1 characters"`.
- **Dampak:** Bila sampai ke pengguna, bahasa bercampur.
- **Usulan:** Opsi `message` berbahasa Indonesia di setiap decorator DTO, atau `exceptionFactory` global.

#### #8 · Tutor bisa dibuat tanpa email

- **Lokasi:** `modules/pengelola/pengelola.dto.ts:74` (`TutorInputDto`), `modules/pengelola/pengelola.service.ts:1432` (`createTutor`).
- **Masalah:** BE tetap membuat akun login (username dari nama) dengan password sementara yang "dikirim ke email".
- **Dampak:** Tutor tanpa email tidak pernah menerima password sementara dan tidak bisa login.
- **Usulan:** Jadikan `email` wajib (seperti `AccountInputDto`), atau kirim password sementara lewat WhatsApp.

### 4.3 🟢 Kecil

#### #2 · `GET /wali/profil` duplikat

Respons dan implementasinya identik dengan `GET /wali/pendaftaran/defaults` (yang dipakai FE). **Usulan:** hapus atau jadikan alias.

#### #3 · Endpoint alias ganda

`notifikasi/:id/read` = `notifikasi/:id/dibaca` dan `notifikasi/read-all` = `notifikasi/dibaca-semua` (ketiga peran), `wali/tagihan/:id/bayar` = `wali/tagihan/:id/pembayaran`, `wali/jadwal/:id` = `wali/jadwal/rutin/:id`. FE memakai `dibaca`, `dibaca-semua`, `bayar`, `wali/jadwal/:id`. **Usulan:** sepakati satu path kanonik per aksi; bila alias dihapus, pertahankan yang dipakai FE.

#### #7 · Akun dinonaktifkan saat login aktif

`modules/auth/jwt.strategy.ts:10` menolak dengan `403 FORBIDDEN`, sedangkan login memakai `account_inactive`. FE tidak bisa membedakan "akun dinonaktifkan" dari "tidak punya akses". **Usulan:** pakai `account_inactive` juga di `JwtStrategy` supaya FE bisa langsung logout dan menampilkan banner.

#### #9 · Logout tidak mencabut token

`modules/auth/auth.service.ts:72`: JWT tetap sah sampai kedaluwarsa (`JWT_EXPIRES_IN=7d`), belum ada refresh token. FE hanya menghapus token di localStorage. **Usulan:** untuk tahap tugas mungkin cukup; bila perlu, blacklist token di Redis saat logout atau token pendek + refresh token.

#### #10 · Port Postgres tetap di `docker-compose.yml`

Di laptop yang juga punya PostgreSQL Windows, Prisma tersambung ke Postgres yang salah (`P1000`). **Usulan:** `"${POSTGRES_PORT:-5432}:5432"` + `POSTGRES_PORT` di `.env.example`. Perubahan ini sudah dicoba di salinan repo BE milik tim FE (tidak di-commit) dan berjalan baik.

#### #11 · `CORS_ORIGIN` default hanya port 5173

`config/env.ts:11`. Bila 5173 terpakai, Vite pindah ke 5174 dan semua request diblokir CORS (terlihat seperti BE mati). **Usulan:** `.env.example`: `CORS_ORIGIN=http://localhost:5173,http://localhost:5174`.

#### #12 · Peringatan Prisma 7

Konfigurasi `package.json#prisma` akan dihapus di Prisma 7. **Usulan:** pindahkan konfigurasi seed ke `prisma.config.ts` sebelum naik versi.

#### #15 · `GET /wali/pendaftaran/:id` tak dikenal → 200

ID tidak ada / milik wali lain dibalas `200 { registration: null }`. FE menampilkan "Belum ada pendaftaran", masih bisa diterima. **Usulan (opsional):** `404` bila `id` diberikan tetapi tidak ditemukan.

#### #16 · Urutan tab terverifikasi/ditolak

`modules/pengelola/pengelola.service.ts:228`: diurutkan `updatedAt desc`; data seed punya `updatedAt` sama, jadi urutan acak padahal layar menulis "Diurutkan dari yang terbaru". **Usulan:** `verifiedAt desc` / `rejectedAt desc`.

#### #17 · Sapaan wali ditebak dari nama

`guessSalutation` (`modules/shared/serializers.ts:326`, dipanggil `modules/wali/wali.service.ts:260`): "Yuni Lestari" ditebak "Bapak", sehingga template penolakan menyapa salah. **Usulan:** ambil dari profil wali (seed sudah punya `salutation`) atau tambah field sapaan di form.

#### #24 · `pendingRequest.tutor` kosong di detail jadwal wali

`modules/wali/wali.service.ts:450`: `{ name: "", shortName: "" }` karena relasi tutor tidak di-include (di `GET /wali/jadwal` terisi). Belum terlihat di layar. **Usulan:** include relasi tutor.

#### #26 · Pilihan bulan presensi tutor

`modules/tutor/tutor.service.ts:197` dan `:251`: `months` diisi dari semua sesi termasuk yang dijadwalkan ke depan, jadi bulan depan (selalu kosong) ikut muncul. `docs/API.md` juga menulis `students` di riwayat sebagai `{ id, name }`, padahal BE mengirim array nama dan `siswa` difilter per nama. **Usulan:** batasi `months` ≤ bulan berjalan; perbarui dokumentasi (`students: string[]`, `siswa=<nama>`).

#### #27 · Berkas dokumentasi tidak tertaut ke presensi

`modules/tutor/tutor.service.ts:311` (`submitAttendance`) hanya menyimpan `attachmentName`/`attachmentSize`; `attachmentId` (FK ke `File` hasil `POST /tutor/dokumentasi`) tidak diisi. Berkas tidak bisa dibuka dan file yatim menumpuk. **Usulan:** terima `attachment.url` atau `attachmentId` di `AttendanceDto` (FE bisa mengirim hasil unggah `{ name, size, url }`).

#### #29 · Detail sesi wali yang belum diisi tutor

`modules/wali/wali.service.ts:562`: sesi tanpa presensi tetap 200 dengan nilai default (`belum_divalidasi`, tutor & siswa "Hadir"), sehingga lewat URL langsung tombol "Setujui Kehadiran" muncul lalu gagal 400. Sesi milik wali lain dibalas `403` (bukan `404`), sehingga keberadaan ID terbuka. **Usulan:** `404` (atau `filled: false`) untuk sesi tanpa presensi; samakan sesi milik orang lain menjadi `404`. **Tambalan FE:** 403 diperlakukan seperti 404.

#### #30 · Sesi tidak terlaksana tanpa `cancelReason`

`GET /wali/riwayat-les` menghitung `cancelled` dari `held = false`, tetapi `serializeAttendanceSession` (`modules/shared/serializers.ts:3`) hanya menandai batal lewat `cancelReason`. Seed punya presensi `held = false` tanpa `cancelReason` (Fikri, 15 Okt), sehingga ringkasan "1 tidak terlaksana" tapi kartunya "Sudah Divalidasi". **Usulan:** seed: isi `cancelReason`; serializer: `cancelReason ?? "Tidak terlaksana"` bila `held === false`.

#### #32 · Endpoint keberatan pengelola

`modules/pengelola/pengelola.service.ts:1064` dan `:1081`: (a) `GET /pengelola/presensi/:id/keberatan` membalas 200 untuk sesi apa pun, termasuk yang tidak pernah dikeberatkan (`record: null`); (b) `POST` yang sudah ditinjau membalas `409 already_filled` (kode milik "presensi sudah diisi" tutor); (c) `objectionCorrected`/`objectionNote` tidak dikosongkan saat wali mengajukan keberatan baru, sehingga hasil tinjauan lama ikut terkirim. **Usulan:** (a) `404` bila sesi tidak punya keberatan; (b) kode khusus mis. `already_reviewed` (kabari FE); (c) kosongkan kolom tinjauan di `POST /wali/presensi/:id/keberatan`.

#### #35 · Pencatatan pembayaran tagihan manual

`modules/pengelola/pengelola.service.ts:2102` (`recordManualPayment`) dan `modules/shared/pengelola.serializers.ts:185` (`serializeBillPayment`): bukti hanya JSON `{ name, size }` tanpa file; riwayat memakai `createdAt`, bukan `paidAt` yang diisi pengelola; nominal tidak valid dibalas `422`, sedangkan `POST /wali/tagihan/:id/bayar` membalas `400` untuk kasus sama. **Usulan:** terima file multipart `proof` seperti endpoint honor; tampilkan `paidAt ?? createdAt`; samakan kode error.

#### #36 · Data master: undangan & jumlah jadwal siswa

(a) `POST /pengelola/tutor` (`modules/pengelola/pengelola.service.ts:1432`) membuat akun dengan password sementara tetapi tidak mengirim undangan; toast FE "Undangan login dikirim ke …" jadi tidak sesuai kenyataan. (b) `GET /pengelola/siswa/:id` (`:1574`) mengisi `lessons` dari sesi **semua** pasangan termasuk yang selesai, sedangkan `PATCH /pengelola/siswa/:id/status` (`:1591`) hanya menghitung pasangan aktif; FE memakai `lessons.length` untuk pemeriksaan awal, sehingga siswa dengan pasangan lama bisa terblokir di UI. **Usulan:** (a) kirim undangan/notifikasi, atau sepakati teks toast FE diubah; (b) kirim hanya sesi pasangan aktif atau tambahkan `activeSchedules` seperti profil tutor.

#### #38 · Tandai dibaca ID tak dikenal tetap 200

`modules/shared/notifications.service.ts:155`: `updateMany` selalu membalas `200 { ok: true }`, termasuk ID yang tidak ada atau milik pengguna lain. Tidak berdampak di UI. **Usulan (opsional):** `404` bila tidak ada baris milik pengguna dengan ID tersebut.

## 5. Kontrak yang sudah dipakai FE

Mohon tidak diubah tanpa koordinasi (atau ubah bersama dengan perbaikan temuan terkait).

**Umum**

- Base URL tanpa prefix (lokal `http://localhost:4000`); `Authorization: Bearer <token>` untuk semua endpoint kecuali `POST /auth/login` dan `GET /health`.
- Sukses: objek/array langsung, tanpa pembungkus `data`.
- Error: `{ "error": { "code", "message", "details"? } }`. FE memetakan status HTTP ke jenis error (400, 401, 403, 404, 409, 422, 429, 5xx) dan menampilkan `message` dari BE di toast/layar. Untuk 429 dan 5xx FE memakai pesan sendiri.
- 422 dengan `details: [{ field, message }]` dipetakan ke field form.
- Tanggal ISO-8601 UTC; FE mengubah otomatis menjadi `Date`.

**Kode error yang dibaca FE**

| Kode | HTTP | Endpoint | `details` yang dibaca | Lokasi BE |
| --- | --- | --- | --- | --- |
| `invalid_credentials` | 401 | `POST /auth/login` | - | `modules/auth/auth.service.ts:27` |
| `account_inactive` | 403 | `POST /auth/login` | - | `modules/auth/auth.service.ts:30` |
| `already_registered` | 409 | `POST /wali/pendaftaran` | `registrationId` | `modules/wali/wali.service.ts:210` |
| `already_processed` | 409 | `POST /pengelola/pendaftaran/:id/verifikasi`, `/tolak`, `POST /pengelola/pencocokan/:id`, `POST /pengelola/pengajuan-jadwal/:id` | - | `modules/pengelola/pengelola.service.ts:291`, `:351`, `:433`, `:876` |
| `no_match` | 409 | `GET /pengelola/penawaran/draf/:registrationId` | - | `modules/pengelola/pengelola.service.ts:502` |
| `already_sent` | 409 | `GET /pengelola/penawaran/draf/:registrationId` | `offerId` | `modules/pengelola/pengelola.service.ts:515` |
| `tutor_unavailable` | 409 | `POST /pengelola/penawaran` | - | `modules/pengelola/pengelola.service.ts:532` |
| `already_answered` | 409 | `POST /pengelola/penawaran/:id/diterima`, `/ditolak` | - | `modules/pengelola/pengelola.service.ts:2402` |
| `schedule_conflict` | 409 | `PUT /pengelola/jadwal`, `POST /pengelola/pengajuan-jadwal/:id` | `conflict` | `modules/pengelola/pengelola.service.ts:726`, `:883` |
| `already_filled` | 409 | `POST /tutor/presensi/:id`, `POST /pengelola/presensi/:id/keberatan` (#32) | - | `modules/tutor/tutor.service.ts:322`, `modules/pengelola/pengelola.service.ts:1101` |
| `not_started` | 400 | `POST /tutor/presensi/:id` | - | `modules/tutor/tutor.service.ts:328` |
| `duplicate_field` | 409 | `POST`/`PUT /pengelola/akun`, `POST`/`PUT /pengelola/tutor` | `field` (`email`/`username`) | `modules/pengelola/pengelola.service.ts:2345`, `:2357` |
| `active_schedule` | 409 | `PATCH /pengelola/tutor/:id/status`, `/siswa/:id/status`, `/akun/:id/status` | `schedules` | `modules/pengelola/pengelola.service.ts:1522`, `:1600`, `:1761` |
| `resend_failed` | 409 | `POST /pengelola/riwayat-notifikasi/:id/kirim-ulang` | `reason` | `modules/pengelola/pengelola.service.ts:2275` |
| (422) | 422 | `PUT /pengelola/pengaturan-notifikasi/:id` | `variables` (#5) | `modules/pengelola/pengelola.service.ts:2196` |

**Field yang sudah siap dibaca FE begitu BE menambahkannya** (tidak perlu menunggu rilis FE): `tutor.name` di sesi keberatan (#31); `routineId` di `nextSession`/`weekSchedule` dashboard wali dan `highlight`/`urgent`/`actionLabel` di tugas dashboard (#40); `student.grade`, `address`, `routineId` di `GET /tutor/jadwal/:id` (#23). Endpoint baru (#1, #18, #20) dan perubahan kontrak (#25, #32b, #34) butuh penyesuaian FE.

## Lampiran A. Status endpoint per peran

Kolom **File FE** relatif terhadap `pintara-frontend/src/features/`; berguna untuk melihat layar mana yang terdampak bila sebuah endpoint diubah.

| Status | Arti | Jumlah |
| --- | --- | --- |
| ✅ | Terhubung ke BE (mock sudah dihapus) | 102 |
| ⬜ | Belum, fungsi FE masih memakai data mock | 0 |
| ➖ | Tidak perlu disambungkan (alias, duplikat, kanonik dari alias yang dipakai FE, atau cek server) | 10 |
| | **Total endpoint BE** | **112** |

Endpoint ➖: `GET /health`, `GET /wali/profil`, `GET /wali/jadwal/rutin/:id`, `POST /wali/tagihan/:id/pembayaran`, dan alias `notifikasi/:id/read` + `notifikasi/read-all` untuk ketiga peran (6).

### Auth

| Method | Endpoint | Status | File FE | Catatan |
| --- | --- | --- | --- | --- |
| POST | `/auth/login` | ✅ | `auth/api/login.ts` | token disimpan + cache sesi diisi |
| GET | `/auth/me` | ✅ | `auth/api/session.ts` | dipakai `requireRole` / `redirectIfAuthenticated` di `src/app/auth-guards.ts` |
| POST | `/auth/logout` | ✅ | `akun/api/akun.ts` | BE stateless; FE selalu menghapus token |

### Health

| Method | Endpoint | Status | File FE | Catatan |
| --- | --- | --- | --- | --- |
| GET | `/health` | ➖ | - | cek server, tidak dipakai UI |

### Wali (`/wali/*`)

| Method | Endpoint | Status | File FE | Catatan |
| --- | --- | --- | --- | --- |
| GET | `/wali/dashboard` | ✅ | `dashboard/api/wali-dashboard.ts` | `getWaliDashboard` (temuan #40) |
| GET | `/wali/profil` | ➖ | - | duplikat `/wali/pendaftaran/defaults` (temuan #2) |
| GET | `/wali/akun` | ✅ | `akun/api/akun.ts` | `getWaliAccount` |
| GET | `/wali/pendaftaran/defaults` | ✅ | `pendaftaran/api/pendaftaran.ts` | `getPendaftaranDefaults` (isian awal nama & WhatsApp wali) |
| POST | `/wali/pendaftaran` | ✅ | `pendaftaran/api/pendaftaran.ts` | `submitPendaftaran`; 409 `already_registered` (`details.registrationId`) → banner "Siswa sudah terdaftar"; 422 → `applyFieldErrors` + pindah ke langkah field tsb. |
| GET | `/wali/pendaftaran/terbaru` | ✅ | `pendaftaran/api/pendaftaran.ts` | `getRegistrationStatus()`; `registration: null` → tampilan kosong. Juga dipakai `ongoingRegistrationsQuery` (kartu "Pendaftaran berjalan" di Beranda, temuan #1) |
| GET | `/wali/pendaftaran/:id` | ✅ | `pendaftaran/api/pendaftaran.ts` | `getRegistrationStatus(id)`; ID tak dikenal → `registration: null` (temuan #15) |
| GET | `/wali/jadwal` | ✅ | `jadwal/api/jadwal.ts` | `getWaliSchedule` |
| GET | `/wali/jadwal/rutin/:id` | ➖ | - | kanonik dari alias `GET /wali/jadwal/:id` yang dipakai FE |
| GET | `/wali/jadwal/:id` | ✅ | `jadwal/api/jadwal.ts` | `getRoutine`; alias dari `/wali/jadwal/rutin/:id` |
| POST | `/wali/pengajuan-jadwal` | ✅ | `jadwal/api/jadwal.ts` | `submitScheduleChange` |
| GET | `/wali/pengajuan-jadwal/:id` | ✅ | `jadwal/api/jadwal.ts` | `getChangeRequest` |
| GET | `/wali/presensi` | ✅ | `absensi/api/absensi.ts` | `getAttendance` |
| GET | `/wali/presensi/:id` | ✅ | `absensi/api/absensi.ts` | `getSession` |
| POST | `/wali/presensi/:id/setujui` | ✅ | `absensi/api/absensi.ts` | `approveSession` |
| POST | `/wali/presensi/:id/keberatan` | ✅ | `absensi/api/absensi.ts` | `submitObjection` |
| POST | `/wali/presensi/:id/ulasan` | ✅ | `absensi/api/absensi.ts` | `submitReview` |
| GET | `/wali/riwayat-les` | ✅ | `absensi/api/absensi.ts` | `getLessonHistory` |
| GET | `/wali/tagihan` | ✅ | `tagihan/api/tagihan.ts` | `getBills` |
| GET | `/wali/tagihan/:id` | ✅ | `tagihan/api/tagihan.ts` | `getBill` |
| POST | `/wali/tagihan/:id/pembayaran` | ➖ | - | kanonik dari alias `/bayar` yang dipakai FE |
| POST | `/wali/tagihan/:id/bayar` | ✅ | `tagihan/api/tagihan.ts` | `createPayment`; alias; body `{ nominal, simulateFailure? }` |
| GET | `/wali/pembayaran` | ✅ | `tagihan/api/tagihan.ts` | `getPayments` |
| GET | `/wali/pembayaran/:trxId` | ✅ | `tagihan/api/tagihan.ts` | `getPaymentResult` |
| GET | `/wali/notifikasi` | ✅ | `notifikasi/api/notifikasi.ts` | `getNotifications` |
| POST | `/wali/notifikasi/:id/read` | ➖ | - | alias bahasa Inggris dari `dibaca`/`dibaca-semua` |
| POST | `/wali/notifikasi/read-all` | ➖ | - | alias bahasa Inggris dari `dibaca`/`dibaca-semua` |
| POST | `/wali/notifikasi/:id/dibaca` | ✅ | `notifikasi/api/notifikasi.ts` | `markRead` (temuan #38) |
| POST | `/wali/notifikasi/dibaca-semua` | ✅ | `notifikasi/api/notifikasi.ts` | `markAllRead` |

### Tutor (`/tutor/*`)

| Method | Endpoint | Status | File FE | Catatan |
| --- | --- | --- | --- | --- |
| GET | `/tutor/dashboard` | ✅ | `dashboard/api/tutor-dashboard.ts` | `getTutorDashboard` (temuan #40) |
| GET | `/tutor/akun` | ✅ | `akun/api/akun.ts` | `getTutorAccount` |
| GET | `/tutor/presensi` | ✅ | `presensi/api/presensi.ts` | `getTutorSessions` |
| GET | `/tutor/presensi/status` | ✅ | `presensi/api/presensi.ts` | `getAttendanceStatus` |
| GET | `/tutor/presensi/:id` | ✅ | `presensi/api/presensi.ts` | `getTutorSession` |
| POST | `/tutor/presensi/:id` | ✅ | `presensi/api/presensi.ts` | `submitAttendance`; 409 `already_filled`, 400 `not_started` |
| POST | `/tutor/dokumentasi` | ✅ | `presensi/api/presensi.ts` | `uploadDocumentation`; multipart, field `file` |
| GET | `/tutor/riwayat` | ✅ | `presensi/api/presensi.ts` | `getTutorHistory` |
| GET | `/tutor/jadwal` | ✅ | `jadwal/api/jadwal-tutor.ts` | `getTutorSchedule` |
| GET | `/tutor/jadwal/:id` | ✅ | `jadwal/api/jadwal-tutor.ts` | `getTutorScheduleSession` (temuan #23) |
| POST | `/tutor/pengajuan-jadwal` | ✅ | `jadwal/api/jadwal-tutor.ts` | `submitTutorScheduleChange` (layar baru, temuan #25) |
| GET | `/tutor/notifikasi` | ✅ | `notifikasi/api/notifikasi-tutor.ts` | `getTutorNotifications` |
| POST | `/tutor/notifikasi/:id/dibaca` | ✅ | `notifikasi/api/notifikasi-tutor.ts` | `markTutorRead` (temuan #38) |
| POST | `/tutor/notifikasi/dibaca-semua` | ✅ | `notifikasi/api/notifikasi-tutor.ts` | `markAllTutorRead` |
| POST | `/tutor/notifikasi/:id/read` | ➖ | - | alias bahasa Inggris dari `dibaca`/`dibaca-semua` |
| POST | `/tutor/notifikasi/read-all` | ➖ | - | alias bahasa Inggris dari `dibaca`/`dibaca-semua` |

### Pengelola (`/pengelola/*`)

| Method | Endpoint | Status | File FE | Catatan |
| --- | --- | --- | --- | --- |
| GET | `/pengelola/dashboard` | ✅ | `dashboard/api/pengelola-dashboard.ts` | `getPengelolaDashboard` |
| GET | `/pengelola/lainnya` | ✅ | `akun/api/akun.ts` | `getPengelolaMenu` |
| GET | `/pengelola/pendaftaran` | ✅ | `verifikasi/api/verifikasi.ts` | `getRegistrations` |
| GET | `/pengelola/pendaftaran/:id` | ✅ | `verifikasi/api/verifikasi.ts` | `getRegistration` |
| POST | `/pengelola/pendaftaran/:id/verifikasi` | ✅ | `verifikasi/api/verifikasi.ts` | `verifyRegistration`; 409 `already_processed` |
| POST | `/pengelola/pendaftaran/:id/tolak` | ✅ | `verifikasi/api/verifikasi.ts` | `rejectRegistration`; 409 `already_processed` |
| GET | `/pengelola/pencocokan` | ✅ | `pencocokan/api/pencocokan.ts` | `getMatchingQueue` |
| GET | `/pengelola/pencocokan/:id` | ✅ | `pencocokan/api/pencocokan.ts` | `getMatchingCandidates` |
| POST | `/pengelola/pencocokan/:id` | ✅ | `pencocokan/api/pencocokan.ts` | `selectTutor`; 409 `already_processed` |
| GET | `/pengelola/penawaran` | ✅ | `penawaran/api/penawaran.ts` | `getOffers` |
| GET | `/pengelola/penawaran/draf/:registrationId` | ✅ | `penawaran/api/penawaran.ts` | `getOfferDraft`; 409 `no_match`/`already_sent` |
| POST | `/pengelola/penawaran` | ✅ | `penawaran/api/penawaran.ts` | `sendOffer`; 409 `tutor_unavailable` |
| GET | `/pengelola/penawaran/:id` | ✅ | `penawaran/api/penawaran.ts` | `getOffer` |
| POST | `/pengelola/penawaran/:id/diterima` | ✅ | `penawaran/api/penawaran.ts` | `recordAccepted`; 409 `already_answered` |
| POST | `/pengelola/penawaran/:id/ditolak` | ✅ | `penawaran/api/penawaran.ts` | `recordDeclined`; 409 `already_answered` |
| GET | `/pengelola/jadwal` | ✅ | `jadwal-les/api/jadwal-les.ts` | `getScheduleBoard` |
| GET | `/pengelola/jadwal/draf/:offerId` | ✅ | `jadwal-les/api/jadwal-les.ts` | `getScheduleDraft` |
| GET | `/pengelola/jadwal/:pairId` | ✅ | `jadwal-les/api/jadwal-les.ts` | `getPairDraft` |
| PUT | `/pengelola/jadwal` | ✅ | `jadwal-les/api/jadwal-les.ts` | `saveSchedule`; 409 `schedule_conflict` |
| GET | `/pengelola/pengajuan-jadwal/:id` | ✅ | `jadwal-les/api/jadwal-les.ts` | `getChangeReview` (layar Tinjau Pengajuan) |
| POST | `/pengelola/pengajuan-jadwal/:id` | ✅ | `jadwal-les/api/jadwal-les.ts` | `reviewChangeRequest`; 409 `schedule_conflict`/`already_processed` |
| GET | `/pengelola/presensi` | ✅ | `presensi/api/verifikasi-presensi.ts` | `getFinalOverview` |
| POST | `/pengelola/presensi/final` | ✅ | `presensi/api/verifikasi-presensi.ts` | `finalizeAttendance` |
| GET | `/pengelola/presensi/:id/keberatan` | ✅ | `presensi/api/verifikasi-presensi.ts` | `getObjection` |
| POST | `/pengelola/presensi/:id/keberatan` | ✅ | `presensi/api/verifikasi-presensi.ts` | `reviewObjection` |
| GET | `/pengelola/honor` | ✅ | `keuangan/api/honor.ts` | `getHonorRecap` |
| POST | `/pengelola/honor/hitung` | ✅ | `keuangan/api/honor.ts` | `calculateHonor` |
| GET | `/pengelola/honor/:bulan/:tutorId` | ✅ | `keuangan/api/honor.ts` | `getHonorDetail` |
| POST | `/pengelola/honor/:bulan/:tutorId/bayar` | ✅ | `keuangan/api/honor.ts` | `recordHonorPayment`; multipart, field `proof` |
| GET | `/pengelola/tutor` | ✅ | `data-master/api/data-master.ts` | `getTutors` |
| POST | `/pengelola/tutor` | ✅ | `data-master/api/data-master.ts` | `saveTutor` |
| GET | `/pengelola/tutor/:id` | ✅ | `data-master/api/data-master.ts` | `getTutor` |
| PUT | `/pengelola/tutor/:id` | ✅ | `data-master/api/data-master.ts` | `saveTutor` |
| PATCH | `/pengelola/tutor/:id/status` | ✅ | `data-master/api/data-master.ts` | `setTutorStatus`; 409 `active_schedule` bila masih ada jadwal |
| GET | `/pengelola/siswa` | ✅ | `data-master/api/data-master.ts` | `getStudents` |
| GET | `/pengelola/siswa/:id` | ✅ | `data-master/api/data-master.ts` | `getStudent` |
| PATCH | `/pengelola/siswa/:id/status` | ✅ | `data-master/api/data-master.ts` | `setStudentStatus`; 409 `active_schedule` bila masih ada jadwal |
| GET | `/pengelola/akun/siswa` | ✅ | `manajemen-akun/api/akun.ts` | `getLinkableStudents` (pilihan "Tautkan ke siswa") |
| GET | `/pengelola/akun` | ✅ | `manajemen-akun/api/akun.ts` | `getAccounts`; query `peran`, `q` |
| POST | `/pengelola/akun` | ✅ | `manajemen-akun/api/akun.ts` | `saveAccount`; 409 `duplicate_field` → error di field email/username |
| GET | `/pengelola/akun/:id` | ✅ | `manajemen-akun/api/akun.ts` | `getAccount`; 404 → "Akun tidak ditemukan" |
| PUT | `/pengelola/akun/:id` | ✅ | `manajemen-akun/api/akun.ts` | `saveAccount` (mode ubah) |
| POST | `/pengelola/akun/:id/reset-password` | ✅ | `manajemen-akun/api/akun.ts` | `resetPassword` → `{ email }` |
| PATCH | `/pengelola/akun/:id/status` | ✅ | `manajemen-akun/api/akun.ts` | `setAccountStatus`; 409 `active_schedule` untuk tutor → pesan BE di toast |
| PUT | `/pengelola/akun/:id/siswa` | ✅ | `manajemen-akun/api/akun.ts` | `linkStudents`; body `{ siswaIds }` |
| GET | `/pengelola/riwayat-les` | ✅ | `rekap-les/api/rekap-les.ts` | `getLessonRecap` |
| GET | `/pengelola/laporan-keuangan` | ✅ | `keuangan/api/laporan.ts` | `getFinanceSummary` |
| POST | `/pengelola/laporan-keuangan/unduh` | ✅ | `keuangan/api/laporan.ts` | `generateReport` |
| GET | `/pengelola/tagihan` | ✅ | `keuangan/api/laporan.ts` | `getStudentBills` |
| GET | `/pengelola/tagihan/:id` | ✅ | `keuangan/api/laporan.ts` | `getStudentBill` |
| POST | `/pengelola/tagihan/:id/pembayaran` | ✅ | `keuangan/api/laporan.ts` | `recordManualPayment` |
| GET | `/pengelola/pengaturan-notifikasi` | ✅ | `pengaturan-notifikasi/api/pengaturan-notifikasi.ts` | `getNotificationSettings` |
| GET | `/pengelola/pengaturan-notifikasi/:id` | ✅ | `pengaturan-notifikasi/api/pengaturan-notifikasi.ts` | `getNotificationSetting` |
| PUT | `/pengelola/pengaturan-notifikasi/:id` | ✅ | `pengaturan-notifikasi/api/pengaturan-notifikasi.ts` | `saveNotificationSetting`; 422 `{ variables }` (temuan #5) |
| GET | `/pengelola/riwayat-notifikasi` | ✅ | `riwayat-notifikasi/api/riwayat-notifikasi.ts` | `getNotificationLogs` |
| POST | `/pengelola/riwayat-notifikasi/kirim-ulang` | ✅ | `riwayat-notifikasi/api/riwayat-notifikasi.ts` | `resendAllFailed` |
| GET | `/pengelola/riwayat-notifikasi/:id` | ✅ | `riwayat-notifikasi/api/riwayat-notifikasi.ts` | `getNotificationLog` |
| POST | `/pengelola/riwayat-notifikasi/:id/kirim-ulang` | ✅ | `riwayat-notifikasi/api/riwayat-notifikasi.ts` | `resendNotification`; 409 `resend_failed` |
| GET | `/pengelola/notifikasi` | ✅ | `notifikasi/api/notifikasi-pengelola.ts` | `getPengelolaNotifications` |
| POST | `/pengelola/notifikasi/:id/dibaca` | ✅ | `notifikasi/api/notifikasi-pengelola.ts` | `markPengelolaRead` (temuan #38) |
| POST | `/pengelola/notifikasi/dibaca-semua` | ✅ | `notifikasi/api/notifikasi-pengelola.ts` | `markAllPengelolaRead` |
| POST | `/pengelola/notifikasi/:id/read` | ➖ | - | alias bahasa Inggris dari `dibaca`/`dibaca-semua` |
| POST | `/pengelola/notifikasi/read-all` | ➖ | - | alias bahasa Inggris dari `dibaca`/`dibaca-semua` |

## Lampiran B. Riwayat integrasi FE per branch

Catatan kerja FE: pembagian branch, commit, dan hasil uji manual per endpoint. Tidak perlu dibaca untuk memperbaiki temuan; disertakan sebagai bukti uji.

<details>
<summary>Tampilkan riwayat per branch (18 branch, PR #8–#25)</summary>

### Pembagian per branch

Konvensi: satu branch `feature/<fitur>-integration` per folder fitur di `src/features/`, dibuat dari `develop`, di-merge lewat PR ke `develop`.
Urutan mengikuti alur bisnis (pendaftaran → verifikasi → pencocokan → penawaran → jadwal → presensi → tagihan/honor), supaya data hasil branch sebelumnya bisa dipakai untuk menguji branch berikutnya. Dashboard dikerjakan terakhir karena merangkum data fitur lain.

Semua branch sudah di-merge ke `develop` (PR #8–#25, terakhir 30 Nov 2026). Mulai branch #6: satu commit per endpoint. Data uji dihapus dari DB lokal sebelum merge.

| # | Branch | Status | Endpoint | Folder FE |
| --- | --- | --- | --- | --- |
| 1 | `feature/setup-axios` | ✅ merged (PR #8) | 0 (infrastruktur) | `src/lib/api` |
| 2 | `feature/auth-integration` | ✅ merged (PR #9) | 3 | `auth`, `akun` |
| 3 | `feature/akun-integration` | ✅ merged (PR #10) | 11 | `akun`, `manajemen-akun` |
| 4 | `feature/pendaftaran-integration` | ✅ merged (PR #11) | 4 | `pendaftaran`, `dashboard` (kartu wali) |
| 5 | `feature/verifikasi-integration` | ✅ merged (PR #12) | 4 | `verifikasi` |
| 6 | `feature/pencocokan-integration` | ✅ merged (PR #13) | 3 | `pencocokan` |
| 7 | `feature/penawaran-integration` | ✅ merged (PR #14) | 6 | `penawaran` |
| 8 | `feature/jadwal-les-integration` | ✅ merged (PR #15) | 6 | `jadwal-les` |
| 9 | `feature/jadwal-integration` | ✅ merged (PR #16) | 7 | `jadwal` |
| 10 | `feature/presensi-integration` | ✅ merged (PR #17) | 6 | `presensi` (tutor) |
| 11 | `feature/absensi-integration` | ✅ merged (PR #18) | 6 | `absensi` |
| 12 | `feature/verifikasi-presensi-integration` | ✅ merged (PR #19) | 5 | `presensi` (pengelola), `rekap-les` |
| 13 | `feature/tagihan-integration` | ✅ merged (PR #20) | 5 | `tagihan` |
| 14 | `feature/keuangan-integration` | ✅ merged (PR #21) | 9 | `keuangan` |
| 15 | `feature/data-master-integration` | ✅ merged (PR #22) | 8 | `data-master` |
| 16 | `feature/notifikasi-integration` | ✅ merged (PR #23) | 9 | `notifikasi` |
| 17 | `feature/pengaturan-notifikasi-integration` | ✅ merged (PR #24) | 7 | `pengaturan-notifikasi`, `riwayat-notifikasi` |
| 18 | `feature/dashboard-integration` | ✅ merged (PR #25) | 3 | `dashboard` |
| | | | **102** (102 ✅ + 0 ⬜) | 10 endpoint ➖ tidak masuk branch mana pun |

Branch lain (`slicing/ui/*`, `ui/*`, `chore/code-improvements`) adalah pekerjaan UI/refactor, tidak menyambungkan endpoint.

#### 1. `feature/setup-axios` ✅

Tanpa endpoint. Menyiapkan `httpClient` (axios + `Authorization` dari token), `ApiError` + normalisasi error BE, `reviveDates`, dan `queryClient` di `src/lib/api`.

#### 2. `feature/auth-integration` ✅

| Method | Endpoint | File FE |
| --- | --- | --- |
| POST | `/auth/login` | `auth/api/login.ts` |
| GET | `/auth/me` | `auth/api/session.ts` (+ `src/app/auth-guards.ts`) |
| POST | `/auth/logout` | `akun/api/akun.ts` |

#### 3. `feature/akun-integration` ✅

| Method | Endpoint | File FE |
| --- | --- | --- |
| GET | `/wali/akun` | `akun/api/akun.ts` |
| GET | `/tutor/akun` | `akun/api/akun.ts` |
| GET | `/pengelola/lainnya` | `akun/api/akun.ts` |
| GET | `/pengelola/akun/siswa` | `manajemen-akun/api/akun.ts` |
| GET | `/pengelola/akun` | `manajemen-akun/api/akun.ts` |
| POST | `/pengelola/akun` | `manajemen-akun/api/akun.ts` |
| GET | `/pengelola/akun/:id` | `manajemen-akun/api/akun.ts` |
| PUT | `/pengelola/akun/:id` | `manajemen-akun/api/akun.ts` |
| POST | `/pengelola/akun/:id/reset-password` | `manajemen-akun/api/akun.ts` |
| PATCH | `/pengelola/akun/:id/status` | `manajemen-akun/api/akun.ts` |
| PUT | `/pengelola/akun/:id/siswa` | `manajemen-akun/api/akun.ts` |

Juga: refactor alur auth & `role-shell` (navigasi ke beranda per peran).

#### 4. `feature/pendaftaran-integration` ✅

| Method | Endpoint | File FE |
| --- | --- | --- |
| GET | `/wali/pendaftaran/defaults` | `pendaftaran/api/pendaftaran.ts` |
| POST | `/wali/pendaftaran` | `pendaftaran/api/pendaftaran.ts` |
| GET | `/wali/pendaftaran/terbaru` | `pendaftaran/api/pendaftaran.ts` (+ kartu "Pendaftaran berjalan" di `dashboard/screens/wali-dashboard.tsx`) |
| GET | `/wali/pendaftaran/:id` | `pendaftaran/api/pendaftaran.ts` |

Temuan terkait (lihat bagian 4): #1 (endpoint daftar pendaftaran berjalan belum ada), #2 (`/wali/profil` duplikat), #14 (nomor pendaftaran), #15 (`:id` tak dikenal → `null`).
Mock `src/lib/data/pendaftaran.ts` sudah dihapus. Di-merge lewat PR #11.

**Hasil uji manual di browser (28 Nov 2026, BE + FE lokal, akun seed `yuni.lestari`):**

| Skenario | Hasil |
| --- | --- |
| Form dibuka → `GET /defaults` | ✅ Nama & WhatsApp wali terisi otomatis |
| Submit lengkap → `POST` 200 | ✅ Layar "Pendaftaran terkirim" (REG-2026-0013, temuan #14 terkonfirmasi), tombol "Pantau Status Pendaftaran" ke `status?id=…` |
| Status tanpa `?id` → `GET /terbaru` | ✅ Sebelum submit: pendaftaran ditolak (REG-2026-0107) + alasan; sesudah submit: pendaftaran baru |
| Status `?id` milik sendiri | ✅ Detail + progres tampil |
| Status `?id` milik wali lain (`reg-0121`) | ✅ "Belum ada pendaftaran", data tidak bocor (temuan #15) |
| Kartu "Pendaftaran berjalan" di Beranda | ✅ Tidak tampil saat terakhir ditolak; tampil setelah submit |
| Nama siswa sama (beda huruf besar/kecil) → 409 | ✅ Banner "Siswa sudah terdaftar", tautan ke status pendaftaran yang ada |
| 422 (body diubah lewat devtools, `studentName: 123`) | ✅ Pindah ke langkah 1, field merah, toast. Pesan masih bahasa Inggris (temuan #6). Lewat UI normal 422 tidak bisa muncul karena zod FE lebih ketat dari DTO BE |
| Console | Hanya error jaringan 409/422 yang memang diharapkan |

Catatan UI (bukan integrasi): di lebar layar ~800px, kartu Ringkasan langkah 4 terlalu sempit sehingga nama/nomor terpotong per kata.

#### 5. `feature/verifikasi-integration` ✅

Pengelola memverifikasi/menolak pendaftaran yang masuk dari branch #4.

| Method | Endpoint | File FE |
| --- | --- | --- |
| GET | `/pengelola/pendaftaran` | `verifikasi/api/verifikasi.ts` (`getRegistrations`; query `status`, `q`, `level`) |
| GET | `/pengelola/pendaftaran/:id` | `verifikasi/api/verifikasi.ts` (`getRegistration`; 404 → "Pendaftaran tidak ditemukan") |
| POST | `/pengelola/pendaftaran/:id/verifikasi` | `verifikasi/api/verifikasi.ts` (`verifyRegistration`; 409 `already_processed` → toast + muat ulang status) |
| POST | `/pengelola/pendaftaran/:id/tolak` | `verifikasi/api/verifikasi.ts` (`rejectRegistration`; 409 `already_processed` → toast + kembali ke detail) |

Penanganan error lewat `isNotFoundError` / `isAlreadyProcessedError`; pesan error layar memakai `getErrorMessage`.
Mock pendaftaran (`src/lib/data/verifikasi.ts`, `snapshotRegistrations`, `assignTutor`, `releaseMatch`, kelas `NotFoundError`/`AlreadyProcessedError`) **masih dipertahankan** karena dipakai mock pencocokan, penawaran, dan jadwal-les. Dihapus di branch #6–#8. Akibatnya, sampai branch #6 selesai, layar pencocokan masih membaca data mock dan tidak melihat hasil verifikasi dari BE.

**Hasil uji manual di browser (28 Nov 2026, akun seed `ila`, data uji REG-2026-0013 & 0014 milik `yuni.lestari`):**

| Skenario | Hasil |
| --- | --- |
| Daftar tab Menunggu | ✅ Data BE, urut paling lama menunggu, hitungan tab sesuai |
| Pencarian `q` & filter jenjang `level` | ✅ Parameter terkirim ke BE, hasil tersaring |
| Tab Terverifikasi | ⚠️ Label "Diurutkan dari yang terbaru", tetapi tampil dari yang terlama (temuan #16) |
| Detail ID tidak ada → 404 | ✅ "Pendaftaran tidak ditemukan" |
| Verifikasi lewat UI | ✅ Status jadi Terverifikasi + toast |
| Verifikasi saat sudah diproses pengelola lain → 409 | ✅ Toast "Pendaftaran sudah diproses", status dimuat ulang |
| Tolak (terverifikasi tanpa tutor) lewat UI | ✅ Status Ditolak, alasan & pesan tampil; sisi wali `GET /wali/pendaftaran/terbaru` ikut `ditolak` |
| Tolak saat sudah ditolak → 409 | ✅ Toast + kembali ke detail berstatus Ditolak |
| Tab Ditolak | ✅ Data BE, urut terbaru dulu. Sempat gagal karena 429 dari throttler global (temuan #13), berhasil setelah penghitung throttle di Redis direset |
| 429 Too Many Requests | ✅ Setelah perbaikan `toApiError` (`src/lib/api/api-error.ts`): pesan "Terlalu banyak permintaan…", bukan pesan mentah BE `ThrottlerException: Too Many Requests`. Tombol "Coba lagi" memuat ulang daftar |
| Console | Hanya error jaringan 404/409/429 yang memang diharapkan |

#### 6. `feature/pencocokan-integration` ✅

| Method | Endpoint | File FE | Commit |
| --- | --- | --- | --- |
| GET | `/pengelola/pencocokan` | `pencocokan/api/pencocokan.ts` (`getMatchingQueue`, tab Pencocokan di `les-pengelola.tsx`) | `26cf3d4` |
| GET | `/pengelola/pencocokan/:id` | `pencocokan/api/pencocokan.ts` (`getMatchingCandidates`; skor dihitung BE, `evaluate()` FE dihapus) | `4fa2015` |
| POST | `/pengelola/pencocokan/:id` | `pencocokan/api/pencocokan.ts` (`selectTutor`; 409 `already_processed` → toast "Siswa sudah punya tutor" + kembali ke Les) | `abd2406` |

Butuh pendaftaran berstatus terverifikasi (branch #5).
Mock yang masih dipertahankan: data tutor `src/lib/data/pencocokan.ts` (dipakai `getOfferTutorInfo` untuk penawaran) dan `snapshotRegistrations`/`releaseMatch` di verifikasi. Helper mock `assignTutor` sudah dihapus. Akibatnya, sampai branch #7, tab Penawaran belum menampilkan siswa yang baru dicocokkan lewat BE di "Belum dikirim".

**Hasil uji manual di browser (28 Nov 2026, akun seed `ila`, data uji "Uji Claude Tiga/Empat" milik `yuni.lestari`, dibuat + diverifikasi lewat API):**

| Skenario | Hasil |
| --- | --- |
| Tab Pencocokan di Les | ✅ Antrean dari BE (terverifikasi tanpa tutor, paling lama menunggu dulu) |
| Kandidat tutor | ✅ Skor, kriteria, rating dari BE; kandidat terbaik terpilih otomatis |
| Pilih tutor lewat UI | ✅ Layar "Kak Budi dipilih …"; muat ulang → "Siswa sudah punya tutor" |
| ID tidak ada → 404 | ✅ "Pendaftaran tidak ditemukan" |
| Pilih saat sudah dicocokkan pengelola lain → 409 | ✅ Toast + kembali ke Les, antrean dimuat ulang |
| Tab Penawaran | ⚠️ Masih mock, siswa hasil pencocokan BE belum muncul (sesuai rencana, branch #7) |
| Console | Hanya error jaringan 404/409/429 yang memang diharapkan |

#### 7. `feature/penawaran-integration` ✅

| Method | Endpoint | File FE | Commit |
| --- | --- | --- | --- |
| GET | `/pengelola/penawaran` | `penawaran/api/penawaran.ts` (`getOffers`, tab Penawaran) | `db137cb` |
| GET | `/pengelola/penawaran/draf/:registrationId` | `penawaran/api/penawaran.ts` (`getOfferDraft`; 409 `no_match` → "Belum ada tutor yang dipilih", 409 `already_sent` + `details.offerId` → redirect ke detail) | `c7b26dc` |
| POST | `/pengelola/penawaran` | `penawaran/api/penawaran.ts` (`sendOffer`; 409 `tutor_unavailable` → banner "tidak lagi tersedia") | `441763a` |
| GET | `/pengelola/penawaran/:id` | `penawaran/api/penawaran.ts` (`getOffer`; 404 → "Penawaran tidak ditemukan") | `fe1ff98` |
| POST | `/pengelola/penawaran/:id/diterima` | `penawaran/api/penawaran.ts` (`recordAccepted`; 409 `already_answered` → toast + muat ulang) | `278befb` |
| POST | `/pengelola/penawaran/:id/ditolak` | `penawaran/api/penawaran.ts` (`recordDeclined`; BE melepas tutor, siswa kembali ke antrean pencocokan) | `48ac5ac` |

Error 409 dibaca lewat `offerErrorCode(error)` / `alreadySentOfferId(error)`.
Mock yang dihapus: data tutor `src/lib/data/pencocokan.ts`, `getOfferTutorInfo`, kelas `OfferError`, `releaseMatch`. Yang masih dipertahankan: `snapshotOffers` + data `src/lib/data/penawaran.ts` (dan `snapshotRegistrations`) untuk modul jadwal-les, serta `DECLINE_REASONS` (konstanta).
**"Pilih Tutor Lain" (`chooseAnotherTutor`) tidak punya endpoint BE** (temuan #20). Sementara tombolnya menampilkan toast "Memilih tutor lain belum didukung server", bukan mengubah data mock diam-diam.

**Hasil uji manual di browser (28 Nov 2026, akun seed `ila`, data uji "Uji Claude Tiga–Tujuh" milik `yuni.lestari`, disiapkan lewat API):**

| Skenario | Hasil |
| --- | --- |
| Tab Penawaran | ✅ Data BE: "Belum dikirim" berisi siswa hasil pencocokan, riwayat dari BE |
| Buat penawaran, slot tutor bentrok → 409 `tutor_unavailable` | ✅ Banner "Kak Budi tidak lagi tersedia" + tombol "Pilih Tutor Lain" |
| "Pilih Tutor Lain" | ⚠️ Toast "belum didukung server" (temuan #20) |
| Kirim penawaran + pesan | ✅ Pindah ke detail, status Menunggu Konfirmasi, pesan tampil |
| Buka lagi halaman buat → 409 `already_sent` | ✅ Redirect ke detail penawaran yang sudah ada |
| Catat Diterima | ✅ Layar "Kak Laila menerima penawaran" |
| Catat Penolakan | ✅ "Penolakan tercatat"; siswa kembali ke `GET /pengelola/pencocokan` |
| Catat Diterima saat sudah dijawab → 409 `already_answered` | ✅ Toast + status dimuat ulang |
| ID penawaran tidak ada → 404 | ✅ "Penawaran tidak ditemukan" |
| "Atur jadwal" setelah diterima | ⚠️ "Penawaran tidak ditemukan" karena jadwal-les masih membaca mock (beres di branch #8) |
| Console | Hanya error jaringan 404/409 yang memang diharapkan |

#### 8. `feature/jadwal-les-integration` ✅

| Method | Endpoint | File FE | Commit |
| --- | --- | --- | --- |
| GET | `/pengelola/jadwal` | `jadwal-les/api/jadwal-les.ts` (`getScheduleBoard`, tab Jadwal) | `55a9fdd` |
| GET | `/pengelola/jadwal/draf/:offerId` | `jadwal-les/api/jadwal-les.ts` (`getScheduleDraft`; 404 → "Penawaran tidak ditemukan") | `d4ca0c9` |
| GET | `/pengelola/jadwal/:pairId` | `jadwal-les/api/jadwal-les.ts` (`getPairDraft`; 404 → "Jadwal tidak ditemukan") | `75b86d0` |
| PUT | `/pengelola/jadwal` | `jadwal-les/api/jadwal-les.ts` (`saveSchedule`; 409 `schedule_conflict` + `details.conflict` → banner + field merah) | `ef3e75c` |
| GET | `/pengelola/pengajuan-jadwal/:id` | `jadwal-les/api/jadwal-les.ts` (`getChangeReview`) | `6d4b4d2` |
| POST | `/pengelola/pengajuan-jadwal/:id` | `jadwal-les/api/jadwal-les.ts` (`reviewChangeRequest`; 409 `schedule_conflict` / `already_processed`) | `39a6c74` |

Bentrok kini dihitung BE; `findConflict`, `buildReview`, `ScheduleConflictError`, data mock `src/lib/data/jadwal-les.ts`, `snapshotOffers`/`snapshotRegistrations` + data contohnya, serta helper mock `findRequestForReview`/`decideChangeRequest` (jadwal wali) dihapus. `src/lib/data/penawaran.ts` & `verifikasi.ts` kini hanya berisi konstanta alasan.

**Hasil uji manual di browser (28 Nov 2026, akun seed `ila`, data uji "Uji Claude Delapan/Sembilan" milik `yuni.lestari`, disiapkan lewat API, sudah dihapus setelah uji):**

| Skenario | Hasil |
| --- | --- |
| Tab Jadwal | ✅ Pengajuan perubahan, perlu dijadwalkan, dan 5 jadwal aktif dari BE |
| Atur jadwal dari penawaran diterima → simpan | ✅ "Jadwal les tersimpan" |
| Simpan jadwal yang bentrok dengan jadwal tutor → 409 `schedule_conflict` | ✅ Banner "Jadwal Sesi 1 bentrok" + saran slot kosong + field merah |
| Ubah jadwal aktif → simpan (`PUT` dengan `pairId`) | ✅ Tersimpan, tidak bentrok dengan dirinya sendiri |
| ID jadwal tidak ada → 404 | ✅ "Jadwal tidak ditemukan" |
| Tinjau pengajuan → setujui | ✅ Toast "Perubahan disetujui" |
| Tinjau pengajuan yang seharusnya bentrok | ⚠️ BE membalas `conflict: null` (temuan #22) |
| Tolak pengajuan | ✅ Toast "Pengajuan ditolak" |
| Tolak saat sudah diputuskan → 409 `already_processed` | ✅ Toast "Pengajuan sudah diputuskan" + kembali ke Jadwal |
| ID pengajuan tidak ada → 404 | ✅ "Pengajuan tidak ditemukan" |
| Console | Hanya error jaringan 404/409 yang memang diharapkan |

#### 9. `feature/jadwal-integration` ✅

| Method | Endpoint | File FE | Commit |
| --- | --- | --- | --- |
| GET | `/wali/jadwal` | `jadwal/api/jadwal.ts` (`getWaliSchedule`; query `siswa`) | `7cb7d58` |
| GET | `/wali/jadwal/:id` | `jadwal/api/jadwal.ts` (`getRoutine`; 404 → "Jadwal tidak ditemukan", 403 → pesan BE) | `de3505a` |
| POST | `/wali/pengajuan-jadwal` | `jadwal/api/jadwal.ts` (`submitScheduleChange`) | `222f9b2` |
| GET | `/wali/pengajuan-jadwal/:id` | `jadwal/api/jadwal.ts` (`getChangeRequest`) | `4d1d069` |
| GET | `/tutor/jadwal` | `jadwal/api/jadwal-tutor.ts` (`getTutorSchedule`; query `minggu`) | `1675a88` |
| GET | `/tutor/jadwal/:id` | `jadwal/api/jadwal-tutor.ts` (`getTutorScheduleSession`; kelas & alamat opsional, temuan #23) | `bdf704c` |
| POST | `/tutor/pengajuan-jadwal` | `jadwal/api/jadwal-tutor.ts` (`submitTutorScheduleChange`; layar baru `jadwal/screens/ajukan-perubahan-tutor.tsx`, route `/tutor/jadwal/:sessionId/ubah`) | `8f32a2d` |
| - | (perbaikan) detail sesi tutor | `jadwal/api/jadwal-tutor.ts` (`routineId`, kelas, alamat dilengkapi dari `GET /tutor/jadwal`, sementara untuk temuan #23) | `20e3f4f` |

Error 404 dibaca lewat `isNotFoundError` di `jadwal/api`. Kelas mock `NotFoundError` jadwal dihapus.
Mock yang masih dipertahankan: data `@/lib/data/jadwal` (+ `countUpcomingSessions` untuk riwayat les/absensi, `listRequestsForReview` untuk notifikasi pengelola) dan `@/lib/data/jadwal-tutor` (`tutorSessionsOn` untuk pengingat notifikasi tutor). Dihapus di branch #11 dan #16.

**Hasil uji manual di browser (28 Nov 2026, akun seed `sari.wulandari` dan `budi.santoso`):**

| Skenario | Hasil |
| --- | --- |
| Jadwal wali (Aisyah) | ✅ Pengajuan terbuka, sesi minggu ini, jadwal rutin dari BE |
| Ganti anak (`?siswa=s-fikri`) | ✅ Data Fikri |
| Detail jadwal rutin | ✅ Tutor, lokasi, sesi berikutnya; setelah mengajukan → banner "Pengajuan perubahan sedang diproses" |
| Ajukan perubahan (sekali, Kamis → Selasa) | ✅ Layar "Pengajuan terkirim" + progres |
| Detail pengajuan | ✅ Ringkasan, alasan, progres |
| Jadwal/pengajuan tidak ada → 404 | ✅ "… tidak ditemukan" |
| Jadwal milik wali lain → 403 | ✅ "Anda tidak memiliki akses ke jadwal ini" (tombol "Coba lagi" tetap tampil) |
| Jadwal tutor minggu ini & minggu depan (`?minggu=1`) | ✅ Data BE + hari kosong |
| Detail sesi tutor | ✅ Siswa, wali, pertemuan sebelumnya; kelas & alamat tidak tampil (temuan #23) |
| Sesi tidak ada / milik tutor lain → 404 | ✅ "Jadwal tidak ditemukan" |
| Detail sesi tutor (setelah `20e3f4f`) | ✅ Kelas & alamat tampil lagi (diambil dari jadwal mingguan) |
| Tutor: tombol "Ajukan Perubahan" di detail sesi → form | ✅ Jadwal saat ini dari sesi, teks pihak lain = wali |
| Tutor: kirim form kosong | ✅ Banner "Pengajuan belum lengkap" |
| Tutor: kirim pengajuan (Senin → Rabu) | ✅ "Pengajuan terkirim" + ringkasan; muncul di papan jadwal pengelola |
| Wali: form ajukan perubahan setelah refactor `ChangeForm` | ✅ Tidak berubah (label tanggal, teks "tutor") |
| Console | Hanya error jaringan 403/404 yang memang diharapkan |

Data uji (2 pengajuan perubahan + 2 notifikasi, dari wali dan tutor) sudah dihapus dari DB lokal.

#### 10. `feature/presensi-integration` ✅

Tutor mengisi presensi dan dokumentasi sesi.

| Method | Endpoint | File FE | Commit |
| --- | --- | --- | --- |
| GET | `/tutor/presensi` | `presensi/api/presensi.ts` (`getTutorSessions`) | `d39a783` |
| GET | `/tutor/presensi/status` | `presensi/api/presensi.ts` (`getAttendanceStatus`; query `bulan=YYYY-MM`) | `fc67fdb` |
| GET | `/tutor/presensi/:id` | `presensi/api/presensi.ts` (`getTutorSession`; 404 → "Sesi/Presensi tidak ditemukan") | `eb4c06e` |
| POST | `/tutor/dokumentasi` | `presensi/api/presensi.ts` (`uploadDocumentation`; multipart `file`, progres asli via `onUploadProgress`, bisa dibatalkan, timeout 120 detik) | `ba72c32` |
| POST | `/tutor/presensi/:id` | `presensi/api/presensi.ts` (`submitAttendance`; 409 `already_filled` / 400 `not_started` lewat `attendanceErrorCode`) | `36225e0` |
| GET | `/tutor/riwayat` | `presensi/api/presensi.ts` (`getTutorHistory`; query `bulan`, `siswa` = **nama** siswa) | `9ba9677` |

Mock yang masih dipertahankan: data `@/lib/data/presensi` + helper `snapshotTutorSessions`, `isReadyForFinal`, `finalizeReadySessions`, `resolveObjection`, kelas `NotFoundError`/`AttendanceError` untuk verifikasi presensi pengelola (branch #12) dan notifikasi (branch #16). Helper `findLastHeldSession` dihapus.

**Hasil uji manual di browser (28 Nov 2026, akun seed `budi.santoso`):**

| Skenario | Hasil |
| --- | --- |
| Daftar presensi | ✅ Perlu diisi (2), nanti hari ini (1), sudah diisi dari BE |
| Isi presensi + unggah PNG | ✅ `POST /tutor/dokumentasi` 201, status "File berhasil diunggah"; simpan → "Presensi tersimpan" |
| Simpan saat sudah diisi dari perangkat lain → 409 `already_filled` | ✅ Toast + halaman menampilkan presensi tersimpan |
| Sesi yang belum dimulai | ✅ Diblokir di UI ("Sesi belum dimulai"), tombol simpan tidak ada |
| Status presensi + ganti bulan (`?bulan=2026-10`) | ✅ Data BE; bulan depan tampil keadaan kosong (temuan #26) |
| Riwayat les + filter bulan & siswa | ✅ Data BE, ringkasan per siswa |
| Detail presensi (dengan dokumentasi) | ✅ Isian, nama file, progres validasi |
| ID sesi tidak ada → 404 | ✅ "Sesi tidak ditemukan" / "Presensi tidak ditemukan" |
| Console | Hanya error jaringan 404/409 yang memang diharapkan |

Data uji (2 presensi, 2 notifikasi wali, 1 file `File` + berkasnya di `uploads/`) sudah dihapus.

#### 11. `feature/absensi-integration` ✅

Wali menyetujui / mengajukan keberatan / memberi ulasan atas presensi tutor.

| Method | Endpoint | File FE | Commit |
| --- | --- | --- | --- |
| GET | `/wali/presensi` | `absensi/api/absensi.ts` (`getAttendance`; sesi batal tidak ikut, `pending`/`history` urut terbaru dari BE) | `87cfaf6` |
| GET | `/wali/presensi/:id` | `absensi/api/absensi.ts` (`getSession`; 404 dan 403 (sesi wali lain) → "Sesi tidak ditemukan" lewat `isNotFoundError`) | `ecf262d` |
| POST | `/wali/presensi/:id/setujui` | `absensi/api/absensi.ts` (`approveSession`; 400 "Presensi belum diisi tutor" → toast berisi pesan BE) | `a2fcf0f` |
| POST | `/wali/presensi/:id/keberatan` | `absensi/api/absensi.ts` (`submitObjection`; body `{ reason }`) | `f8fe09d` |
| POST | `/wali/presensi/:id/ulasan` | `absensi/api/absensi.ts` (`submitReview`; body `{ rating, comment? }`, komentar kosong tidak dikirim) | `caa3f88` |
| GET | `/wali/riwayat-les` | `absensi/api/absensi.ts` (`getLessonHistory`; query `siswa` = **id** siswa, `bulan=YYYY-MM`) | `aced0fb` |

Butuh presensi yang sudah diisi tutor (branch #10).

Mock dihapus: `src/lib/data/absensi.ts`, kelas `NotFoundError` absensi, helper `find`/`assertOnline`, dan `countUpcomingSessions` di `jadwal/api/jadwal.ts` (hanya dipakai riwayat les). Toast gagal setujui/keberatan/ulasan kini menampilkan pesan dari BE, bukan teks tetap "Periksa koneksi".

Catatan: `getAttendance` juga dipanggil mock notifikasi wali (`validationNotification`, untuk "N sesi perlu divalidasi"), jadi satu kali buka halaman Validasi Absensi memicu beberapa `GET /wali/presensi`. Itu ikut menghabiskan jatah throttler (temuan #13). Hilang setelah notifikasi pakai BE (branch #16).

Temuan terkait (lihat bagian 4): #28 (aksi wali tanpa cek status), #29 (detail sesi yang belum diisi tutor), #30 (sesi batal tanpa `cancelReason`).

**Hasil uji manual di browser (28 Nov 2026, akun seed `sari.wulandari`):**

| Skenario | Hasil |
| --- | --- |
| Tab Perlu Validasi | ✅ 3 sesi dari BE (IPA 27 Nov, Matematika 25 Nov, B. Inggris 19 Nov), sama dengan DB |
| Tab Riwayat | ✅ 18 sesi "Sudah Divalidasi", urut terbaru; 3 + 18 = 21 presensi terisi di DB |
| Nama anak di kartu | ✅ Tampil (wali punya 2 anak, `multipleStudents: true`) |
| Detail sesi | ✅ Data BE: tutor, kehadiran, materi, catatan, nama lampiran |
| Setujui kehadiran | ✅ `POST /setujui` 200 → layar Beri Ulasan dengan banner "Kehadiran disetujui", sesi hilang dari Perlu Validasi |
| Kirim ulasan (4 bintang + komentar) | ✅ `POST /ulasan` 200 → kembali ke Absensi; Detail Riwayat menampilkan "Ulasan Anda" dari BE |
| Ajukan keberatan | ✅ `POST /keberatan` 200 → detail berstatus Keberatan + banner "Keberatan sedang ditinjau" berisi alasan; BE membuat notifikasi tutor & pengelola + log |
| Setujui sesi yang belum diisi tutor (URL langsung, 2 Des) → 400 | ✅ Toast "Kehadiran gagal disetujui" + pesan BE. Detail sesi tsb tampil "Belum Divalidasi · Hadir" (temuan #29) |
| Sesi milik wali lain → 403 | ✅ "Sesi tidak ditemukan", data tidak bocor |
| ID tidak ada → 404 | ✅ "Sesi tidak ditemukan" |
| Riwayat Les default | ✅ Aisyah, November: 8 sesi terlaksana (IPA 4, Matematika 4), daftar 5 + "Lihat selengkapnya (3 lainnya)" |
| Riwayat Les `?siswa=s-fikri&bulan=2026-10` | ✅ Parameter terkirim, data Fikri Oktober. Ringkasan "2 terlaksana, 1 tidak terlaksana" tapi ketiga kartu "Sudah Divalidasi" (temuan #30, data seed) |
| Console | Hanya 400/403/404 yang memang diharapkan, plus 429 throttler sebelum penghitung direset (temuan #13) |

Data uji sudah dibersihkan: 2 presensi seed (IPA 27 Nov, Matematika 25 Nov) dikembalikan ke `belum_divalidasi` tanpa ulasan/keberatan (`updatedAt` asli), 3 notifikasi dan 1 `NotificationLog` hasil uji dihapus. Jumlah kembali ke 10 notifikasi / 15 log.

#### 12. `feature/verifikasi-presensi-integration` ✅

Pengelola memfinalkan presensi, menangani keberatan wali, dan melihat rekap les.

| Method | Endpoint | File FE | Commit |
| --- | --- | --- | --- |
| GET | `/pengelola/presensi` | `presensi/api/verifikasi-presensi.ts` (`getFinalOverview`; query `bulan=YYYY-MM`) | `5d5f026` |
| POST | `/pengelola/presensi/final` | `presensi/api/verifikasi-presensi.ts` (`finalizeAttendance`; body `{ bulan }`, respons angka jumlah yang difinalkan) | `f5e4002` |
| GET | `/pengelola/presensi/:id/keberatan` | `presensi/api/verifikasi-presensi.ts` (`getObjection`; 404 → "Presensi tidak ditemukan", status bukan keberatan → "Keberatan sudah ditinjau") | `d1ba86d`, `b28ab1d` (teks 404) |
| POST | `/pengelola/presensi/:id/keberatan` | `presensi/api/verifikasi-presensi.ts` (`reviewObjection`; body `{ corrected, actualStart?, actualEnd?, note }`; 409 `already_filled` → toast + kembali ke daftar) | `38f6f93` |
| GET | `/pengelola/riwayat-les` | `rekap-les/api/rekap-les.ts` (`getLessonRecap`; query `bulan`, `tutorId` = id profil tutor, `siswaId`) | `56c94c9` |

Butuh keberatan dari wali (branch #11).

Nama tutor: layar sebelumnya menulis "Kak Budi" secara tetap (konstanta mock `BUDI`). `TutorSession` di BE tidak membawa nama tutor (temuan #31), jadi tipe FE diberi `tutor?: { name }` opsional dan helper `tutorShortName`. Selama BE belum mengirimnya, judul keberatan tampil "Matematika · Aisyah" (tanpa "× tutor") dan kartu data tutor menulis "Diisi tutor".

Mock dihapus: `src/lib/data/rekap-les.ts`, helper `finalizeReadySessions`, `resolveObjection`, kelas `NotFoundError`/`AttendanceError` dan `find` di `presensi/api/presensi.ts`, `addNotification` di `reviewObjection` (notifikasi kini dari BE). Mock yang masih dipertahankan: `buildOverview`, `finalByTutor`, `finalProgress`, `otherTutors`, `snapshotTutorSessions` untuk rekap honor (branch #14) dan notifikasi (branch #16).

Temuan terkait (lihat bagian 4): #31 (nama tutor), #32 (semantik endpoint keberatan pengelola).

**Hasil uji manual di browser (28 Nov 2026, akun seed `ila`; keberatan dibuat lewat UI wali `sari.wulandari`):**

| Skenario | Hasil |
| --- | --- |
| Ringkasan November | ✅ 12 dari 27 final, siap 9 (Budi 6, Dimas 2, Nadia 1), menunggu wali 4, keberatan 1, belum dikumpulkan 1, sama dengan DB |
| Periode `?bulan=2026-10` | ✅ 21 dari 21 final |
| Tinjau keberatan | ✅ Keberatan wali (Ibu Sari Wulandari + waktu), data tutor, form koreksi |
| Simpan koreksi (selesai 17.30 → 17.00) | ✅ `POST` 200; DB `actualEnd` 17.00, `objectionCorrected` true, catatan tersimpan; siap diverifikasi jadi 10; BE membuat notifikasi wali |
| Buka lagi keberatan yang sudah ditinjau | ✅ "Keberatan sudah ditinjau" |
| Simpan saat sudah ditinjau di tempat lain → 409 | ✅ Toast "Keberatan sudah ditinjau", kembali ke daftar (status diubah lewat DB saat form terbuka) |
| ID tidak ada → 404 | ✅ "Presensi tidak ditemukan · Sesi ini mungkin sudah tidak tersedia" (sebelumnya deskripsi "sudah kembali ke daftar", diperbaiki `b28ab1d`) |
| Verifikasi final 10 presensi | ✅ Dialog konfirmasi → toast "10 presensi terverifikasi final"; ringkasan 22 dari 27 final |
| Rekap Les November | ✅ 27 sesi, 3 tutor, 5 pasangan (sama dengan total presensi) |
| Rekap Les `?bulan=2026-10&tutor=tt-budi&tab=siswa` | ✅ `bulan` & `tutorId` terkirim; 15 sesi, 3 siswa Kak Budi |
| Console | Hanya 404/409 yang diharapkan, plus 429 throttler sebelum direset (temuan #13) |

Data uji sudah dibersihkan: 10 presensi yang difinalkan dikembalikan (`finalizedAt` null, `updatedAt` = `createdAt` seperti data seed), presensi Matematika 25 Nov dikembalikan ke `belum_divalidasi` (jam selesai 17.30, tanpa keberatan/koreksi), 3 notifikasi dan 2 `NotificationLog` (keberatan, rekap honor) dihapus. Jumlah kembali ke 10 notifikasi / 15 log.

#### 13. `feature/tagihan-integration` ✅

Wali melihat tagihan, membayar (payment gateway disimulasikan BE), dan melihat riwayat pembayaran.

| Method | Endpoint | File FE | Commit |
| --- | --- | --- | --- |
| GET | `/wali/tagihan` | `tagihan/api/tagihan.ts` (`getBills`; hanya tagihan belum lunas, urut jatuh tempo) | `fd47c30` |
| GET | `/wali/tagihan/:id` | `tagihan/api/tagihan.ts` (`getBill`; 404 (tidak ada / milik wali lain) → "Tagihan tidak ditemukan" lewat `isNotFoundError`) | `d293747` |
| POST | `/wali/tagihan/:id/bayar` | `tagihan/api/tagihan.ts` (`createPayment`; alias `/pembayaran`; body `{ nominal, simulateFailure? }`; 400 nominal tidak valid → toast pesan BE + tagihan dimuat ulang) | `9a222fa`, `a068b64` (muat ulang tagihan) |
| GET | `/wali/pembayaran` | `tagihan/api/tagihan.ts` (`getPayments`) | `f806512` |
| GET | `/wali/pembayaran/:trxId` | `tagihan/api/tagihan.ts` (`getPaymentResult`; dipakai halaman bayar untuk memulihkan hasil dari `?trx=…`) | `0fcd01a` |

`GET /wali/pembayaran/:trxId` sebelumnya tidak punya fungsi FE. Sekarang, setelah bayar, nomor transaksi ditulis ke URL (`/wali/tagihan/:id/bayar?trx=TRX-…`). Halaman yang dimuat ulang (atau kembali dari payment gateway nantinya) mengambil hasilnya dari BE. `trx` milik tagihan lain atau tidak dikenal diabaikan (formulir bayar tampil). "Coba Bayar Lagi" menghapus `trx` dari URL. `?hasil=gagal` (hanya development) dikirim sebagai `simulateFailure: true`.

Mock dihapus: `src/lib/data/tagihan.ts`, kelas `NotFoundError` tagihan, `findBill`, nomor transaksi lokal, dan `addNotification` (notifikasi pembayaran kini dari BE). Jeda simulasi 2 detik di FE ikut hilang, jadi layar "Memproses" hanya tampil sekejap.

Catatan UI (bukan BE): kartu "Tagihan lain" tidak menampilkan nama anak, sehingga wali dengan dua anak tidak bisa membedakan tagihan November Aisyah dan Fikri dari daftar. Layar hasil bayar sebagian menulis "tetap dapat dibayar sebelum 16 Nov 2026" walaupun jatuh tempo sudah lewat.

Temuan terkait (lihat bagian 4): #33 (nomor transaksi).

**Hasil uji manual di browser (28 Nov 2026, akun seed `sari.wulandari`):**

| Skenario | Hasil |
| --- | --- |
| Daftar tagihan | ✅ Prioritas: Aisyah, sisa Rp150.000 (sebagian); tagihan lain: Fikri Rp300.000; sama dengan DB |
| Riwayat pembayaran | ✅ 1 transaksi seed Rp450.000 QRIS; setelah uji 4 transaksi urut terbaru (termasuk "Kedaluwarsa") |
| Detail tagihan Fikri | ✅ INV-2026-0104, rincian 4 sesi × Rp75.000, sisa Rp300.000 |
| Bayar sebagian Rp100.000 | ✅ `POST /bayar` 200 → "Pembayaran diterima", VA BCA, sisa Rp200.000, URL `?trx=TRX-20261128-8843` |
| Muat ulang halaman hasil | ✅ `GET /wali/pembayaran/TRX-20261128-8843` 200, hasil yang sama tampil |
| Bayar dengan `?hasil=gagal` | ✅ "Pembayaran gagal", status tagihan tetap Sebagian; "Coba Bayar Lagi" → formulir, `trx` hilang dari URL |
| Bayar penuh Rp200.000 | ✅ "Pembayaran berhasil", QRIS, Lunas; tagihan hilang dari daftar; halaman bayar → "Tagihan sudah lunas" |
| Tagihan wali lain (`bill-dimas-overdue`) → 404 | ✅ "Tagihan tidak ditemukan" |
| `?trx=` milik tagihan lain / tidak dikenal | ✅ Diabaikan, formulir bayar tampil |
| Nominal melebihi sisa (sisa diubah lewat DB saat formulir terbuka) → 400 | ✅ Toast "Nominal pembayaran tidak valid. Tidak ada dana yang ditarik.", formulir dimuat ulang dengan sisa terbaru (`a068b64`) |

Data uji sudah dibersihkan: 4 transaksi (TRX-20261128-8843 s.d. 8846, termasuk satu Rp50.000 yang terkirim tak sengaja saat menyiapkan uji 400) dan 3 notifikasi "Pembayaran berhasil" dihapus; tagihan Aisyah (Rp450.000, sebagian) dan Fikri (Rp0, belum bayar) dikembalikan beserta `updatedAt` aslinya. Jumlah kembali ke 2 transaksi, 10 notifikasi / 15 log.

#### 14. `feature/keuangan-integration` ✅

Pengelola menghitung dan mencatat pembayaran honor tutor, melihat laporan keuangan, mengunduh laporan, dan mencatat pembayaran tagihan manual.

| Method | Endpoint | File FE | Commit |
| --- | --- | --- | --- |
| GET | `/pengelola/honor` | `keuangan/api/honor.ts` (`getHonorRecap`; query `bulan`) | `4c2bbcf` |
| POST | `/pengelola/honor/hitung` | `keuangan/api/honor.ts` (`calculateHonor`; body `{ bulan }`) | `59cdaf2` |
| GET | `/pengelola/honor/:bulan/:tutorId` | `keuangan/api/honor.ts` (`getHonorDetail`; 404 → "Rincian honor tidak ditemukan" lewat `isHonorNotFoundError`) | `9a3aa74` |
| POST | `/pengelola/honor/:bulan/:tutorId/bayar` | `keuangan/api/honor.ts` (`recordHonorPayment`; multipart `method`, `paidAt`, `amount` (kumulatif), file `proof`; progres unggah asli) | `1966da5` |
| GET | `/pengelola/laporan-keuangan` | `keuangan/api/laporan.ts` (`getFinanceSummary`; query `bulan`) | `9967217` |
| POST | `/pengelola/laporan-keuangan/unduh` | `keuangan/api/laporan.ts` (`generateReport`; body `{ month, type, format }`; respons JSON `{ name, size, url }`, bukan blob; `url` relatif dijadikan absolut ke host BE; timeout 60 detik) | `0bc964a` |
| GET | `/pengelola/tagihan` | `keuangan/api/laporan.ts` (`getStudentBills`; query `bulan`) | `e749f4d` |
| GET | `/pengelola/tagihan/:id` | `keuangan/api/laporan.ts` (`getStudentBill`; 404 lewat `isReportNotFoundError`) | `c82830d` |
| POST | `/pengelola/tagihan/:id/pembayaran` | `keuangan/api/laporan.ts` (`recordManualPayment`; JSON `{ amount, paidAt, method, proof?: { name, size } }`; 422 → toast pesan BE + tagihan dimuat ulang) | `cdf0fb8`, `9f380b4` (muat ulang tagihan) |

Perbaikan selama integrasi:

- **Unggah bukti pembayaran** (honor & tagihan manual) sebelumnya memakai `uploadDocumentation` → `POST /tutor/dokumentasi`. Endpoint itu dikunci `@Roles('tutor')`, jadi dari akun pengelola pasti 403. Sekarang file hanya divalidasi di FE (JPG/PNG/PDF ≤ 5 MB): bukti honor dikirim sebagai file multipart `proof` saat simpan (progres tampil di kotak file), bukti tagihan manual dikirim sebagai `{ name, size }` karena BE memang tidak menerima file (temuan #35). Catatan UI: kotak file tetap bertuliskan "File berhasil diunggah" begitu file dipilih, padahal baru dikirim saat simpan.
- **Ukuran laporan**: laporan dari BE berukuran KB, sehingga format "0 MB" diganti "2 KB" untuk file < 1 MB.
- **`?unduh=gagal`** (hanya development) tetap disimulasikan di FE tanpa memanggil BE.

Mock dihapus: `src/lib/data/keuangan.ts`, kelas `HonorNotFoundError`/`ReportNotFoundError`, estimasi honor `HONOR_ESTIMATE`, dan dari presensi: `finalByTutor`, `finalProgress`, `buildOverview`, `isReadyForFinal`, `otherTutors`, konstanta `BUDI`, tipe `Counts`/`FinalByTutor`/`Recap`/`TutorProfile`.

Temuan terkait (lihat bagian 4): #34 (pembayaran honor), #35 (pembayaran tagihan manual).

**Hasil uji manual di browser (28 Nov 2026, akun seed `ila`):**

| Skenario | Hasil |
| --- | --- |
| Honor November belum dihitung | ✅ "12 dari 27 presensi sudah final" |
| Honor Oktober (seed) | ✅ Rp7.080.000, 118 sesi, 3 tutor lunas |
| Hitung rekap November | ✅ Toast "3 tutor · total Rp700.000": Budi 8 × 60rb, Dimas 2 × 60rb, Nadia 2 × 50rb (sesuai tarif DB); BE kirim notifikasi ke 3 tutor |
| Rincian honor Kak Budi | ✅ Matematika 3 sesi + IPA 5 sesi, Rp480.000, metode Tunai |
| Catat pembayaran sebagian Rp200.000 + bukti PNG | ✅ `POST` multipart 200, "Dibayar sebagian", file tersimpan di `uploads/` |
| Catat sisa Rp280.000 | ✅ Lunas, nominal tercatat Rp480.000 (kumulatif) |
| Laporan keuangan November | ✅ Tagihan Rp900.000 (1 lunas, 1 belum), diterima Rp600.000 / 2 transaksi, honor Rp700.000, dibayar 1 dari 3 tutor, bagian lembaga Rp200.000 |
| Unduh laporan lengkap PDF | ✅ Toast "Laporan_Keuangan_Nov2026.pdf (2 KB)"; URL absolut `http://localhost:4000/uploads/…pdf` membalas 200 `application/pdf` |
| Unduh dengan `?unduh=gagal` | ✅ Toast "Laporan gagal dibuat" + "Coba lagi" |
| Daftar tagihan siswa | ✅ Rp600 rb dari Rp900 rb, Fikri belum bayar Rp300.000, 1 lunas |
| Rincian tagihan Aisyah | ✅ 2 transaksi QRIS (Rp450.000 + Rp150.000), lunas |
| Catat pembayaran manual Fikri Rp100.000 + bukti | ✅ Sebagian, sisa Rp200.000, riwayat "Tunai di LBB · Dicatat manual"; BE kirim notifikasi ke wali |
| Nominal melebihi sisa → 422 (transaksi diubah lewat DB saat formulir terbuka) | ✅ Toast "Nominal pembayaran tidak valid. Isian Anda tetap tersimpan."; sisa di formulir langsung diperbarui (`9f380b4`) |
| Honor tutor yang tidak ada di rekap → 404 | ✅ "Rincian honor tidak ditemukan" |
| Tagihan tidak ada → 404 | ✅ "Tagihan tidak ditemukan" |

Data uji sudah dibersihkan: rekap honor November (1 rekap, 3 baris, 1 pembayaran), 4 notifikasi (3 rekap honor tutor, 1 pembayaran wali), 3 `File` + berkasnya di `uploads/` (2 bukti honor, 1 laporan PDF), 1 transaksi manual; tagihan Fikri dikembalikan ke Rp0 belum bayar (`updatedAt` asli). Jumlah kembali ke baseline sebelum uji (1 rekap, 3 transaksi, 1 file, 12 notifikasi, 16 log). Transaksi QRIS Rp150.000 Aisyah (28 Nov 09:39) bukan data uji Claude dan tidak disentuh.

#### 15. `feature/data-master-integration` ✅

Pengelola mengelola data tutor (lihat, tambah, ubah, nonaktifkan) dan data siswa (lihat, nonaktifkan).

| Method | Endpoint | File FE | Commit |
| --- | --- | --- | --- |
| GET | `/pengelola/tutor` | `data-master/api/data-master.ts` (`getTutors`; query `query`, `subject`, `district`, `status` dari `?q=&mapel=&lokasi=&status=`) | `7b27f9d` |
| POST | `/pengelola/tutor` | `data-master/api/data-master.ts` (`saveTutor` tanpa id; 409 `duplicate_field` email → error di field email lewat `isDuplicateEmailError`) | `46934f1` |
| GET | `/pengelola/tutor/:id` | `data-master/api/data-master.ts` (`getTutor`; 404 → "Tutor tidak ditemukan" lewat `isNotFoundError`) | `6d0b986` |
| PUT | `/pengelola/tutor/:id` | `data-master/api/data-master.ts` (`saveTutor` dengan id; 409 sama seperti POST) | `d2a674e` |
| PATCH | `/pengelola/tutor/:id/status` | `data-master/api/data-master.ts` (`setTutorStatus`; 409 `active_schedule` + `details.schedules` → dialog "belum bisa dinonaktifkan" lewat `activeSchedulesOf`) | `0e73dc2` |
| GET | `/pengelola/siswa` | `data-master/api/data-master.ts` (`getStudents`; `query` mencakup nama wali) | `fb32bff` |
| GET | `/pengelola/siswa/:id` | `data-master/api/data-master.ts` (`getStudent`) | `a655773` |
| PATCH | `/pengelola/siswa/:id/status` | `data-master/api/data-master.ts` (`setStudentStatus`; 409 `active_schedule` seperti tutor) | `4d084bb` |

Layar profil memeriksa jumlah jadwal yang diketahui (`tutor.activeSchedules`, `student.lessons.length`) lebih dulu dan langsung menampilkan dialog gagal bila > 0, tanpa memanggil BE. 409 dari BE tetap ditangani untuk data yang sudah basi.

Mock dihapus: array `tutors`/`students` dan `tutorDirectory`/`studentDirectory`/`lessonDirectory` dari `src/lib/data/data-master.ts` (yang tersisa hanya konstanta form & filter: mapel, jenjang, hari, kecamatan, radius layanan), kelas `NotFoundError`/`DuplicateEmailError`/`ActiveScheduleError`, helper `findTutor`/`findStudent`/`districtOf`/`matches`/`byStatus`.

Temuan terkait (lihat bagian 4): #8 (tutor tanpa email), #36.

**Hasil uji manual di browser (28 Nov 2026, akun seed `ila`):**

| Skenario | Hasil |
| --- | --- |
| Daftar tutor | ✅ 6 tutor dari BE; Kak Yoga "tarif belum diatur" |
| Filter `?q=budi&mapel=IPA&status=aktif` | ✅ `query=budi&subject=IPA&status=aktif` terkirim, 1 hasil |
| Profil Kak Budi | ✅ Kontak, kualifikasi, ketersediaan, honor; 3 siswa aktif |
| Nonaktifkan Kak Budi (5 jadwal) | ✅ Dialog "belum bisa dinonaktifkan · 5 jadwal" dari data profil (tanpa request) |
| Nonaktifkan Kak Laila saat datanya basi (pasangan aktif dipindah ke Laila lewat DB setelah profil dimuat) | ✅ `PATCH` 409 `active_schedule` → dialog "Masih ada 1 jadwal les aktif"; pasangan dikembalikan |
| Tambah tutor | ✅ `POST` → profil "Kak Uji Claude Tutor" ("Kak" dari BE), kecamatan Kamal diturunkan dari alamat, akun login `uji.claude.tutor` dibuat |
| Ubah dengan email milik akun lain | ✅ `PUT` 409 → "Email sudah dipakai akun lain. Gunakan email berbeda." di field email |
| Ubah tarif Rp55.000 → Rp65.000 | ✅ Tersimpan, kembali ke profil |
| Nonaktifkan / aktifkan kembali tutor uji (0 jadwal) | ✅ Toast "Kak Uji dinonaktifkan" / "aktif kembali" |
| Tutor tidak ada → 404 | ✅ "Tutor tidak ditemukan" |
| Daftar siswa + cari `?q=sari` (nama wali) | ✅ 10 siswa; pencarian wali → 4 siswa (Aisyah, Fikri, Hanpik, Gal Bay) |
| Profil Aisyah | ✅ Sekolah, wali (tertaut ke 4 siswa), 2 les aktif bersama Kak Budi |
| Nonaktifkan Salma (0 jadwal) | ✅ Status Nonaktif, muncul di `?status=nonaktif` dengan "selesai Nov 2026"; aktifkan kembali berhasil |
| Nonaktifkan Aisyah (2 jadwal) | ✅ Dialog "Aisyah belum bisa dinonaktifkan" |
| Siswa tidak ada → 404 | ✅ "Siswa tidak ditemukan" |

Data uji sudah dibersihkan: tutor uji (1 `TutorProfile` + 1 `User`) dihapus; Salma aktif kembali dengan `updatedAt` asli; pasangan `pr-bima` kembali ke Kak Dimas dengan `updatedAt` asli. Jumlah kembali ke 16 user, 6 tutor, 10 siswa, 12 notifikasi, 16 log.

#### 16. `feature/notifikasi-integration` ✅

Lonceng & layar Notifikasi untuk ketiga peran (W9, T7, P14). Bentuk respons sama untuk semua peran: `{ unread, read }`, masing-masing terbaru dulu, maks. 100 baris.

| Method | Endpoint | File FE | Commit |
| --- | --- | --- | --- |
| GET | `/wali/notifikasi` | `notifikasi/api/notifikasi.ts` (`getNotifications`; juga titik merah lonceng lewat `useUnreadNotifications`) | `f91c16d` |
| POST | `/wali/notifikasi/:id/dibaca` | `notifikasi/api/notifikasi.ts` (`markRead`) | `5efd40a` |
| POST | `/wali/notifikasi/dibaca-semua` | `notifikasi/api/notifikasi.ts` (`markAllRead`) | `8d604a4` |
| GET | `/tutor/notifikasi` | `notifikasi/api/notifikasi-tutor.ts` (`getTutorNotifications`) | `1bc5804` |
| POST | `/tutor/notifikasi/:id/dibaca` | `notifikasi/api/notifikasi-tutor.ts` (`markTutorRead`) | `0177ada` |
| POST | `/tutor/notifikasi/dibaca-semua` | `notifikasi/api/notifikasi-tutor.ts` (`markAllTutorRead`) | `161904a` |
| GET | `/pengelola/notifikasi` | `notifikasi/api/notifikasi-pengelola.ts` (`getPengelolaNotifications`) | `6f57ac2` |
| POST | `/pengelola/notifikasi/:id/dibaca` | `notifikasi/api/notifikasi-pengelola.ts` (`markPengelolaRead`) | `847974c` |
| POST | `/pengelola/notifikasi/dibaca-semua` | `notifikasi/api/notifikasi-pengelola.ts` (`markAllPengelolaRead`) | `56fd078` |

Tiga file per peran dipertahankan (bukan satu fungsi generik) supaya nama ekspor yang dipakai banyak layar (`use*UnreadNotifications`, `*NotificationsQuery`) tidak berubah. Alias `read`/`read-all` tidak dipakai (temuan #3).
`NotificationScreen` kini memakai ikon lonceng sebagai cadangan bila `kind` dari BE tidak ada di daftar ikon peran tersebut (temuan #37).

Mock dihapus: `src/lib/data/notifikasi.ts`, `src/lib/data/jadwal-tutor.ts`, `src/lib/data/presensi.ts`, contoh `changeRequests` di `src/lib/data/jadwal.ts`, `addNotification`, notifikasi turunan FE (validasi wali, presensi terlewat & pengingat tutor, notifikasi contoh pengelola), helper `tutorSessionsOn`, `snapshotTutorSessions`, `listRequestsForReview`. Akibatnya `getAttendance` tidak lagi dipanggil berulang dari notifikasi wali (catatan branch #11).

Temuan terkait (lihat bagian 4): #37 (jenis & notifikasi otomatis), #38 (tandai dibaca ID tak dikenal).

**Hasil uji manual di browser (30 Nov 2026, akun seed `sari.wulandari`, `budi.santoso`, `ila`):**

| Skenario | Hasil |
| --- | --- |
| Wali: daftar | ✅ 4 baru + 1 sebelumnya, sama dengan DB |
| Wali: ketuk "Tagihan bulan ini belum lunas" | ✅ `POST …/dibaca` → membuka `/wali/tagihan/bill-aisyah-current`; kembali → pindah ke "Sebelumnya" |
| Wali: Tandai semua dibaca | ✅ Toast "Semua notifikasi ditandai dibaca", semua ke "Sebelumnya", tombol hilang |
| Tutor: daftar | ✅ 2 baru dari BE; `kind: validasi` tampil dengan ikon lonceng cadangan; `status` "sedang ditinjau Pengelola" tampil menggantikan waktu |
| Tutor: ketuk "Keberatan dari wali" | ✅ Membuka `/tutor/presensi/status`, notifikasi jadi dibaca |
| Tutor: Tandai semua dibaca | ✅ Semua ke "Sebelumnya" |
| Pengelola: daftar | ✅ 3 baru (2 `pendaftaran` + 1 `les` dari seed dengan ikon cadangan) |
| Pengelola: ketuk pendaftaran Gal Bay | ✅ Membuka detail `REG-2026-0012`, notifikasi jadi dibaca |
| Pengelola: Tandai semua dibaca | ✅ Semua ke "Sebelumnya" |
| Console | ✅ Tidak ada error |

Catatan data seed (bukan integrasi): notifikasi "Tagihan bulan ini belum lunas" menaut ke tagihan yang sudah lunas, dan "Keberatan dari wali" milik Kak Budi tidak punya presensi berstatus keberatan (status presensi menunjukkan Keberatan 0).

Data uji sudah dibersihkan: uji ini tidak membuat baris baru; `readAt` 9 notifikasi yang ditandai dibaca selama uji dikembalikan ke `null`. Hasil `id, readAt` identik dengan snapshot sebelum uji (12 notifikasi, 1 sudah dibaca).

#### 17. `feature/pengaturan-notifikasi-integration` ✅

Pengelola mengatur pengingat otomatis & notifikasi kejadian (P12), lalu memantau dan mengirim ulang riwayat pengiriman (P13).

| Method | Endpoint | File FE | Commit |
| --- | --- | --- | --- |
| GET | `/pengelola/pengaturan-notifikasi` | `pengaturan-notifikasi/api/pengaturan-notifikasi.ts` (`getNotificationSettings`) | `1beda84` |
| GET | `/pengelola/pengaturan-notifikasi/:id` | `pengaturan-notifikasi/api/pengaturan-notifikasi.ts` (`getNotificationSetting`; 404 → "Pengaturan tidak ditemukan" lewat `isNotFoundError`) | `8204bcf` |
| PUT | `/pengelola/pengaturan-notifikasi/:id` | `pengaturan-notifikasi/api/pengaturan-notifikasi.ts` (`saveNotificationSetting`, isian sebagian; 422 + `details.variables` → banner & field merah lewat `invalidTemplateVariables`, temuan #5) | `983bfc5` |
| GET | `/pengelola/riwayat-notifikasi` | `riwayat-notifikasi/api/riwayat-notifikasi.ts` (`getNotificationLogs`; query `status`, `jenis`, `periode` dari `?status=&jenis=&periode=`; `periode` selalu dikirim karena default BE `bulan-ini`, FE `hari-ini`) | `002a927` |
| POST | `/pengelola/riwayat-notifikasi/kirim-ulang` | `riwayat-notifikasi/api/riwayat-notifikasi.ts` (`resendAllFailed`; body `{ jenis?, periode }`, respons `{ sent, stillFailed }`) | `b537b01` |
| GET | `/pengelola/riwayat-notifikasi/:id` | `riwayat-notifikasi/api/riwayat-notifikasi.ts` (`getNotificationLog`; 404 → "Log notifikasi tidak ditemukan") | `eb716ea` |
| POST | `/pengelola/riwayat-notifikasi/:id/kirim-ulang` | `riwayat-notifikasi/api/riwayat-notifikasi.ts` (`resendNotification`; 409 `resend_failed` + `details.reason` → toast "… Perbarui kontak penerima" lewat `resendFailureReason`) | `b50f9dd` |

Toast gagal (switch di daftar, simpan, kirim ulang semua) kini menampilkan pesan dari BE lewat `getErrorMessage`, bukan teks tetap "Periksa koneksi".

Mock dihapus: `src/lib/data/pengaturan-notifikasi.ts`, `src/lib/data/riwayat-notifikasi.ts`, kelas `NotFoundError`/`InvalidTemplateError` (pengaturan) dan `NotFoundError`/`ResendFailedError` (riwayat), helper `findSetting`, `findLog`, `attempt`, `inPeriod`. `assertMockAllowed` dari `src/lib/data/mock.ts` kini hanya dipakai API dashboard (branch #18).

Temuan terkait (lihat bagian 4): #5 (bentuk `details`), #39.

**Hasil uji manual di browser (30 Nov 2026, akun seed `ila`):**

| Skenario | Hasil |
| --- | --- |
| Daftar pengaturan | ✅ 2 pengingat + 5 kejadian dari BE, ringkasan waktu/kanal sesuai DB |
| Switch "Rekap honor siap" (nonaktif → aktif) | ✅ `PUT { enabled: true }` → toast "Rekap honor siap diaktifkan", DB `enabled = true` |
| Ubah "Pengingat presensi": template memakai `{jam}` yang dihapus dari `variables` di DB saat form terbuka → 422 | ✅ Banner "Template belum bisa disimpan · Variabel {jam} tidak dikenal" + pesan di bawah kolom |
| Simpan lagi setelah variabel dikembalikan | ✅ Kembali ke daftar; template baru tersimpan di DB |
| Pengaturan tidak ada → 404 | ✅ "Pengaturan tidak ditemukan" |
| Riwayat `?periode=7-hari` | ✅ 3 gagal + 11 terkirim (log Oktober tidak ikut), sama dengan DB |
| Filter `?periode=bulan-ini&jenis=pengingat-presensi&status=gagal` | ✅ `status`, `jenis`, `periode` terkirim; 2 log |
| Kirim ulang log permanen (`log-1`, nomor tidak aktif) → 409 | ✅ Toast "Notifikasi masih gagal terkirim · Nomor WhatsApp tidak aktif. Perbarui kontak…"; percobaan 3 → 4 |
| Kirim ulang log sementara (`log-2`) | ✅ Kembali ke daftar; log pindah ke Terkirim "dikirim ulang 10.59" |
| Kirim ulang semua (1 sementara + 2 permanen) | ✅ Respons `{ sent: ["Andi Saputra"], stillFailed: 2 }`; daftar dimuat ulang |
| Kirim ulang semua (hanya permanen) | ✅ Toast "Notifikasi masih gagal terkirim · Kontak penerima tidak valid…" |
| Log tidak ada → 404 | ✅ "Log notifikasi tidak ditemukan" |
| Console | Hanya 404/409/422 yang memang diharapkan |

Data uji sudah dibersihkan: tabel `NotificationSetting` (7 baris) dan `NotificationLog` (16 baris) dikembalikan dari dump sebelum uji dalam satu transaksi; dump sesudahnya identik. Tabel `Notification` tidak berubah (12 baris).

#### 18. `feature/dashboard-integration` ✅

Beranda ketiga peran (W1, T1, P1).

| Method | Endpoint | File FE | Commit |
| --- | --- | --- | --- |
| GET | `/wali/dashboard` | `dashboard/api/wali-dashboard.ts` (`getWaliDashboard`; query `siswa` dari pemilih anak; `routineId` dilengkapi dari `GET /wali/jadwal`) | `a83e6f3` |
| GET | `/tutor/dashboard` | `dashboard/api/tutor-dashboard.ts` (`getTutorDashboard`) | `e02292c`, `d2e8903` (les berikutnya tidak diulang di `upcoming`) |
| GET | `/pengelola/dashboard` | `dashboard/api/pengelola-dashboard.ts` (`getPengelolaDashboard`) | `cd6dc53` |

Penyesuaian sementara di FE (temuan #40):
- `presentTasks` (`dashboard/api/tasks.ts`) menurunkan `actionLabel`/`primary` dari `id` tugas BE (`verifikasi`, `cocokkan`, `final`, `keberatan`, `presensi`, `validasi`, `tagihan`). Akhiran deskripsi "· N lewat jatuh tempo" dipisah menjadi `highlight` + `urgent` bila N > 0, dan dibuang bila N = 0.
- `routineId` sesi wali kini opsional di tipe. Bila BE tidak mengirimnya, FE mengambil `GET /wali/jadwal?siswa=` (1 request tambahan) dan mencocokkan per ID sesi. Sesi di luar 7 hari ke depan tetap tanpa `routineId`, dan tautannya diarahkan ke `/wali/jadwal`.
- `weekSchedule` (wali) dan `upcoming` (tutor) dari BE ikut memuat les berikutnya. FE membuangnya supaya tidak tampil dua kali.

Mock dihapus: `src/lib/data/dashboard.ts`, `assertMockAllowed` & `delay` di `src/lib/data/mock.ts` (tersisa `at` untuk contoh di `src/lib/data/jadwal.ts`). Tidak ada lagi fungsi `get…()` yang memakai data mock.

Temuan terkait (lihat bagian 4): #1 (pendaftaran berjalan masih dari `/wali/pendaftaran/terbaru`), #40.

**Hasil uji manual di browser (30 Nov 2026, akun seed `ila`, `sari.wulandari`, `budi.santoso`):**

| Skenario | Hasil |
| --- | --- |
| Pengelola | ✅ Perlu tindakan: verifikasi 4, cocokkan 1, final 9 (keberatan 0 tidak tampil); hari ini 1 sesi / 1 tutor / 0 presensi; tagihan November Rp600 rb dari Rp900 rb (1 lunas, 1 belum bayar). Semua sama dengan DB; tombol "Verifikasi"/"Cocokkan" tampil |
| Wali (Aisyah) | ✅ Validasi 2 sesi; les berikutnya Matematika Rabu 2 Des tidak diulang di daftar minggu ini; riwayat 5 sesi |
| Wali: tautan jadwal | ✅ `/wali/jadwal/ps-pr-aisyah-matematika` (+ `/ubah`) dan `/wali/jadwal/ps-pr-aisyah-ipa`, sama dengan `PairSession` di DB |
| Wali: ganti ke Fikri | ✅ `GET /wali/dashboard?siswa=s-fikri`; "Bayar tagihan" paling atas dengan ikon merah, tombol primary, sorotan "1 lewat jatuh tempo", Rp300.000 (sama dengan DB) |
| Tutor | ✅ "Isi presensi 2 sesi" dengan tombol primary "Isi Presensi"; jadwal berikutnya IPA · Dimas hari ini; rekap 18 terlaksana / 14 / 4 / 0 (sama dengan layar status presensi) |
| Tutor: daftar berikutnya | ⚠️ → ✅ Sebelumnya les berikutnya tampil dua kali; diperbaiki `d2e8903` |
| Console | ✅ Tidak ada request gagal dari beranda |

Uji hanya membaca data; DB tidak berubah.

</details>
