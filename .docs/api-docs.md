# Laporan Integrasi FE ↔ BE · PINTARA

Untuk: tim Backend (`Pintara-Backend`) · Dari: tim Frontend (`pintara-frontend`) · Diperbarui 3 Desember 2026

## 1. Konteks

- **Integrasi selesai.** 105 endpoint BE yang dibutuhkan layar sudah disambungkan ke FE tanpa data mock; 11 endpoint lain tidak dipakai karena alias/duplikat, cek server, atau pemicu manual (Lampiran A).
- **Revisi API 3 Desember 2026.** 38 dari 41 temuan sudah diperbaiki BE (`Pintara-Backend` @ `c5c850a`) dan disesuaikan FE di cabang `feature/api-revision`. Temuan yang selesai dihapus dari dokumen ini; riwayatnya ada di `Pintara-Backend/docs/CONTRACT.md` (Lampiran · Status 40 Temuan) dan di riwayat git dokumen ini.
- **Isi dokumen.** Bagian 3–4: **3 pekerjaan BE yang masih terbuka**, lengkap dengan endpoint dan payload yang dibutuhkan FE. Bagian 5: kontrak yang sudah dipakai FE. Lampiran A: status semua endpoint. Lampiran B: riwayat uji integrasi.
- **Penomoran.** Pekerjaan tetap memakai nomor temuan asli (#36, #39, #41) supaya cocok dengan komentar `temuan #N` di kode FE dan pesan commit. Nomor lain yang muncul di bagian 5 dan lampiran merujuk temuan yang sudah selesai.
- **Lokasi kode** relatif terhadap `Pintara-Backend/src/`, nomor baris per commit `c5c850a`.

## 2. Cara membaca

| Prioritas | Arti |
| --- | --- |
| 🔴 Kritis | Alur pengguna terhambat, data bisa rusak, atau ada celah keamanan. Mohon dikerjakan lebih dulu. |
| 🟡 Penting | Proses bisnis belum lengkap atau perilaku yang terlihat pengguna tidak sesuai kenyataan. |
| 🟢 Kecil | Kerapian kontrak, dokumentasi, lingkungan lokal. |

Setiap pekerjaan di bagian 4 berisi **Lokasi**, **Masalah**, **Dampak**, **Endpoint yang perlu dikerjakan**, **Payload yang dibutuhkan FE**, **Kode error**, dan **Rencana FE**. Kolom **Status** di bagian 3 mohon diisi tim BE (mis. `✅ selesai di <commit>`, `⏳ dikerjakan`, `💬 perlu diskusi`, `❌ tidak dikerjakan + alasan`).

**Mohon kabari tim FE** bila bentuk respons atau kode error berbeda dari usulan di bagian 4, atau bila mengubah kontrak yang tercantum di bagian 5.

## 3. Ringkasan & pelacakan

| Prioritas | Jumlah | Nomor |
| --- | --- | --- |
| 🔴 Kritis | 1 | #36 |
| 🟡 Penting | 2 | #41, #39 |

| # | Prioritas | Area | Pekerjaan BE | Endpoint | Status |
| --- | --- | --- | --- | --- | --- |
| 36 | 🔴 | Akun | Password sementara acak per akun, dikirim ke pengguna, wajib diganti saat pertama masuk | `POST /pengelola/tutor`, `POST /pengelola/akun`, `POST /pengelola/akun/:id/reset-password`, `POST /auth/login`, `GET /auth/me`, **baru** `POST /auth/ganti-password` | ⏳ |
| 41 | 🟡 | Penawaran | Tutor melihat dan menjawab penawaran di aplikasi | **baru** `GET /tutor/penawaran`, `GET /tutor/penawaran/:id`, `POST /tutor/penawaran/:id/terima`, `POST /tutor/penawaran/:id/tolak`; `GET /tutor/dashboard` | ⏳ |
| 39 | 🟡 | Notifikasi | Pesan WhatsApp/email benar-benar dikirim, termasuk kirim ulang | `POST /pengelola/riwayat-notifikasi/:id/kirim-ulang`, `POST /pengelola/riwayat-notifikasi/kirim-ulang` | ⏳ |

**Ketergantungan.** Pengiriman kredensial (#36) dan pesan penawaran (#41 d) memakai saluran pengiriman yang sama dengan #39. Kontrak endpoint #36 dan #41 bisa dikerjakan lebih dulu; selama #39 belum selesai, hasil pengiriman dilaporkan apa adanya lewat `credentialDelivery.status` dan Riwayat Notifikasi.

## 4. Detail pekerjaan

### 4.1 🔴 Kritis

#### #36 · Kredensial akun: password sementara sama untuk semua akun dan tidak pernah dikirim

- **Lokasi:** `modules/pengelola/pengelola.service.ts:78` (`TEMP_PASSWORD = 'pintara123'`), `:1584` (`createTutor`), `:1823` (`createAccount`), `:1892` (`resetAccountPassword`); `modules/auth/` (belum ada ganti password).
- **Masalah:** Setiap akun baru (tutor dari Data Master, akun dari Manajemen Akun) dan setiap reset password memakai password yang sama, `pintara123`. Password itu tidak dikirim ke mana pun karena belum ada pengiriman email/WhatsApp, padahal komentar `resetAccountPassword` menyatakan password dikirim ke email. Pengguna juga tidak punya cara mengganti password sendiri.
- **Dampak:** Siapa pun yang tahu pola ini bisa masuk ke akun mana pun, dan pemilik akun tidak bisa mengamankannya. FE terpaksa menampilkan "Password sementara dikirim ke …" (Detail Akun) dan landing page menjanjikan "informasi masuknya dikirim ke email Anda", keduanya tidak sesuai kenyataan.

**Endpoint yang perlu dikerjakan**

| Method | Endpoint | Perubahan |
| --- | --- | --- |
| POST | `/pengelola/tutor` | Buat password acak per akun, kirim ke email (cadangan: WhatsApp), set `mustChangePassword = true`, tambahkan `credentialDelivery` di respons |
| POST | `/pengelola/akun` | Sama dengan `/pengelola/tutor` |
| POST | `/pengelola/akun/:id/reset-password` | Password acak baru, kirim, set `mustChangePassword = true`, tambahkan `credentialDelivery` di respons |
| POST | `/auth/login` | Tambahkan `mustChangePassword` di respons |
| GET | `/auth/me` | Tambahkan `mustChangePassword` di respons |
| POST | `/auth/ganti-password` | **Baru.** Semua peran, butuh token |

**Payload yang dibutuhkan FE**

Respons `POST /pengelola/tutor` dan `POST /pengelola/akun`: bentuk yang sekarang, ditambah

```json
{
  "credentialDelivery": {
    "channel": "email",
    "to": "tutor@contoh.id",
    "status": "terkirim"
  }
}
```

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `credentialDelivery.channel` | `"email"` \| `"whatsapp"` | Saluran yang dipakai |
| `credentialDelivery.to` | `string` | Alamat email atau nomor WhatsApp tujuan |
| `credentialDelivery.status` | `"terkirim"` \| `"gagal"` | Hasil pengiriman. Gagal kirim **bukan** error HTTP: akun tetap dibuat |
| `credentialDelivery.reason` | `string?` | Alasan singkat bila `gagal` |
| `credentialDelivery.logId` | `string?` | ID baris Riwayat Notifikasi (jenis `kredensial-akun`) agar bisa dikirim ulang |

Respons `POST /pengelola/akun/:id/reset-password`:

```json
{
  "email": "tutor@contoh.id",
  "credentialDelivery": { "channel": "email", "to": "tutor@contoh.id", "status": "terkirim" }
}
```

Respons `POST /auth/login` dan `GET /auth/me`: bentuk yang sekarang, ditambah `"mustChangePassword": true | false`.

Body `POST /auth/ganti-password`:

```json
{ "currentPassword": "password-sementara", "newPassword": "password-baru-min-8" }
```

Respons `204`. Setelah berhasil `mustChangePassword` menjadi `false`. Password sementara tidak pernah dikembalikan API.

- **Kode error:** `400 invalid_password` bila `currentPassword` salah; `400 VALIDATION_ERROR` dengan `details: [{ field: "newPassword", message }]` bila kurang dari 8 karakter atau sama dengan password lama.
- **Rencana FE:** toast mengikuti `credentialDelivery` ("Password sementara dikirim ke …" atau "Gagal mengirim password sementara" + tautan ke Riwayat Notifikasi); layar **Ganti Password** yang wajib dibuka setelah login bila `mustChangePassword`, dan tersedia dari menu Akun ketiga peran; teks landing page dan Akun wali disesuaikan.

### 4.2 🟡 Penting

#### #41 · Tutor tidak bisa melihat dan menjawab penawaran di aplikasi

- **Lokasi:** `modules/pengelola/pengelola.service.ts:638` (`sendOffer`: notifikasi tutor `to: '/tutor'`, pesan WA "Konfirmasi di PINTARA"), `:724` (`acceptOffer`), `:740` (`declineOffer`); `modules/tutor/tutor.controller.ts` (belum ada route penawaran).
- **Masalah:** Penawaran hanya bisa dijawab lewat `POST /pengelola/penawaran/:id/diterima` / `/ditolak`, jadi tutor menjawab di luar aplikasi (WA/telepon) lalu pengelola mencatatnya. Tutor hanya menerima notifikasi "Penawaran mengajar baru" yang membuka Beranda tanpa informasi penawaran, sementara pesan WA justru meminta "Konfirmasi di PINTARA".
- **Dampak:** Salah satu langkah proses bisnis PINTARA belum terdigitalisasi. Tutor tidak bisa melihat detail atau menjawab sendiri, jawaban bergantung pada pengelola, dan tidak tercatat siapa yang sebenarnya menjawab.

**Endpoint yang perlu dikerjakan**

Semua endpoint tutor hanya untuk penawaran milik tutor yang login; penawaran tutor lain dibalas `404`.

| Method | Endpoint | Body | Respons |
| --- | --- | --- | --- |
| GET | `/tutor/penawaran` | - | `{ waiting: Offer[], history: Offer[] }` |
| GET | `/tutor/penawaran/:id` | - | `Offer` |
| POST | `/tutor/penawaran/:id/terima` | - | `Offer` |
| POST | `/tutor/penawaran/:id/tolak` | `{ reason, note? }` | `Offer` |
| GET | `/tutor/dashboard` | - | Tambah tugas `penawaran` (lihat di bawah) |

`terima` dan `tolak` memakai ulang `acceptOffer`/`declineOffer`, sehingga dampaknya sama dengan jawaban yang dicatat pengelola: wali diberi tahu dan siswa masuk antrean Atur Jadwal, atau tutor dilepas dan siswa kembali ke antrean pencocokan. Endpoint pengelola `/diterima` dan `/ditolak` tetap ada sebagai cadangan bila tutor menjawab lewat telepon.

**Payload yang dibutuhkan FE**

`Offer` sama dengan respons `/pengelola/penawaran/:id` (`serializeOffer`), ditambah satu field:

```json
{
  "id": "offer-id",
  "registrationId": "registration-id",
  "student": { "name": "Aisyah Putri", "grade": "8", "level": "SMP" },
  "tutor": { "id": "tt-dimas", "name": "Kak Dimas Arya", "shortName": "Kak Dimas" },
  "subjects": ["Matematika"],
  "schedule": "Senin, 16.00",
  "location": "Jl. Trunojoyo",
  "distanceKm": 4.2,
  "rate": 60000,
  "message": "Pesan dari pengelola",
  "sentAt": "2026-12-03T09:41:29.118Z",
  "status": "ditolak",
  "answeredAt": "2026-12-03T10:05:00.000Z",
  "answeredBy": "tutor",
  "decline": { "reason": "jadwal_bentrok", "note": "Senin sore sudah ada les lain" }
}
```

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `answeredBy` | `"tutor"` \| `"pengelola"` | **Baru**, kolom baru di `TutorOffer`. Ada bila `answeredAt` ada |
| `waiting` | `Offer[]` | `status = menunggu_konfirmasi`, terbaru dulu |
| `history` | `Offer[]` | `diterima`/`ditolak`, urut `answeredAt` terbaru dulu |

Body `POST /tutor/penawaran/:id/tolak`, nilai `reason` sama dengan pilihan alasan di FE pengelola:

```json
{ "reason": "jadwal_bentrok", "note": "opsional" }
```

`reason`: `jadwal_bentrok` \| `lokasi_jauh` \| `tidak_menguasai` \| `lainnya`.

Tugas baru di `GET /tutor/dashboard` (bentuk sama dengan tugas lain):

```json
{
  "id": "penawaran",
  "icon": "user-plus",
  "title": "1 penawaran menunggu jawaban",
  "description": "Matematika · Aisyah Putri",
  "count": 1,
  "to": "/tutor/penawaran",
  "actionLabel": "Lihat Penawaran"
}
```

Notifikasi:

| Penerima | `kind` | `title` | `to` |
| --- | --- | --- | --- |
| Tutor (saat dikirim) | `penawaran` (jenis tutor baru) | "Penawaran mengajar baru" | `/tutor/penawaran/:id` |
| Pengelola (saat tutor menjawab) | `penawaran` | "Kak Dimas menerima penawaran" / "Kak Dimas menolak penawaran" | `/pengelola/les/penawaran/:id` |

Pesan WhatsApp ke tutor diganti menjadi ajakan membuka penawaran di aplikasi (pengiriman nyata mengikuti #39).

- **Kode error:** `404 NOT_FOUND` bila penawaran tidak ada atau milik tutor lain; `409 already_answered` bila sudah dijawab (oleh tutor atau pengelola); `400 VALIDATION_ERROR` bila `reason` tidak dikenal.
- **Opsional:** batas waktu jawab (mis. 2×24 jam) yang diingatkan job pengingat, dengan field `expiresAt` di `Offer`.
- **Rencana FE:** layar tutor **Daftar Penawaran**, **Detail Penawaran** (Terima/Tolak), dan **form alasan penolakan**; kartu tugas di Beranda tutor; ikon jenis notifikasi `penawaran`; label "Dijawab oleh tutor/pengelola" di Detail Penawaran pengelola. Desain Figma menyusul.

#### #39 · Pengiriman WhatsApp/email masih simulasi

- **Lokasi:** `modules/shared/notifications.service.ts` (`logEvent`), `modules/pengelola/pengelola.service.ts:2439` (`resendNotification`), `:2470` (`resendAllNotifications`).
- **Masalah:** Semua pesan WhatsApp/email hanya dicatat di `NotificationLog` dengan status `terkirim`, tanpa benar-benar dikirim. Kirim ulang hanya mengubah status menjadi `terkirim`; status `gagal` hanya berasal dari seed.
- **Dampak:** Riwayat Notifikasi menampilkan "Terkirim" padahal tidak ada pesan yang sampai. Pengiriman kredensial (#36) dan pesan penawaran (#41) bergantung pada saluran ini.

**Endpoint yang perlu dikerjakan**

Tidak ada endpoint baru. Yang berubah adalah perilaku `logEvent` dan kedua endpoint kirim ulang:

| Method | Endpoint | Perubahan |
| --- | --- | --- |
| POST | `/pengelola/riwayat-notifikasi/:id/kirim-ulang` | Kirim ulang lewat penyedia; status dari hasil penyedia |
| POST | `/pengelola/riwayat-notifikasi/kirim-ulang` | Sama, per log |

Kebutuhan di luar kode: penyedia WhatsApp (gateway) dan SMTP/email, kredensialnya di env dan `.env.example`.

**Payload yang dibutuhkan FE**

Bentuk respons tetap (`NotificationLog` dan `{ sent, stillFailed }`). Yang dibutuhkan FE adalah isinya jujur:

| Field | Keterangan |
| --- | --- |
| `status` | `terkirim` hanya bila penyedia menerima pesan; selain itu `gagal` |
| `reason` / `reasonShort` | Pesan dari penyedia bila `gagal` (mis. "Nomor tidak terdaftar di WhatsApp") |
| `permanent` | `true` bila gagal permanen (kontak tidak valid), sehingga kirim ulang tidak dicoba |
| `simulated` | **Baru, sementara.** `true` selama penyedia belum disambungkan, agar FE bisa menandai log "Simulasi" |

- **Kode error:** tetap `409 resend_failed` dengan `details: { reason, permanent }`.
- **Rencana FE:** tidak ada perubahan kontrak; bila `simulated` dikirim, Riwayat Notifikasi menandai log tersebut "Simulasi".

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
| `already_processed` | 409 | `POST /pengelola/pendaftaran/:id/verifikasi`, `/tolak`, `PUT /pengelola/pendaftaran/:id` (#18), `POST /pengelola/pencocokan/:id`, `POST /pengelola/pengajuan-jadwal/:id`, `POST /wali/presensi/:id/setujui`, `/keberatan`, `/ulasan` (#28), `POST /tutor/pengajuan-jadwal` (#25) | - | `modules/pengelola/pengelola.service.ts:291`, `:351`, `:433`, `:876` |
| `no_match` | 409 | `GET /pengelola/penawaran/draf/:registrationId`, `DELETE /pengelola/pencocokan/:id` (#20) | - | `modules/pengelola/pengelola.service.ts:502` |
| `already_sent` | 409 | `GET /pengelola/penawaran/draf/:registrationId`, `POST /pengelola/penawaran` (#21), `DELETE /pengelola/pencocokan/:id` (#20) | `offerId` | `modules/pengelola/pengelola.service.ts:515` |
| `tutor_unavailable` | 409 | `POST /pengelola/penawaran` | - | `modules/pengelola/pengelola.service.ts:532` |
| `already_answered` | 409 | `POST /pengelola/penawaran/:id/diterima`, `/ditolak` | - | `modules/pengelola/pengelola.service.ts:2402` |
| `schedule_conflict` | 409 | `PUT /pengelola/jadwal`, `POST /pengelola/pengajuan-jadwal/:id` | `conflict` | `modules/pengelola/pengelola.service.ts:726`, `:883` |
| `already_filled` | 409 | `POST /tutor/presensi/:id`, `POST /pengelola/presensi/:id/keberatan` (#32) | - | `modules/tutor/tutor.service.ts:322`, `modules/pengelola/pengelola.service.ts:1101` |
| `not_started` | 400 | `POST /tutor/presensi/:id` | - | `modules/tutor/tutor.service.ts:328` |
| `duplicate_field` | 409 | `POST`/`PUT /pengelola/akun`, `POST`/`PUT /pengelola/tutor` | `field` (`email`/`username`) | `modules/pengelola/pengelola.service.ts:2345`, `:2357` |
| `active_schedule` | 409 | `PATCH /pengelola/tutor/:id/status`, `/siswa/:id/status`, `/akun/:id/status` | `schedules` | `modules/pengelola/pengelola.service.ts:1522`, `:1600`, `:1761` |
| `resend_failed` | 409 | `POST /pengelola/riwayat-notifikasi/:id/kirim-ulang` | `reason` | `modules/pengelola/pengelola.service.ts:2275` |
| (422) | 422 | `PUT /pengelola/pengaturan-notifikasi/:id` | `variables` (#5) | `modules/pengelola/pengelola.service.ts:2196` |

## Lampiran A. Status endpoint per peran

Kolom **File FE** relatif terhadap `pintara-frontend/src/features/`; berguna untuk melihat layar mana yang terdampak bila sebuah endpoint diubah.

| Status | Arti | Jumlah |
| --- | --- | --- |
| ✅ | Terhubung ke BE (mock sudah dihapus) | 105 |
| ⬜ | Belum, fungsi FE masih memakai data mock | 0 |
| ➖ | Tidak perlu disambungkan (alias, duplikat, kanonik dari alias yang dipakai FE, cek server, atau pemicu manual) | 11 |
| | **Total endpoint BE** | **116** |

Endpoint ➖: `GET /health`, `GET /wali/profil`, `GET /wali/jadwal/rutin/:id`, `POST /wali/tagihan/:id/pembayaran`, `POST /pengelola/pengingat/jalankan` (pemicu manual job pengingat, temuan #37b), dan alias `notifikasi/:id/read` + `notifikasi/read-all` untuk ketiga peran (6).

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
| GET | `/wali/pendaftaran` | ✅ | `pendaftaran/api/pendaftaran.ts` | `getOngoingRegistrations`; `?status=berjalan` → kartu "Pendaftaran berjalan" di Beranda (temuan #1, `3b4b345`) |
| GET | `/wali/pendaftaran/terbaru` | ✅ | `pendaftaran/api/pendaftaran.ts` | `getRegistrationStatus()`; `registration: null` → tampilan kosong |
| GET | `/wali/pendaftaran/:id` | ✅ | `pendaftaran/api/pendaftaran.ts` | `getRegistrationStatus(id)`; 404 → "Pendaftaran tidak ditemukan" (temuan #15, `e892351`) |
| GET | `/wali/jadwal` | ✅ | `jadwal/api/jadwal.ts` | `getWaliSchedule` |
| GET | `/wali/jadwal/rutin/:id` | ➖ | - | kanonik dari alias `GET /wali/jadwal/:id` yang dipakai FE |
| GET | `/wali/jadwal/:id` | ✅ | `jadwal/api/jadwal.ts` | `getRoutine`; alias dari `/wali/jadwal/rutin/:id` |
| POST | `/wali/pengajuan-jadwal` | ✅ | `jadwal/api/jadwal.ts` | `submitScheduleChange` |
| GET | `/wali/pengajuan-jadwal/:id` | ✅ | `jadwal/api/jadwal.ts` | `getChangeRequest` |
| GET | `/wali/presensi` | ✅ | `absensi/api/absensi.ts` | `getAttendance` |
| GET | `/wali/presensi/:id` | ✅ | `absensi/api/absensi.ts` | `getSession`; 404 bila presensi belum diisi atau milik wali lain (temuan #29) |
| POST | `/wali/presensi/:id/setujui` | ✅ | `absensi/api/absensi.ts` | `approveSession`; 409 `already_processed` → toast + muat ulang (temuan #28) |
| POST | `/wali/presensi/:id/keberatan` | ✅ | `absensi/api/absensi.ts` | `submitObjection`; 409 `already_processed` (temuan #28) |
| POST | `/wali/presensi/:id/ulasan` | ✅ | `absensi/api/absensi.ts` | `submitReview`; 409 `already_processed` (temuan #28) |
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
| POST | `/wali/notifikasi/:id/dibaca` | ✅ | `notifikasi/api/notifikasi.ts` | `markRead`; 404 ID asing → tujuan tetap dibuka (temuan #38, `8384f72`) |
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
| POST | `/tutor/dokumentasi` | ✅ | `presensi/api/presensi.ts` | `uploadDocumentation`; multipart, field `file`; `url` dikirim ulang di `attachment` presensi (temuan #27, `7a1f9f4`) |
| GET | `/tutor/riwayat` | ✅ | `presensi/api/presensi.ts` | `getTutorHistory` |
| GET | `/tutor/jadwal` | ✅ | `jadwal/api/jadwal-tutor.ts` | `getTutorSchedule` |
| GET | `/tutor/jadwal/:id` | ✅ | `jadwal/api/jadwal-tutor.ts` | `getTutorScheduleSession`; tanpa request tambahan (temuan #23, `4868bad`) |
| POST | `/tutor/pengajuan-jadwal` | ✅ | `jadwal/api/jadwal-tutor.ts` | `submitTutorScheduleChange`; `routineId` = `PairSession`, 409 `already_processed` → "Pengajuan sudah ada" (temuan #25, `d1413a0`) |
| GET | `/tutor/notifikasi` | ✅ | `notifikasi/api/notifikasi-tutor.ts` | `getTutorNotifications` |
| POST | `/tutor/notifikasi/:id/dibaca` | ✅ | `notifikasi/api/notifikasi-tutor.ts` | `markTutorRead`; 404 ID asing → tujuan tetap dibuka (temuan #38) |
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
| PUT | `/pengelola/pendaftaran/:id` | ✅ | `verifikasi/api/verifikasi.ts` | `updateRegistration` (layar Perbaiki Data); 409 `already_processed` → kembali ke detail; 400 → error per field (temuan #18, `9048856`) |
| POST | `/pengelola/pendaftaran/:id/verifikasi` | ✅ | `verifikasi/api/verifikasi.ts` | `verifyRegistration`; 409 `already_processed` |
| POST | `/pengelola/pendaftaran/:id/tolak` | ✅ | `verifikasi/api/verifikasi.ts` | `rejectRegistration`; 409 `already_processed` |
| GET | `/pengelola/pencocokan` | ✅ | `pencocokan/api/pencocokan.ts` | `getMatchingQueue` |
| GET | `/pengelola/pencocokan/:id` | ✅ | `pencocokan/api/pencocokan.ts` | `getMatchingCandidates` |
| POST | `/pengelola/pencocokan/:id` | ✅ | `pencocokan/api/pencocokan.ts` | `selectTutor`; 409 `already_processed` |
| DELETE | `/pengelola/pencocokan/:id` | ✅ | `penawaran/api/penawaran.ts` | `chooseAnotherTutor` ("Pilih Tutor Lain"); 409 `already_sent` → detail penawaran, `no_match` → daftar kandidat (temuan #20, `6aaab05`) |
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
| POST | `/pengelola/honor/:bulan/:tutorId/bayar` | ✅ | `keuangan/api/honor.ts` | `recordHonorPayment`; multipart, field `proof`; `amount` tetap kumulatif, riwayat dari `payments[]` (temuan #34, `f2bb249`) |
| GET | `/pengelola/tutor` | ✅ | `data-master/api/data-master.ts` | `getTutors` |
| POST | `/pengelola/tutor` | ✅ | `data-master/api/data-master.ts` | `saveTutor`; `email` wajib, toast "Akun login dibuat untuk …" (temuan #8, #36a) |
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
| POST | `/pengelola/tagihan/:id/pembayaran` | ✅ | `keuangan/api/laporan.ts` | `recordManualPayment`; multipart dengan field `proof` bila ada bukti, JSON bila tidak (temuan #35, `31e8b69`) |
| GET | `/pengelola/pengaturan-notifikasi` | ✅ | `pengaturan-notifikasi/api/pengaturan-notifikasi.ts` | `getNotificationSettings` |
| GET | `/pengelola/pengaturan-notifikasi/:id` | ✅ | `pengaturan-notifikasi/api/pengaturan-notifikasi.ts` | `getNotificationSetting` |
| PUT | `/pengelola/pengaturan-notifikasi/:id` | ✅ | `pengaturan-notifikasi/api/pengaturan-notifikasi.ts` | `saveNotificationSetting`; 422 `{ variables }` (temuan #5) |
| GET | `/pengelola/riwayat-notifikasi` | ✅ | `riwayat-notifikasi/api/riwayat-notifikasi.ts` | `getNotificationLogs` |
| POST | `/pengelola/riwayat-notifikasi/kirim-ulang` | ✅ | `riwayat-notifikasi/api/riwayat-notifikasi.ts` | `resendAllFailed` |
| GET | `/pengelola/riwayat-notifikasi/:id` | ✅ | `riwayat-notifikasi/api/riwayat-notifikasi.ts` | `getNotificationLog` |
| POST | `/pengelola/riwayat-notifikasi/:id/kirim-ulang` | ✅ | `riwayat-notifikasi/api/riwayat-notifikasi.ts` | `resendNotification`; 409 `resend_failed` |
| GET | `/pengelola/notifikasi` | ✅ | `notifikasi/api/notifikasi-pengelola.ts` | `getPengelolaNotifications` |
| POST | `/pengelola/notifikasi/:id/dibaca` | ✅ | `notifikasi/api/notifikasi-pengelola.ts` | `markPengelolaRead`; 404 ID asing → tujuan tetap dibuka (temuan #38) |
| POST | `/pengelola/notifikasi/dibaca-semua` | ✅ | `notifikasi/api/notifikasi-pengelola.ts` | `markAllPengelolaRead` |
| POST | `/pengelola/notifikasi/:id/read` | ➖ | - | alias bahasa Inggris dari `dibaca`/`dibaca-semua` |
| POST | `/pengelola/notifikasi/read-all` | ➖ | - | alias bahasa Inggris dari `dibaca`/`dibaca-semua` |
| POST | `/pengelola/pengingat/jalankan` | ➖ | - | pemicu manual job pengingat (temuan #37b), tidak dipakai UI |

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
| 19 | `feature/api-revision` | ⏳ belum di-push (15 commit, `3b4b345`–`8384f72`) | 3 baru (+ penyesuaian kontrak) | `pendaftaran`, `penawaran`, `verifikasi`, `jadwal`, `absensi`, `dashboard`, `keuangan`, `presensi`, `data-master`, `notifikasi` |
| | | | **105** (105 ✅ + 0 ⬜) | 11 endpoint ➖ tidak masuk branch mana pun |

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

Mock `src/lib/data/pendaftaran.ts` sudah dihapus. Di-merge lewat PR #11.

**Hasil uji manual di browser (28 Nov 2026, BE + FE lokal, akun seed `yuni.lestari`):**

| Skenario | Hasil |
| --- | --- |
| Form dibuka → `GET /defaults` | ✅ Nama & WhatsApp wali terisi otomatis |
| Submit lengkap → `POST` 200 | ✅ Layar "Pendaftaran terkirim" (REG-2026-0013), tombol "Pantau Status Pendaftaran" ke `status?id=…` |
| Status tanpa `?id` → `GET /terbaru` | ✅ Sebelum submit: pendaftaran ditolak (REG-2026-0107) + alasan; sesudah submit: pendaftaran baru |
| Status `?id` milik sendiri | ✅ Detail + progres tampil |
| Status `?id` milik wali lain (`reg-0121`) | ✅ 404 → "Pendaftaran tidak ditemukan", data tidak bocor |
| Kartu "Pendaftaran berjalan" di Beranda | ✅ Tidak tampil saat terakhir ditolak; tampil setelah submit |
| Nama siswa sama (beda huruf besar/kecil) → 409 | ✅ Banner "Siswa sudah terdaftar", tautan ke status pendaftaran yang ada |
| 422 (body diubah lewat devtools, `studentName: 123`) | ✅ Pindah ke langkah 1, field merah, toast. Lewat UI normal 422 tidak bisa muncul karena zod FE lebih ketat dari DTO BE |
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
| Tab Terverifikasi | ✅ Data BE, urut terbaru dulu (`verifiedAt`) |
| Detail ID tidak ada → 404 | ✅ "Pendaftaran tidak ditemukan" |
| Verifikasi lewat UI | ✅ Status jadi Terverifikasi + toast |
| Verifikasi saat sudah diproses pengelola lain → 409 | ✅ Toast "Pendaftaran sudah diproses", status dimuat ulang |
| Tolak (terverifikasi tanpa tutor) lewat UI | ✅ Status Ditolak, alasan & pesan tampil; sisi wali `GET /wali/pendaftaran/terbaru` ikut `ditolak` |
| Tolak saat sudah ditolak → 409 | ✅ Toast + kembali ke detail berstatus Ditolak |
| Tab Ditolak | ✅ Data BE, urut terbaru dulu |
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

**Hasil uji manual di browser (28 Nov 2026, akun seed `ila`, data uji "Uji Claude Tiga–Tujuh" milik `yuni.lestari`, disiapkan lewat API):**

| Skenario | Hasil |
| --- | --- |
| Tab Penawaran | ✅ Data BE: "Belum dikirim" berisi siswa hasil pencocokan, riwayat dari BE |
| Buat penawaran, slot tutor bentrok → 409 `tutor_unavailable` | ✅ Banner "Kak Budi tidak lagi tersedia" + tombol "Pilih Tutor Lain" |
| "Pilih Tutor Lain" | ✅ Tutor dilepas lewat `DELETE /pengelola/pencocokan/:id`, kembali ke daftar kandidat (`6aaab05`) |
| Kirim penawaran + pesan | ✅ Pindah ke detail, status Menunggu Konfirmasi, pesan tampil |
| Buka lagi halaman buat → 409 `already_sent` | ✅ Redirect ke detail penawaran yang sudah ada |
| Catat Diterima | ✅ Layar "Kak Laila menerima penawaran" |
| Catat Penolakan | ✅ "Penolakan tercatat"; siswa kembali ke `GET /pengelola/pencocokan` |
| Catat Diterima saat sudah dijawab → 409 `already_answered` | ✅ Toast + status dimuat ulang |
| ID penawaran tidak ada → 404 | ✅ "Penawaran tidak ditemukan" |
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
| GET | `/tutor/jadwal/:id` | `jadwal/api/jadwal-tutor.ts` (`getTutorScheduleSession`) | `bdf704c` |
| POST | `/tutor/pengajuan-jadwal` | `jadwal/api/jadwal-tutor.ts` (`submitTutorScheduleChange`; layar baru `jadwal/screens/ajukan-perubahan-tutor.tsx`, route `/tutor/jadwal/:sessionId/ubah`) | `8f32a2d` |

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
| Detail sesi tutor | ✅ Siswa, wali, pertemuan sebelumnya |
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
| Status presensi + ganti bulan (`?bulan=2026-10`) | ✅ Data BE |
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
| Sesi milik wali lain → 403 | ✅ "Sesi tidak ditemukan", data tidak bocor |
| ID tidak ada → 404 | ✅ "Sesi tidak ditemukan" |
| Riwayat Les default | ✅ Aisyah, November: 8 sesi terlaksana (IPA 4, Matematika 4), daftar 5 + "Lihat selengkapnya (3 lainnya)" |
| Riwayat Les `?siswa=s-fikri&bulan=2026-10` | ✅ Parameter terkirim, data Fikri Oktober |
| Console | Hanya 400/403/404 yang memang diharapkan |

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

Nama tutor: layar sebelumnya menulis "Kak Budi" secara tetap (konstanta mock `BUDI`). Kini nama dibaca dari `tutor.name` kiriman BE lewat helper `tutorShortName`.

Mock dihapus: `src/lib/data/rekap-les.ts`, helper `finalizeReadySessions`, `resolveObjection`, kelas `NotFoundError`/`AttendanceError` dan `find` di `presensi/api/presensi.ts`, `addNotification` di `reviewObjection` (notifikasi kini dari BE). Mock yang masih dipertahankan: `buildOverview`, `finalByTutor`, `finalProgress`, `otherTutors`, `snapshotTutorSessions` untuk rekap honor (branch #14) dan notifikasi (branch #16).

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
| Console | Hanya 404/409 yang diharapkan |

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

Temuan terkait (lihat bagian 4): #36 (kredensial akun: password sementara tetap dan belum dikirim).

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

Temuan terkait (lihat bagian 4): #39 (kirim ulang masih simulasi).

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

Mock dihapus: `src/lib/data/dashboard.ts`, `assertMockAllowed` & `delay` di `src/lib/data/mock.ts` (tersisa `at` untuk contoh di `src/lib/data/jadwal.ts`). Tidak ada lagi fungsi `get…()` yang memakai data mock.

**Hasil uji manual di browser (30 Nov 2026, akun seed `ila`, `sari.wulandari`, `budi.santoso`):**

| Skenario | Hasil |
| --- | --- |
| Pengelola | ✅ Perlu tindakan: verifikasi 4, cocokkan 1, final 9 (keberatan 0 tidak tampil); hari ini 1 sesi / 1 tutor / 0 presensi; tagihan November Rp600 rb dari Rp900 rb (1 lunas, 1 belum bayar). Semua sama dengan DB; tombol "Verifikasi"/"Cocokkan" tampil |
| Wali (Aisyah) | ✅ Validasi 2 sesi; les berikutnya Matematika Rabu 2 Des tidak diulang di daftar minggu ini; riwayat 5 sesi |
| Wali: tautan jadwal | ✅ `/wali/jadwal/ps-pr-aisyah-matematika` (+ `/ubah`) dan `/wali/jadwal/ps-pr-aisyah-ipa`, sama dengan `PairSession` di DB |
| Wali: ganti ke Fikri | ✅ `GET /wali/dashboard?siswa=s-fikri`; "Bayar tagihan" paling atas dengan ikon merah, tombol primary, sorotan "1 lewat jatuh tempo", Rp300.000 (sama dengan DB) |
| Tutor | ✅ "Isi presensi 2 sesi" dengan tombol primary "Isi Presensi"; jadwal berikutnya IPA · Dimas hari ini; rekap 18 terlaksana / 14 / 4 / 0 (sama dengan layar status presensi) |
| Tutor: daftar berikutnya | ✅ Les berikutnya tidak tampil dua kali (`d2e8903`) |
| Console | ✅ Tidak ada request gagal dari beranda |

Uji hanya membaca data; DB tidak berubah.

</details>
