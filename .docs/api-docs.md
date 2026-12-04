# Laporan Integrasi FE ↔ BE · PINTARA

Untuk: tim Backend (`Pintara-Backend`) · Dari: tim Frontend (`pintara-frontend`) · Diperbarui 4 Desember 2026

## 1. Konteks

- **Integrasi.** 143 dari 154 endpoint BE sudah disambungkan ke FE tanpa data mock. 11 endpoint tidak dipakai karena alias/duplikat, cek server, atau pemicu manual (Lampiran A).
- **Revisi API 3 Desember 2026.** 38 dari 41 temuan sudah diperbaiki BE (`Pintara-Backend` @ `c5c850a`) dan disesuaikan FE di cabang `feature/api-revision`. Temuan yang selesai dihapus dari dokumen ini; riwayatnya ada di `Pintara-Backend/docs/CONTRACT.md` (Lampiran · Status 40 Temuan) dan di riwayat git dokumen ini.
- **Fase 6 (3 Desember 2026).** BE mengerjakan ke-15 pekerjaan di `Pintara-Backend` @ `ec98d21` (34 endpoint baru), lalu FE menyambungkannya di cabang `feature/api-integrations`. Bug yang ditemukan saat integrasi dirinci di `bug-reports.md` (BUG-01 s.d. BUG-12). Endpoint dan field yang masih perlu ditambahkan BE dicatat sebagai **tindak lanjut** (TL-1 s.d. TL-16) di bagian 3.1 dan di pekerjaan terkait pada bagian 4.
- **Perbaikan BE (4 Desember 2026).** `Pintara-Backend` @ `fd374df` (cabang `fix/bug-reports-p6`) menutup 12 bug (10 selesai, BUG-03, BUG-04, BUG-09 baru sebagian; sisa BUG-03 kemudian diturunkan ke 🟢 dan ditunda) serta TL-1 s.d. TL-9. FE belum menyambungkan perubahan ini; status per bug ada di `bug-reports.md`.
- **Perbaikan BE fase 7 (4 Desember 2026).** `Pintara-Backend` @ `605ba9b` (cabang `fix/bug-reports-p7`) menutup BUG-04 (sisa), BUG-09, BUG-15, BUG-16, BUG-17, BUG-21, BUG-24, BUG-25, BUG-27, BUG-28, BUG-29; BUG-14 baru sebagian. Tidak ada perubahan kontrak yang memutus FE; FE `fix/bug-reports` sudah merapikan petunjuk BUG-28 di Ganti Password dan pesan 409 usulan jadwal (BUG-24). Detail di `bug-reports.md`.
- **Isi dokumen.** Bagian 3: status 15 pekerjaan BE dan daftar tindak lanjut. Bagian 4: detail tiap pekerjaan beserta endpoint, payload, dan statusnya. Bagian 5: kontrak yang sudah dipakai FE. Lampiran A: status semua endpoint. Lampiran B: riwayat uji integrasi.
- **Penomoran.** Pekerjaan tetap memakai nomor temuan asli (#36, #39, #41) supaya cocok dengan komentar `temuan #N` di kode FE dan pesan commit; #42 dan #44–#51 adalah proses bisnis yang belum terdigitalisasi, #52–#54 permintaan fitur dari tim (dicatat 3 Desember 2026). Nomor #43 tidak dipakai. Nomor lain yang muncul di bagian 5 dan lampiran merujuk temuan yang sudah selesai.
- **Lokasi kode** relatif terhadap `Pintara-Backend/src/`, nomor baris per commit `c5c850a`, kecuali tabel kode error fase 6 di bagian 5 (per `ec98d21`). Bagian **Lokasi** dan **Masalah** di bagian 4 menggambarkan kondisi sebelum `ec98d21` (mis. `TEMP_PASSWORD` di #36 sudah tidak ada); kondisi terkini ada di baris **Status** tiap pekerjaan dan di `bug-reports.md`.

## 2. Cara membaca

| Prioritas | Arti |
| --- | --- |
| 🔴 Kritis | Alur pengguna terhambat, data bisa rusak, atau ada celah keamanan. Mohon dikerjakan lebih dulu. |
| 🟡 Penting | Proses bisnis belum lengkap atau perilaku yang terlihat pengguna tidak sesuai kenyataan. |
| 🟢 Kecil | Kerapian kontrak, dokumentasi, lingkungan lokal. |

Setiap pekerjaan di bagian 4 berisi **Lokasi**, **Masalah**, **Dampak**, **Endpoint yang perlu dikerjakan**, **Payload yang dibutuhkan FE**, **Kode error**, dan **Rencana FE**. Kolom **Status** di bagian 3 mohon diisi tim BE (mis. `✅ selesai di <commit>`, `⏳ dikerjakan`, `💬 perlu diskusi`, `❌ tidak dikerjakan + alasan`). Pekerjaan yang sudah dikerjakan tetapi masih punya bug atau tindak lanjut ditulis `⏳` beserta nomor bug (`BUG-NN`, di `bug-reports.md`) atau tindak lanjutnya (`TL-N`, di bagian 3.1).

**Mohon kabari tim FE** bila bentuk respons atau kode error berbeda dari usulan di bagian 4, atau bila mengubah kontrak yang tercantum di bagian 5.

## 3. Ringkasan & pelacakan

| Prioritas | Jumlah | Nomor |
| --- | --- | --- |
| 🔴 Kritis | 2 | #36, #42 |
| 🟡 Penting | 12 | #41, #39, #44, #45, #46, #47, #48, #49, #50, #51, #52, #53 |
| 🟢 Kecil | 1 | #54 |

| # | Prioritas | Area | Pekerjaan BE | Endpoint | Status |
| --- | --- | --- | --- | --- | --- |
| 36 | 🔴 | Akun | Password sementara acak per akun, dikirim ke pengguna, wajib diganti saat pertama masuk | `POST /pengelola/tutor`, `POST /pengelola/akun`, `POST /pengelola/akun/:id/reset-password`, `POST /auth/login`, `GET /auth/me`, **baru** `POST /auth/ganti-password`, `POST /auth/lupa-password` | ⏳ `ec98d21`, `fd374df`; BUG-02, BUG-06, BUG-11 selesai; BUG-03 diterima (sisa ditunda); sisa BUG-04; ⏳ BUG-28 |
| 42 | 🔴 | Tagihan | Tagihan bulanan diterbitkan sistem dari jadwal + tarif | **baru** `GET`/`PUT /pengelola/tarif`, `POST /pengelola/tagihan/terbitkan`; `GET /pengelola/tagihan` | ⏳ `ec98d21`, `fd374df`; BUG-05 selesai; sisa BUG-09 (ditangani FE); ⏳ TL-13 |
| 41 | 🟡 | Penawaran | Tutor melihat dan menjawab penawaran di aplikasi | **baru** `GET /tutor/penawaran`, `GET /tutor/penawaran/:id`, `POST /tutor/penawaran/:id/terima`, `POST /tutor/penawaran/:id/tolak`; `GET /tutor/dashboard` | ✅ selesai di `ec98d21` |
| 39 | 🟡 | Notifikasi | Pesan WhatsApp/email benar-benar dikirim, termasuk kirim ulang | `POST /pengelola/riwayat-notifikasi/:id/kirim-ulang`, `POST /pengelola/riwayat-notifikasi/kirim-ulang` | ⏳ `ec98d21`, `fd374df` (masih simulasi, kini ditandai `simulated`); BUG-06 selesai; BUG-03 diterima (sisa log lama ditunda) |
| 44 | 🟡 | Konsultasi | Formulir konsultasi calon wali dan pembuatan akun dari permintaan | **baru** `POST /publik/konsultasi`, `GET /pengelola/konsultasi`, `PATCH /pengelola/konsultasi/:id`, `POST /pengelola/konsultasi/:id/akun` | ⏳ `ec98d21`, `fd374df`; BUG-01, BUG-06 selesai; formulir publik disambungkan FE di landing page; ⏳ TL-11, TL-12 |
| 45 | 🟡 | Pencocokan | Usulan jadwal lain ke wali saat tidak ada tutor cocok | **baru** `POST /pengelola/pendaftaran/:id/usulan-jadwal`, `POST /wali/pendaftaran/:id/usulan-jadwal/terima`, `/tolak`; `GET /wali/pendaftaran/:id` | ✅ selesai di `ec98d21`; TL-7 di `fd374df` |
| 46 | 🟡 | Presensi | Pengajuan koreksi presensi oleh tutor | **baru** `POST /tutor/presensi/:id/koreksi`, `GET /pengelola/koreksi-presensi`, `POST /pengelola/koreksi-presensi/:id`; **tindak lanjut** `GET /pengelola/koreksi-presensi/:id` | ✅ selesai di `ec98d21`; TL-4, TL-6 di `fd374df` |
| 47 | 🟡 | Presensi | Klarifikasi tutor atas keberatan wali | **baru** `POST /tutor/presensi/:id/klarifikasi`; `GET /pengelola/presensi/:id/keberatan` | ✅ selesai di `ec98d21` |
| 48 | 🟡 | Akun | Wali/tutor memperbarui kontak dan ketersediaan sendiri | **baru** `PUT /wali/akun`, `PUT /tutor/akun`, `PUT /tutor/ketersediaan` | ✅ selesai di `ec98d21`; TL-8 di `fd374df` |
| 49 | 🟡 | Jadwal | Pengajuan berhenti/cuti les oleh wali | **baru** `POST /wali/jadwal/:routineId/berhenti`, `GET /pengelola/pengajuan-berhenti`, `POST /pengelola/pengajuan-berhenti/:id`; **tindak lanjut** `GET /wali/pengajuan-berhenti`, `GET /wali/pengajuan-berhenti/:id`, `GET /pengelola/pengajuan-berhenti/:id` | ✅ selesai di `ec98d21`; BUG-07, TL-1, TL-2, TL-3, TL-5 di `fd374df` |
| 50 | 🟡 | Honor | Tutor melihat dan mengonfirmasi honor sendiri | **baru** `GET /tutor/honor`, `GET /tutor/honor/:bulan`, `POST /tutor/honor/:bulan/konfirmasi` | ✅ selesai di `ec98d21`; BUG-10 di `fd374df`; 💬 TL-10 |
| 51 | 🟡 | Realtime | Server push notifikasi/perubahan data | **baru** `GET /events` (SSE) | ✅ selesai di `fd374df` (BUG-12; belum diuji FE di server) |
| 52 | 🟡 | Akun | Unggah dan hapus foto profil; `avatarUrl` di semua respons yang menampilkan orang | **baru** `PUT`/`DELETE /auth/me/foto`, `PUT /pengelola/tutor/:id/foto` | ✅ selesai di `ec98d21`; TL-9 di `fd374df` |
| 53 | 🟡 | Notifikasi | Notifikasi pengelola untuk pembayaran, tagihan lewat jatuh tempo, presensi, ulasan rendah, penawaran dan pendaftaran yang tertunda | (tanpa endpoint baru; `GET /pengelola/notifikasi`) | ✅ selesai di `ec98d21`; BUG-08 di `fd374df` |
| 54 | 🟢 | Tagihan | Detail riwayat pembayaran wali: field tambahan di respons pembayaran (tanpa endpoint wajib baru) | `GET /wali/pembayaran`, `GET /wali/pembayaran/:trxId`; **baru, opsional** `GET /wali/pembayaran/:trxId/kuitansi` | ✅ selesai di `ec98d21` |

**Ketergantungan.** Pengiriman kredensial dan lupa password (#36) serta pesan penawaran (#41) memakai saluran pengiriman yang sama dengan #39. Berhenti les (#49) memengaruhi tagihan (#42) serta honor. Kontrak endpoint #36 dan #41 bisa dikerjakan lebih dulu; selama #39 belum selesai, hasil pengiriman dilaporkan apa adanya lewat `credentialDelivery.status` dan Riwayat Notifikasi.

### 3.1 Tindak lanjut setelah `ec98d21`

Endpoint dan field yang ditemukan kurang saat FE menyambungkan fase 6. Bug (perilaku BE yang salah) tidak diulang di sini; lihat `bug-reports.md`. Kolom **Status** mohon diisi tim BE dengan cara yang sama seperti tabel di atas.

| ID | # | Jenis | Method | Endpoint / perubahan | Status |
| --- | --- | --- | --- | --- | --- |
| TL-1 | 49 | endpoint baru | GET | `/wali/pengajuan-berhenti?siswa=:studentId`: pengajuan berhenti/cuti milik wali yang login, terbaru dulu | ✅ selesai di `fd374df` |
| TL-2 | 49 | endpoint baru | GET | `/wali/pengajuan-berhenti/:id`: detail satu pengajuan; `404` bila bukan milik wali | ✅ selesai di `fd374df` |
| TL-3 | 49 | endpoint baru | GET | `/pengelola/pengajuan-berhenti/:id`: detail satu pengajuan untuk layar Tinjau | ✅ selesai di `fd374df` |
| TL-4 | 46 | endpoint baru | GET | `/pengelola/koreksi-presensi/:id`: detail satu pengajuan koreksi untuk layar Tinjau | ✅ selesai di `fd374df` |
| TL-5 | 49 | tujuan notifikasi | - | Keputusan berhenti/cuti untuk wali: `/wali/jadwal` → `/wali/jadwal/berhenti/:id` | ✅ selesai di `fd374df` |
| TL-6 | 46 | tujuan notifikasi | - | Keputusan koreksi untuk tutor: `/tutor/presensi/:id` (layar Isi Presensi) → `/tutor/presensi/status/:id` (Detail Presensi) | ✅ selesai di `fd374df` |
| TL-7 | 45 | tujuan notifikasi | - | Usulan jadwal untuk wali: `/wali/pendaftaran/:id` → `/wali/pendaftaran/status?id=:id` | ✅ selesai di `fd374df` |
| TL-8 | 48 | field | PUT | `/tutor/ketersediaan`: `details.schedules[].subject` pada `409 active_schedule` selalu kosong | ✅ selesai di `fd374df` |
| TL-9 | 52 | field | GET | `avatarUrl` belum dikirim di `GET /pengelola/tutor`, `GET /pengelola/akun`, `GET /pengelola/akun/:id`, `GET /pengelola/pencocokan/:id`, dan daftar jadwal tutor. Di objek tutor/wali/siswa lain field ini hilang bila tidak ada foto; mohon tetap dikirim sebagai `null` | ✅ selesai di `fd374df` |
| TL-10 | 50 | data | GET | `/pengelola/honor/:bulan/:tutorId`: rekap Oktober 2026 `tt-budi` menulis 13 sesi, sedangkan `sessionList` berisi 15 sesi final. Apakah rekap perlu dihitung ulang setelah presensi difinalkan? | 💬 |
| TL-11 | 44 | endpoint baru | GET | `/pengelola/konsultasi/:id`: detail satu konsultasi (bentuk sama dengan item daftar, `404` bila tidak ada). Tujuan notifikasi "Konsultasi baru" sudah `/pengelola/konsultasi/:id`; sementara ini layar detail memilih dari `GET /pengelola/konsultasi` | ⏳ |
| TL-13 | 42 | endpoint baru | DELETE | `/pengelola/tarif` (mis. body `{ level, subject }`) atau `PUT /pengelola/tarif` yang mengganti seluruh daftar: saat ini PUT hanya menambah/memperbarui baris, jadi tarif yang keliru (mis. tarif khusus mapel) tidak bisa dihapus dan tarif jenjang tidak bisa dikosongkan. FE sementara menulis "belum bisa dihapus" di layar Tarif | ⏳ |
| TL-14 | 36, 39 | perilaku | - | Mode pengembangan: bila pengiriman kredensial disimulasikan (kanal WhatsApp, atau SMTP kosong) dan `NODE_ENV` bukan `production`, cetak isi pesan termasuk password sementara ke log server. Tanpa ini password akun tanpa email tidak bisa diketahui siapa pun saat pengujian lokal (pesan di Riwayat Notifikasi disamarkan sejak BUG-03). Email sudah bisa dibaca lewat Mailpit | ⏳ |
| TL-15 | - | perilaku | PATCH | `/pengelola/akun/:id/status` `{ status: "nonaktif" }` untuk akun **wali**: belum ada pengecekan seperti tutor (`409 active_schedule`). Wali yang anaknya masih punya pasangan les aktif atau tagihan belum lunas bisa dinonaktifkan, lalu tetap ditagih tanpa bisa masuk untuk membayar. Usul: `409 active_students` dengan `details: { students, unpaidBills }`, atau minimal dikembalikan di respons agar FE bisa memperingatkan | ⏳ |
| TL-16 | - | field | GET/PUT | `GET /pengelola/akun/siswa` memuat siswa yang sudah punya wali tanpa info walinya, dan `PUT /pengelola/akun/:id/siswa` langsung memindahkan siswa itu dari wali lamanya. Usul: tambahkan `parent: { id, name } \| null` di tiap item agar FE bisa menandai "tertaut ke …" dan meminta konfirmasi sebelum memindahkan. Catatan: skema mewajibkan `Student.parentId`, jadi "lepas tautan" tanpa wali baru memang tidak tersedia; salah tautkan diperbaiki dengan menautkan ke wali yang benar | ⏳ |
| TL-12 | 44 | field | PATCH | `/pengelola/konsultasi/:id`: terima juga `email` (opsional, `422` bila tidak valid, `409 duplicate_field` bila dipakai akun lain). `POST …/akun` menolak konsultasi tanpa email (`422`, pesannya "lengkapi email lewat PATCH"), padahal `UpdateConsultationDto` hanya menerima `status` dan `note`, jadi email tidak bisa dilengkapi. Sementara ini FE mengarahkan ke Tambah Akun dengan nama & WhatsApp terisi, sehingga akun tidak tertaut ke konsultasinya | ⏳ |

- **TL-1 s.d. TL-9 selesai di `fd374df`.** Bentuk respons TL-1/TL-2 sesuai kontrak di bagian 4 (#49); TL-3/TL-4 memakai bentuk item daftar. TL-9 juga mengubah `avatarUrl` di objek tutor/wali/siswa lain menjadi selalu ada (`null` bila tidak ada foto).
- **FE sudah menyesuaikan di `fix/bug-resolve`:** layar wali memakai TL-1/TL-2, layar Tinjau pengelola memakai TL-3/TL-4 (keduanya diuji dengan BE lokal), dan route pengalih `/wali/pendaftaran/:id` (TL-7) serta `/pengelola/honor/:month/:tutorId` (BUG-10) sudah dihapus.
- **Tujuan notifikasi** fase 6 kini semuanya cocok dengan route FE. Event SSE dari `notifyRole` kini membawa `id` (`fd374df`).

## 4. Detail pekerjaan

### 4.1 🔴 Kritis

#### #36 · Kredensial akun: password sementara sama untuk semua akun dan tidak pernah dikirim

- **Lokasi:** `modules/pengelola/pengelola.service.ts:78` (`TEMP_PASSWORD = 'pintara123'`), `:1584` (`createTutor`), `:1823` (`createAccount`), `:1892` (`resetAccountPassword`); `modules/auth/` (belum ada ganti password).
- **Masalah:** Setiap akun baru (tutor dari Data Master, akun dari Manajemen Akun) dan setiap reset password memakai password yang sama, `pintara123`. Password itu tidak dikirim ke mana pun karena belum ada pengiriman email/WhatsApp, padahal komentar `resetAccountPassword` menyatakan password dikirim ke email. Pengguna juga tidak punya cara mengganti password sendiri, dan "Lupa password?" di halaman masuk hanya mengarahkan ke WhatsApp pengelola.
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
| POST | `/auth/lupa-password` | **Baru, tanpa token.** Body `{ identifier }` (email/username); selalu `204` agar keberadaan akun tidak terbuka. Kirim password sementara baru lewat saluran #39 dan set `mustChangePassword` |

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
- **Rencana FE:** toast mengikuti `credentialDelivery` ("Password sementara dikirim ke …" atau "Gagal mengirim password sementara" + tautan ke Riwayat Notifikasi); layar **Ganti Password** yang wajib dibuka setelah login bila `mustChangePassword`, dan tersedia dari menu Akun ketiga peran; layar Lupa Password dari halaman masuk; teks landing page dan Akun wali disesuaikan.
- **Status:** BE `ec98d21`, `fd374df` (BUG-02, BUG-06, BUG-11 selesai; `credentialDelivery` kini membawa `simulated`; `PUT /pengelola/tutor/:id` tidak lagi membawa `credentialDelivery`). FE `fix/bug-resolve`: `credentialDelivery` dibaca di tambah tutor, tambah akun, dan reset password (toast sukses, atau peringatan + tautan Riwayat Notifikasi bila simulasi/gagal; diuji dengan BE lokal). FE `feature/ganti-password`: layar Lupa Password `/lupa-password` (tautan "Kirim password sementara" di halaman masuk; pesan berhasil tidak menyebut apakah akun ada), Ganti Password `/ganti-password` (dari bagian Keamanan di Akun wali/tutor dan Lainnya pengelola), dan `mustChangePassword` dari login/`me`: selama `true`, semua layar dialihkan ke `/ganti-password` (mode wajib, jalan keluar lain hanya Keluar). `400 invalid_password` dan `422 newPassword` tampil di kolomnya. Diuji dengan BE lokal. Belum ada frame Figma. ⏳ BUG-28: password sementara dari Lupa Password ditolak di Ganti Password.

#### #42 · Tagihan bulanan wali tidak pernah dibuat sistem

- **Lokasi:** tidak ada kode yang membuat `Bill`/`BillItem` di `src/` (hanya `prisma/seed.ts:310`); `modules/shared/reminders.service.ts:53` (satu-satunya job terjadwal).
- **Masalah:** Semua tagihan berasal dari seed. Setelah pasangan les aktif, tidak ada proses yang menerbitkan tagihan bulan berikutnya, dan tidak ada data tarif per sesi untuk siswa (`unitPrice` hanya diisi seed; `TutorProfile.ratePerSession` adalah honor tutor, bukan harga ke wali).
- **Dampak:** Siklus keuangan tidak berjalan di aplikasi: wali tidak menerima tagihan baru, Laporan Keuangan dan pengingat tagihan hanya berisi data seed.

**Endpoint yang perlu dikerjakan**

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| GET | `/pengelola/tarif` | **Baru.** Daftar tarif per sesi ke wali, per jenjang (opsional per mapel) |
| PUT | `/pengelola/tarif` | **Baru.** Simpan tarif |
| POST | `/pengelola/tagihan/terbitkan` | **Baru.** Terbitkan tagihan satu bulan (juga dijalankan job tiap tanggal 1); idempoten per siswa + periode |
| GET | `/pengelola/tagihan` | Tambah filter `periode=YYYY-MM` dan info `generatedAt` |

**Payload yang dibutuhkan FE**

Tarif:

```json
{ "rates": [ { "level": "SD", "subject": null, "pricePerSession": 60000 }, { "level": "SMP", "subject": null, "pricePerSession": 75000 } ] }
```

Body `POST /pengelola/tagihan/terbitkan`: `{ "month": "2026-12" }`. Respons:

```json
{ "month": "2026-12", "created": 12, "skipped": [ { "studentId": "s-aisyah", "reason": "sudah_ada" } ] }
```

Setiap tagihan baru memakai bentuk `Bill` yang sudah dipakai FE (`items[]` berisi `subject`, `sessions` = sesi terjadwal bulan itu, `unitPrice` dari tarif), dan wali menerima notifikasi `tagihan` dengan `to: "/wali/tagihan/:id"`.

- **Perlu diskusi:** dasar jumlah sesi (terjadwal di awal bulan, atau terlaksana di akhir bulan seperti honor) dan perlakuan sesi batal (dikurangi di tagihan berikutnya). Tanggal jatuh tempo mengikuti seed (tanggal 16).
- **Kode error:** `409 already_generated` bila semua siswa periode itu sudah punya tagihan; `400 VALIDATION_ERROR` untuk tarif tidak valid.
- **Rencana FE:** layar Tarif di menu Lainnya pengelola; tombol "Terbitkan tagihan" + ringkasan hasil di Laporan Keuangan.
- **Status:** BE `ec98d21`, `fd374df` (BUG-05 selesai; periode tanpa sesi/tarif kini `200` dengan `created: 0` dan `skipped`). FE `feature/tarif-tagihan`: layar Tarif per Sesi `/pengelola/laporan-keuangan/tarif` (tarif jenjang SD · SMP · SMA dan tarif khusus mapel; dibuka dari bagian "Pengaturan tagihan" di Laporan Keuangan), lalu tombol Terbitkan Tagihan di panel Tagihan Siswa (periode kosong) dan tautan "Tagihkan siswa yang belum" beserta "Diterbitkan <tanggal>" dari `generatedAt`. Hasil penerbitan tampil sebagai toast: jumlah tagihan dibuat, jumlah siswa yang dilewati per alasan (`skipped`), tautan Atur tarif bila ada siswa tanpa tarif. `409 already_generated` ditampilkan tanpa mengklaim semua siswa sudah tertagih karena sisa BUG-09. Diuji dengan BE lokal. Belum ada frame Figma. ⏳ TL-13.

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
- **Rencana FE:** layar tutor **Daftar Penawaran**, **Detail Penawaran** (Terima/Tolak), dan **form alasan penolakan**; kartu tugas di Beranda tutor; ikon jenis notifikasi `penawaran`; label "Dijawab oleh tutor/pengelola" di Detail Penawaran pengelola. Desain Figma: UI Screen › Tutor › T8 · Penawaran Mengajar (7 layar, mobile + desktop) dan tugas penawaran di T1 · Beranda; rincian di Changelog Figma grup 14.
- **Status:** ✅ BE `ec98d21`, FE selesai: Daftar Penawaran, Detail Penawaran, Tolak Penawaran, tugas `penawaran` di Beranda tutor, dan baris "Dijawab oleh" di Detail Penawaran pengelola. Diuji dengan BE lokal; terima/tolak belum diuji ujung-ke-ujung karena seed tidak punya penawaran menunggu untuk tutor uji.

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

Kebutuhan di luar kode: penyedia pengiriman WhatsApp dan SMTP/email, kredensialnya di env dan `.env.example`.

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
- **Status:** ⏳ BE `ec98d21` menambah `simulated` dan jenis `kredensial-akun`, tetapi pengiriman masih simulasi. FE selesai: lencana "Simulasi" di Riwayat Notifikasi dan detailnya, jenis `kredensial-akun` di filter, dan isi pesan `kredensial-akun` disembunyikan selama BUG-03 belum diperbaiki. `fd374df`: pesan kredensial baru disimpan tersamarkan dan kirim ulang menerbitkan password baru, tetapi log lama masih plaintext (sisa BUG-03, diturunkan ke 🟢 dan ditunda ke pengembangan berikutnya). FE `fix/bug-resolve` menampilkan isi pesan yang sudah tersamarkan dan tetap menyembunyikan log lama; toast kirim ulang kredensial menyebut bahwa password sementara baru diterbitkan. `credentialDelivery.simulated` sudah dikirim (BUG-06 selesai).

#### #44 · Calon wali belum bisa mendaftar atau berkonsultasi di aplikasi

- **Lokasi:** FE `features/landing/screens/landing.tsx` (FAQ: "Hubungi Pengelola LBB melalui WhatsApp … Pengelola membuatkan akun"); BE tidak punya endpoint publik selain `POST /auth/login` dan `GET /health`.
- **Masalah:** Konsultasi awal dan pembuatan akun wali terjadi lewat WhatsApp, lalu pengelola mengetik ulang data di Manajemen Akun.
- **Dampak:** Calon pelanggan tidak tercatat; tidak ada jejak permintaan yang belum ditindaklanjuti.

**Endpoint yang perlu dikerjakan**

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| POST | `/publik/konsultasi` | **Baru, tanpa token.** Formulir minat dari landing page (dibatasi rate limit) |
| GET | `/pengelola/konsultasi` | **Baru.** Daftar permintaan: `baru`, `dihubungi`, `jadi_akun`, `ditutup` |
| PATCH | `/pengelola/konsultasi/:id` | **Baru.** Ubah status + catatan |
| POST | `/pengelola/konsultasi/:id/akun` | **Baru.** Buat akun wali dari permintaan (kredensial mengikuti #36) |

**Payload yang dibutuhkan FE**

```json
{ "parentName": "Sari Wulandari", "whatsapp": "0812-3456-7890", "email": "opsional@contoh.id", "studentLevel": "SMP", "subjects": ["Matematika"], "district": "Bangkalan", "message": "opsional" }
```

Respons `201 { "id": "…" }`. Pengelola menerima notifikasi `pendaftaran`.

- **Kode error:** `400 VALIDATION_ERROR`; `429` bila terlalu sering.
- **Rencana FE:** formulir "Konsultasi gratis" di landing page; daftar Konsultasi di pengelola dengan tombol "Buat akun wali".
- **Status:** BE `ec98d21`, `fd374df` (BUG-01, BUG-06 selesai; rate limit `/publik/konsultasi` kini berlaku). FE `fix/bug-resolve`: layar Konsultasi Calon Wali `/pengelola/konsultasi` (tab Baru · Dihubungi · Jadi akun · Ditutup, dibuka dari kartu di tab Menunggu layar Pendaftaran) dan Detail Konsultasi `/pengelola/konsultasi/:id` (kontak, kebutuhan, catatan pengelola; Hubungi lewat WhatsApp, Tandai sudah dihubungi, Buat akun wali dengan toast `credentialDelivery`, Tutup / Buka kembali, Lihat akun wali). Diuji dengan BE lokal. Belum ada frame Figma. FE `feature/formulir-konsultasi`: bagian Konsultasi `#konsultasi` di landing page (nama, No. WhatsApp, email opsional, jenjang, kecamatan, mapel, pesan maks. 500 karakter; galat per kolom dari `fieldErrors`, 429 tampil sebagai banner) dengan kartu "Permintaan terkirim". CTA Hero, navbar, menu mobile, dan CTA penutup kini mengarah ke formulir; WhatsApp tetap ada sebagai pilihan kedua di samping formulir dan di footer. Diuji dengan BE lokal: dua permintaan tamu tersimpan berstatus `baru` dan muncul di layar pengelola. Belum ada frame Figma. ⏳ TL-11, TL-12.

#### #45 · Usulan jadwal lain saat tidak ada tutor yang cocok

- **Lokasi:** FE `features/pencocokan/screens/cocokkan-tutor.tsx:303` ("Hubungi wali untuk ubah jadwal", tautan WhatsApp).
- **Masalah:** Bila tidak ada tutor untuk hari/jam yang diminta, pengelola menghubungi wali lewat WhatsApp dan mengubah jadwal di luar sistem.
- **Dampak:** Kesepakatan jadwal tidak tercatat dan pendaftaran tertahan tanpa status yang jelas di sisi wali.

**Endpoint yang perlu dikerjakan**

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| POST | `/pengelola/pendaftaran/:id/usulan-jadwal` | **Baru.** Pengelola mengusulkan hari/jam lain |
| GET | `/wali/pendaftaran/:id` | Tambah `scheduleProposal` (bila ada) |
| POST | `/wali/pendaftaran/:id/usulan-jadwal/terima` | **Baru.** Jadwal pendaftaran diganti, kembali ke antrean pencocokan |
| POST | `/wali/pendaftaran/:id/usulan-jadwal/tolak` | **Baru.** Body `{ note? }` |

**Payload yang dibutuhkan FE**

```json
{ "days": ["Selasa", "Kamis"], "startTime": "16.00", "note": "Tutor Matematika tersedia Selasa & Kamis sore" }
```

`scheduleProposal`: `{ "days", "startTime", "note?", "status": "menunggu" | "diterima" | "ditolak", "proposedAt" }`. Notifikasi `les` ke wali dan `pendaftaran` ke pengelola saat dijawab.

- **Kode error:** `409 already_processed` bila pendaftaran sudah dipasangkan; `409 proposal_pending` bila masih ada usulan menunggu.
- **Rencana FE:** form usulan di Cocokkan Tutor; banner usulan + Terima/Tolak di Status Pendaftaran wali.
- **Status:** ✅ BE `ec98d21`, FE selesai: layar Usulkan Jadwal Lain, item usulan di Cocokkan Tutor, kartu usulan + Terima/Tolak di Status Pendaftaran wali. Terima belum diuji ujung-ke-ujung agar jadwal pendaftaran seed tidak berubah. TL-7 selesai di `fd374df`; route pengalih FE sudah dihapus di `fix/bug-resolve`.

#### #46 · Tutor belum bisa mengajukan koreksi presensi

- **Lokasi:** FE `features/presensi/screens/isi-presensi.tsx:128` ("Hubungi Pengelola LBB untuk koreksi presensi"); BE `POST /tutor/presensi/:id` menolak isian kedua dengan `409 already_filled`.
- **Masalah:** Presensi yang salah isi hanya bisa dikoreksi lewat pengelola di luar sistem.
- **Dampak:** Koreksi tidak tercatat, dan honor bisa dihitung dari data yang salah.

**Endpoint yang perlu dikerjakan**

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| POST | `/tutor/presensi/:id/koreksi` | **Baru.** Ajukan koreksi selama presensi belum final |
| GET | `/pengelola/koreksi-presensi` | **Baru.** Daftar pengajuan |
| POST | `/pengelola/koreksi-presensi/:id` | **Baru.** Setujui (data presensi diganti, validasi wali diulang) atau tolak |
| GET | `/pengelola/koreksi-presensi/:id` | **Tindak lanjut TL-4.** Detail satu pengajuan, bentuk sama dengan item daftar |

**Payload yang dibutuhkan FE**

Body pengajuan: field presensi yang ingin diubah (bentuk sama dengan `POST /tutor/presensi/:id`) + alasan:

```json
{ "changes": { "actualStart": "16.10", "actualEnd": "17.40", "topic": "Persamaan linear" }, "reason": "Salah ketik jam selesai" }
```

Keputusan pengelola: `{ "decision": "setujui" | "tolak", "note?": "…" }`. Detail presensi tutor/wali/pengelola menambah `correction: { status, changes, reason, decidedAt? }`.

- **Kode error:** `409 already_finalized`; `409 correction_pending`.
- **Rencana FE:** tombol "Ajukan koreksi" di Detail Presensi tutor; daftar koreksi di Verifikasi Presensi pengelola.
- **Status:** ✅ BE `ec98d21`, FE selesai: layar Ajukan Koreksi, kartu Pengajuan koreksi di Detail Presensi, bagian "Koreksi dari tutor" di Verifikasi Presensi, layar Tinjau Koreksi. Setujui belum diuji ujung-ke-ujung agar presensi seed tidak berubah. TL-4 (`GET` detail) dan TL-6 (tujuan notifikasi) selesai di `fd374df`; layar Tinjau memakai `GET` detail sejak `fix/bug-resolve`.

#### #47 · Tutor belum bisa menanggapi keberatan wali

- **Lokasi:** FE `features/presensi/screens/detail-presensi.tsx:149` ("Hubungi Pengelola LBB bila ingin memberi klarifikasi"); BE `GET/POST /pengelola/presensi/:id/keberatan`.
- **Masalah:** Klarifikasi tutor atas keberatan wali disampaikan lewat WhatsApp, sehingga pengelola memutuskan tanpa keterangan tutor di sistem.
- **Dampak:** Keputusan keberatan tidak punya jejak dari kedua pihak.

**Endpoint yang perlu dikerjakan**

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| POST | `/tutor/presensi/:id/klarifikasi` | **Baru.** Selama `validation = keberatan` dan belum diputuskan |
| GET | `/pengelola/presensi/:id/keberatan` | Tambah `clarification` |

**Payload yang dibutuhkan FE**

Body `{ "message": "Les dimulai 16.10 karena siswa baru pulang sekolah" }`. `clarification`: `{ "message", "submittedAt" }`, juga ditampilkan di detail presensi tutor. Pengelola menerima notifikasi `keberatan`.

- **Kode error:** `409 already_processed` bila keberatan sudah diputuskan; `409 already_filled` bila klarifikasi sudah dikirim.
- **Rencana FE:** form klarifikasi di Detail Presensi tutor; kartu klarifikasi di Tinjau Keberatan pengelola.
- **Status:** ✅ BE `ec98d21`, FE selesai: kartu "Beri klarifikasi" di Detail Presensi tutor dan klarifikasi di Tinjau Keberatan. Belum diuji di browser karena data lokal tidak punya sesi berstatus keberatan.

#### #48 · Pengguna belum bisa memperbarui data sendiri

- **Lokasi:** FE `features/akun/screens/akun-wali.tsx:98`, `akun-tutor.tsx:88` (data hanya baca, "Hubungi Pengelola"); BE tidak punya `PUT /wali/akun` atau `PUT /tutor/akun`.
- **Masalah:** Perubahan nomor WhatsApp, email, alamat, serta hari/jam tersedia tutor harus disampaikan ke pengelola.
- **Dampak:** Data ketersediaan tutor yang dipakai pencocokan cepat usang; pengelola mengetik ulang perubahan.

**Endpoint yang perlu dikerjakan**

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| PUT | `/wali/akun` | **Baru.** Kontak wali |
| PUT | `/tutor/akun` | **Baru.** Kontak tutor |
| PUT | `/tutor/ketersediaan` | **Baru.** Hari, jam, mapel, jenjang yang bersedia diajar |

**Payload yang dibutuhkan FE**

```json
{ "whatsapp": "0812-3456-7890", "email": "nama@contoh.id" }
```

```json
{ "days": ["Senin", "Rabu"], "availableFrom": "15.00", "availableUntil": "20.00", "subjects": ["Matematika"], "levels": ["SMP"] }
```

Respons: bentuk `GET /wali/akun` / `GET /tutor/akun` yang sudah ada. Pengelola menerima notifikasi bila ketersediaan tutor berubah.

- **Kode error:** `409 duplicate_field` (`details.field`); `409 active_schedule` (`details.schedules`) bila ketersediaan baru bentrok dengan jadwal aktif.
- **Rencana FE:** mode ubah di layar Akun wali dan tutor; layar Ketersediaan Mengajar tutor.
- **Status:** ✅ BE `ec98d21`, FE selesai: layar Ubah Kontak (wali, tutor) dan Ubah Ketersediaan; `409 duplicate_field` dan `active_schedule` sudah diuji. TL-8 selesai di `fd374df`.

#### #49 · Wali belum bisa mengajukan berhenti atau cuti les

- **Lokasi:** BE: tidak ada endpoint yang mengubah `Pair.status` menjadi `selesai`/`batal`; hanya `PATCH /pengelola/siswa/:id/status`.
- **Masalah:** Permintaan berhenti atau cuti disampaikan lewat WhatsApp, lalu pengelola menonaktifkan siswa secara manual.
- **Dampak:** Tidak ada tanggal efektif yang tercatat; sesi, tagihan (#42), dan honor setelah tanggal berhenti tidak otomatis disesuaikan.

**Endpoint yang perlu dikerjakan**

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| POST | `/wali/jadwal/:routineId/berhenti` | **Baru.** Ajukan berhenti atau cuti per pasangan les |
| GET | `/pengelola/pengajuan-berhenti` | **Baru.** Daftar pengajuan |
| POST | `/pengelola/pengajuan-berhenti/:id` | **Baru.** Setujui (pasangan `selesai` per tanggal efektif, sesi setelahnya dibatalkan, tutor diberi tahu) atau tolak |
| GET | `/wali/pengajuan-berhenti?siswa=:studentId` | **Tindak lanjut TL-1.** Pengajuan milik wali yang login untuk satu siswa, terbaru dulu |
| GET | `/wali/pengajuan-berhenti/:id` | **Tindak lanjut TL-2.** Detail satu pengajuan; `404` bila bukan milik wali |
| GET | `/pengelola/pengajuan-berhenti/:id` | **Tindak lanjut TL-3.** Detail satu pengajuan, bentuk sama dengan item daftar |

**Payload yang dibutuhkan FE**

```json
{ "type": "berhenti", "effectiveFrom": "2027-01-01", "until": null, "reason": "Fokus ujian sekolah" }
```

`type`: `berhenti` \| `cuti` (`until` wajib untuk cuti). Keputusan: `{ "decision": "setujui" | "tolak", "note?" }`.

Respons TL-1 (array) dan TL-2 (objek). `routines` berisi semua jadwal rutin pasangan les; `id` sama dengan `routineId` di `GET /wali/jadwal`, `weekday` 0 = Minggu:

```json
{
  "id": "sr-0001", "pairId": "pair-0003", "studentId": "st-0003", "studentName": "Rafi Pratama", "tutorName": "Budi Santoso",
  "type": "cuti", "effectiveFrom": "2027-01-05", "until": "2027-01-19", "reason": "Ujian sekolah",
  "status": "menunggu", "submittedAt": "2026-12-03T08:00:00.000Z", "decidedAt": null, "note": null,
  "routines": [{ "id": "rt-0005", "subject": "Matematika", "weekday": 1, "startTime": "16.00", "durationMinutes": 90 }]
}
```

Notifikasi keputusan untuk wali sebaiknya menuju `/wali/jadwal/berhenti/:id` (TL-5).

- **Kode error:** `409 request_pending` (`details.requestId`, dipakai FE untuk tautan "Lihat pengajuan"); `409 already_processed` bila pasangan tidak aktif; `422 VALIDATION_ERROR` bila tanggal sebelum hari ini.
- **Rencana FE:** menu "Berhenti / cuti les" di Detail Jadwal wali; daftar pengajuan di Jadwal Les pengelola.
- **Status:** ✅ BE `ec98d21` untuk tiga endpoint awal, FE selesai: layar Berhenti / Cuti Les (wali), bagian "Pengajuan berhenti / cuti" di Jadwal pengelola, layar Tinjau Pengajuan, serta status pengajuan untuk wali (bagian Pengajuan di Jadwal, banner di Detail Jadwal, layar Detail Pengajuan `/wali/jadwal/berhenti/:requestId`). Setujui dan cuti belum diuji ujung-ke-ujung agar pasangan seed tidak berubah. BUG-07, TL-1, TL-2, TL-3, TL-5 selesai di `fd374df`. FE `fix/bug-resolve`: peringatan BUG-07 di layar Tinjau dihapus (dampak berhenti di masa depan dijelaskan apa adanya), layar Tinjau memakai TL-3 dan menampilkan jadwal rutin yang terkena, layar wali memakai TL-1/TL-2.

#### #50 · Tutor belum bisa melihat honor sendiri

- **Lokasi:** BE `GET /pengelola/honor/:bulan/:tutorId` (hanya pengelola); notifikasi tutor berjenis `honor` tanpa layar tujuan.
- **Masalah:** Tutor tidak bisa melihat rincian honor, status pembayaran, atau bukti transfer, dan tidak bisa mengonfirmasi honor sudah diterima.
- **Dampak:** Pertanyaan dan selisih honor diselesaikan lewat WhatsApp.

**Endpoint yang perlu dikerjakan**

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| GET | `/tutor/honor` | **Baru.** Daftar honor per bulan |
| GET | `/tutor/honor/:bulan` | **Baru.** Rincian (bentuk sama dengan `HonorDetail` pengelola, tanpa data tutor lain) |
| POST | `/tutor/honor/:bulan/konfirmasi` | **Baru.** Tutor mengonfirmasi diterima atau melaporkan selisih |

**Payload yang dibutuhkan FE**

Daftar: `[{ "month": "2026-11", "total": 480000, "paidAmount": 480000, "status": "lunas", "confirmedAt": null }]`. Body konfirmasi:

```json
{ "received": true, "note": "opsional, wajib bila received = false" }
```

Rincian menambah `confirmation: { "received", "note?", "confirmedAt" }`; pengelola melihat field yang sama di Rincian Honor dan menerima notifikasi bila tutor melaporkan selisih.

- **Kode error:** `404` bila honor bulan itu belum dihitung; `409 not_paid` bila belum ada pembayaran.
- **Rencana FE:** menu Honor di tutor (daftar + rincian + konfirmasi); status konfirmasi di Rincian Honor pengelola.
- **Status:** ✅ BE `ec98d21`, FE selesai: layar Honor tutor, rincian dengan konfirmasi "Sudah Diterima" / "Ada Selisih", status konfirmasi di Rincian Honor pengelola. BUG-10 selesai di `fd374df` (route pengalih FE sudah dihapus di `fix/bug-resolve`). 💬 TL-10.

#### #51 · Pembaruan data realtime (server push)

- **Lokasi:** `modules/shared/notifications.service.ts` (`create`); `infrastructure/redis/redis.service.ts` (Redis sudah tersedia).
- **Masalah:** BE tidak punya WebSocket/SSE. FE hanya bisa tahu ada notifikasi atau data baru dengan memuat ulang secara berkala. Tahap 1 sudah dipasang FE (`6f73082`): notifikasi diambil ulang tiap 30 detik dan saat tab kembali difokus; notifikasi baru memunculkan toast dan memuat ulang data yang sedang tampil.
- **Dampak:** Notifikasi dan perubahan status (pendaftaran, penawaran, jadwal, presensi) tampil dengan jeda hingga ±30 detik, dan setiap tab terbuka mengirim request berkala.

**Endpoint yang perlu dikerjakan**

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| GET | `/events` | **Baru.** Stream SSE (`text/event-stream`) per pengguna; `Authorization: Bearer` (FE memakai stream berbasis `fetch`, bukan `EventSource`) |

**Payload yang dibutuhkan FE**

Satu event per notifikasi yang dibuat untuk pengguna tersebut (dikirim dari `notifications.create`, lewat Redis pub/sub bila BE lebih dari satu instance):

```text
event: notification
data: {"id":"…","kind":"penawaran","title":"Penawaran mengajar baru","to":"/tutor/penawaran/…","createdAt":"…"}
```

Opsional, untuk perubahan tanpa notifikasi: `event: invalidate` dengan `data: {"scope":"jadwal"}`. Komentar `: ping` tiap 25 detik agar koneksi tidak diputus proxy.

- **Kode error:** `401` bila token tidak valid (FE berhenti menyambung dan kembali ke polling).
- **Rencana FE:** saat event `notification` diterima, FE langsung menjalankan langkah yang sama dengan polling (toast + muat ulang data yang sedang tampil); polling diperlambat selama stream tersambung.
- **Status:** ✅ BE `fd374df` (BUG-12). FE selesai: `openEventStream` di `src/lib/api/events.ts` dipakai `NotificationWatcher`, sambung ulang dengan backoff, polling diperlambat hanya setelah event benar-benar diterima. Sebelum perbaikan, event tidak pernah sampai ke klien; pengantaran event belum diuji ulang FE di server.

#### #52 · Unggah foto profil

- **Lokasi:** `prisma/schema.prisma` (`User.avatarUrl` sudah ada, tetapi tidak pernah diisi atau dikirim di respons mana pun); `infrastructure/storage/storage.service.ts:44` (`save`, sudah menangani unggahan JPG/PNG/PDF maks. 5 MB).
- **Masalah:** Belum ada endpoint untuk mengunggah foto profil. Semua avatar di FE (kartu Akun, dashboard, data tutor, manajemen akun, penawaran) memakai inisial nama.
- **Dampak:** Wali tidak bisa mengenali tutornya dari foto, dan pengguna tidak bisa melengkapi profilnya sendiri.

**Endpoint yang perlu dikerjakan**

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| PUT | `/auth/me/foto` | **Baru.** Semua peran, butuh token. Multipart, field `file` |
| DELETE | `/auth/me/foto` | **Baru.** Hapus foto, kembali ke inisial |
| PUT | `/pengelola/tutor/:id/foto` | **Baru, opsional.** Pengelola mengunggah foto tutor dari Data Master |

**Payload yang dibutuhkan FE**

Respons `PUT /auth/me/foto` dan `PUT /pengelola/tutor/:id/foto`:

```json
{ "avatarUrl": "/uploads/3f2a….jpg" }
```

`DELETE /auth/me/foto` → `204`. `avatarUrl` relatif terhadap host BE, sama seperti `url` berkas lain (FE sudah menyelesaikannya dengan `resolveFileUrl`).

Field `avatarUrl: string | null` perlu ikut dikirim di setiap tempat yang menampilkan orang:

| Respons | Objek |
| --- | --- |
| `POST /auth/login`, `GET /auth/me` | pengguna yang login |
| `GET /wali/akun`, `GET /tutor/akun`, `GET /pengelola/lainnya` | profil pada layar Akun |
| `GET /wali/dashboard`, `GET /wali/jadwal`, `GET /wali/jadwal/:id` | `tutor` |
| `GET /tutor/dashboard`, `GET /tutor/jadwal/:id` | `student`/`parent` (bila wali punya foto) |
| `GET /pengelola/tutor`, `GET /pengelola/tutor/:id`, `GET /pengelola/pencocokan/:id`, `GET /pengelola/penawaran/:id` | `tutor` |
| `GET /pengelola/akun`, `GET /pengelola/akun/:id` | akun |

- **Validasi:** hanya gambar (`image/jpeg`, `image/png`, `image/webp`), maks. 2 MB; disarankan BE memotong persegi dan mengecilkan ke 256×256. Foto lama dihapus dari storage saat diganti.
- **Kode error:** `400` bila `file` kosong; `422` bila format atau ukuran tidak sesuai (pesan seperti unggahan lain).
- **Rencana FE:** di layar Akun ketiga peran, avatar bisa diketuk untuk "Ganti foto" / "Hapus foto" (dengan pratinjau dan progres unggah); komponen avatar menampilkan foto bila `avatarUrl` ada, selain itu tetap inisial.
- **Status:** ✅ BE `ec98d21`, FE selesai: tambah/ganti/hapus foto sendiri di layar Akun ketiga peran, unggah foto tutor dari Profil Tutor, foto tampil di kartu Akun, Beranda, Beri Ulasan, dan Profil Tutor. TL-9 selesai di `fd374df`.

#### #53 · Notifikasi baru untuk pengelola

- **Lokasi:** `modules/shared/notifications.service.ts:86` (`notifyRole`), `modules/shared/reminders.service.ts` (job pengingat tiap 10 menit), `modules/wali/wali.service.ts:934` (notifikasi pembayaran saat ini hanya ke wali).
- **Masalah:** Pengelola saat ini hanya menerima notifikasi pendaftaran baru, pengajuan perubahan jadwal, keberatan presensi, dan notifikasi gagal kirim. Jenis `pembayaran` dan `penawaran` sudah disiapkan FE tetapi tidak pernah dikirim BE ke pengelola, dan pekerjaan yang tertunda (presensi siap final, tagihan lewat jatuh tempo, penawaran tak dijawab) hanya terlihat bila pengelola membuka layarnya satu per satu.
- **Dampak:** Pengelola harus memeriksa setiap menu secara manual untuk tahu apa yang perlu ditindaklanjuti.

**Notifikasi yang perlu ditambahkan**

Bentuk notifikasi sama dengan yang sudah ada (`{ id, kind, title, body, to, createdAt, read }` di `GET /pengelola/notifikasi`), dikirim ke semua pengelola aktif lewat `notifyRole('pengelola', …)`.

| Peristiwa | Pemicu | `kind` | `title` | `body` (contoh) | `to` |
| --- | --- | --- | --- | --- | --- |
| Wali membayar tagihan | saat pembayaran wali tercatat berhasil | `pembayaran` | "Pembayaran tagihan diterima" | "Aisyah Putri · Rp150.000 · Lunas" | `/pengelola/laporan-keuangan/tagihan/:billId` |
| Tagihan lewat jatuh tempo | job harian | `tagihan` (baru) | "3 tagihan lewat jatuh tempo" | "Sisa total Rp1.200.000" | `/pengelola/laporan-keuangan/tagihan` |
| Presensi siap difinalisasi | job harian, bila ada presensi `sudah_divalidasi` yang belum final | `presensi` (baru) | "12 presensi siap difinalisasi" | "Bulan Desember 2026" | `/pengelola/presensi` |
| Presensi terlambat diisi tutor | job harian, sesi lewat > 2 hari tanpa presensi | `presensi` (baru) | "4 presensi belum diisi tutor" | "Kak Budi (2), Kak Nadia (2)" | `/pengelola/presensi` |
| Ulasan rendah dari wali | saat ulasan dengan `rating ≤ 2` dikirim | `ulasan` (baru) | "Ulasan rendah untuk Kak Budi" | "★2 · Matematika · Aisyah Putri" | `/pengelola/tutor/:tutorId` |
| Penawaran belum dijawab | job harian, `menunggu_konfirmasi` > 2 hari | `penawaran` | "Penawaran belum dijawab" | "Kak Dimas · Matematika · Siti" | `/pengelola/les/penawaran/:offerId` |
| Pendaftaran menunggu lama | job harian, `menunggu_verifikasi` > 2 hari | `pendaftaran` | "2 pendaftaran menunggu lebih dari 2 hari" | "REG-2026-0014, REG-2026-0015" | `/pengelola/pendaftaran` |

Notifikasi dari job dikirim **sekali per hari per kelompok** (bukan setiap 10 menit) dan tidak dikirim bila jumlahnya 0. Notifikasi pengelola untuk alur baru lain sudah dirinci di temuan masing-masing: tutor menjawab penawaran (#41), konsultasi baru (#44), jawaban usulan jadwal (#45), koreksi presensi (#46), klarifikasi keberatan (#47), perubahan ketersediaan tutor (#48), pengajuan berhenti/cuti (#49), dan laporan selisih honor (#50).

- **Kode error:** tidak ada endpoint baru.
- **Rencana FE:** jenis baru `tagihan`, `presensi`, `ulasan` ditambahkan ke `PengelolaNotificationKind` beserta ikonnya (sementara jenis tak dikenal tampil dengan ikon lonceng); notifikasi ikut tampil sebagai toast lewat polling (#51).
- **Status:** ✅ BE `ec98d21`, FE selesai: ikon untuk jenis `tagihan`, `presensi`, `ulasan`, `akun`. BUG-08 selesai di `fd374df`.

### 4.3 🟢 Kecil

#### #54 · Detail riwayat pembayaran wali

- **Lokasi:** `modules/wali/wali.service.ts:951` (`payments`), `:960` (`paymentResult`), `modules/shared/serializers.ts:327` (`serializePayment`).
- **Masalah:** Daftar Riwayat Pembayaran wali belum punya layar detail. Endpoint `GET /wali/pembayaran/:trxId` sudah ada dan membalas `{ payment, bill }`, jadi **tidak perlu endpoint baru**, tetapi `payment` hanya berisi `id`, `billId`, `billPeriod`, `amount`, `method`, `status`, `createdAt`. Tanggal bayar sebenarnya (`paidAt`), asal transaksi (dibayar wali di aplikasi atau dicatat pengelola), bukti pembayaran manual, nama siswa, dan sisa tagihan setelah transaksi tidak dikirim.
- **Dampak:** Wali tidak bisa melihat rincian satu transaksi (mis. pembayaran tunai yang dicatat pengelola beserta buktinya), dan wali dengan lebih dari satu anak tidak bisa membedakan transaksi di daftar karena nama siswa tidak ada.

**Endpoint yang perlu dikerjakan**

| Method | Endpoint | Perubahan |
| --- | --- | --- |
| GET | `/wali/pembayaran` | Tambah field baru di setiap item (lihat di bawah) |
| GET | `/wali/pembayaran/:trxId` | Tambah field baru di `payment` |
| GET | `/wali/pembayaran/:trxId/kuitansi` | **Baru, opsional.** Unduh kuitansi PDF (memakai generator laporan yang sudah ada); respons `{ name, size, url }` seperti `POST /pengelola/laporan-keuangan/unduh` |

**Payload yang dibutuhkan FE**

`payment` di kedua endpoint, bentuk yang sekarang ditambah field bertanda **baru**:

```json
{
  "id": "TRX-20261128-8843",
  "number": "TRX-20261128-8843",
  "billId": "bill-aisyah-current",
  "billPeriod": "2026-11-01T00:00:00.000Z",
  "studentName": "Aisyah Putri",
  "amount": 150000,
  "method": "QRIS",
  "status": "berhasil",
  "createdAt": "2026-11-28T09:39:14.298Z",
  "paidAt": "2026-11-28T09:39:14.301Z",
  "source": "aplikasi",
  "balanceAfter": 0
}
```

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `number` | `string` | **Baru.** Nomor transaksi yang ditampilkan. Pembayaran manual dari pengelola saat ini tidak punya `externalId`, sehingga `id` berisi cuid; mohon beri nomor `TRX-…` juga |
| `studentName` | `string` | **Baru.** Nama siswa pemilik tagihan |
| `paidAt` | `string \| null` | **Baru.** Waktu pembayaran diterima (pembayaran manual: tanggal yang diisi pengelola). `null` bila belum berhasil |
| `source` | `"aplikasi"` \| `"pengelola"` | **Baru.** Dibayar wali di aplikasi atau dicatat pengelola |
| `balanceAfter` | `number` | **Baru.** Sisa tagihan setelah transaksi ini (dihitung dari transaksi berhasil sampai `paidAt`) |
| `proof` | `{ name, url }?` | **Baru.** Bukti pembayaran manual bila ada (`url` relatif terhadap host BE) |
| `method` | `string` | Sudah ada. Untuk pembayaran manual berisi `Tunai di LBB` atau `Transfer bank` |

- **Kode error:** tetap `404 NOT_FOUND` bila transaksi tidak ada atau bukan milik wali.
- **Rencana FE:** baris di tab Riwayat Pembayaran bisa diketuk dan membuka layar baru **Detail Pembayaran** (nomor transaksi, status, tanggal bayar, metode, nominal, tagihan & siswa, sisa setelah transaksi, bukti, tombol Unduh Kuitansi bila endpoint opsional tersedia); nama siswa ditampilkan di daftar. Layar ini bisa dibuat FE lebih dulu dengan data yang sudah ada, lalu dilengkapi saat field baru tersedia.
- **Status:** ✅ BE `ec98d21` termasuk kuitansi opsional, FE selesai: layar Detail Pembayaran dan tombol Unduh Kuitansi (diuji dengan BE lokal).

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

**Kode error fase 6 yang dibaca FE** (lokasi per commit `ec98d21`)

| Kode | HTTP | Endpoint | `details` yang dibaca | Lokasi BE |
| --- | --- | --- | --- | --- |
| `proposal_pending` | 409 | `POST /pengelola/pendaftaran/:id/usulan-jadwal` | - | `modules/pengelola/pengelola.service.ts:1095` |
| `not_filled` | 409 | `POST /tutor/presensi/:id/koreksi` | - | `modules/tutor/tutor.service.ts:466` |
| `already_finalized` | 409 | `POST /tutor/presensi/:id/koreksi`, `POST /pengelola/koreksi-presensi/:id` | - | `modules/tutor/tutor.service.ts:472`, `modules/pengelola/pengelola.service.ts:1502` |
| `correction_pending` | 409 | `POST /tutor/presensi/:id/koreksi` | - | `modules/tutor/tutor.service.ts:478` |
| `not_objected` | 409 | `POST /tutor/presensi/:id/klarifikasi` | - | `modules/tutor/tutor.service.ts:527` |
| `request_pending` | 409 | `POST /wali/jadwal/:routineId/berhenti` | `requestId` | `modules/wali/wali.service.ts:391` |
| `not_paid` | 409 | `POST /tutor/honor/:bulan/konfirmasi` | - | `modules/shared/honor.service.ts:178` |
| `already_answered` | 409 | `POST /tutor/penawaran/:id/terima`, `/tolak` | - | `modules/shared/offers.service.ts:45` |
| `duplicate_field` | 409 | `PUT /wali/akun`, `PUT /tutor/akun` | `field` (`email`) | `modules/wali/wali.service.ts:240`, `modules/tutor/tutor.service.ts:745` |
| `active_schedule` | 409 | `PUT /tutor/ketersediaan` | `schedules[]` (objek `{ id, day, startTime, endTime, subject, studentName }`) | `modules/tutor/tutor.service.ts:824` |
| `already_processed` | 409 | usulan jadwal (pengelola & wali), `POST /wali/jadwal/:routineId/berhenti`, `POST /pengelola/pengajuan-berhenti/:id`, `POST /pengelola/koreksi-presensi/:id`, `POST /tutor/presensi/:id/klarifikasi` | - | `modules/pengelola/pengelola.service.ts`, `modules/wali/wali.service.ts`, `modules/tutor/tutor.service.ts` |

Perhatikan `active_schedule`: di `PATCH /pengelola/*/status` `details.schedules` berisi **angka**, sedangkan di `PUT /tutor/ketersediaan` berisi **daftar objek**; FE menangani keduanya. `already_generated` (#42) dan kode konsultasi (#44) sudah dibaca FE; `invalid_password` (#36) dibaca layar Ganti Password.

## Lampiran A. Status endpoint per peran

Kolom **File FE** relatif terhadap `pintara-frontend/src/features/`; berguna untuk melihat layar mana yang terdampak bila sebuah endpoint diubah.

| Status | Arti | Jumlah |
| --- | --- | --- |
| ✅ | Terhubung ke BE (mock sudah dihapus) | 143 |
| ⬜ | Belum disambungkan FE | 0 |
| ➖ | Tidak perlu disambungkan (alias, duplikat, kanonik dari alias yang dipakai FE, cek server, atau pemicu manual) | 11 |
| | **Total endpoint BE** (`fd374df`) | **154** |

Endpoint ⬜: tidak ada lagi; `POST /publik/konsultasi` (#44) disambungkan di `feature/formulir-konsultasi`. Empat endpoint tindak lanjut TL-1 s.d. TL-4 (bagian 3.1) ditambahkan BE di `fd374df` dan sudah dihitung.

Endpoint ➖: `GET /health`, `GET /wali/profil`, `GET /wali/jadwal/rutin/:id`, `POST /wali/tagihan/:id/pembayaran`, `POST /pengelola/pengingat/jalankan` (pemicu manual job pengingat, temuan #37b), dan alias `notifikasi/:id/read` + `notifikasi/read-all` untuk ketiga peran (6).

### Auth

| Method | Endpoint | Status | File FE | Catatan |
| --- | --- | --- | --- | --- |
| POST | `/auth/login` | ✅ | `auth/api/login.ts` | token disimpan + cache sesi diisi; `mustChangePassword` → pengalihan ke `/ganti-password` (#36) |
| GET | `/auth/me` | ✅ | `auth/api/session.ts` | dipakai `requireRole` / `redirectIfAuthenticated` di `src/app/auth-guards.ts`; `mustChangePassword` dibaca `requireSession` (#36) |
| POST | `/auth/logout` | ✅ | `akun/api/akun.ts` | BE stateless; FE selalu menghapus token |
| POST | `/auth/ganti-password` | ✅ | `auth/api/password.ts` | `changePassword`; layar Ganti Password (wajib/sukarela) (#36, BUG-28) |
| POST | `/auth/lupa-password` | ✅ | `auth/api/password.ts` | `forgotPassword`; layar Lupa Password (#36; batas per akun ditunda) |
| PUT | `/auth/me/foto` | ✅ | `akun/api/foto.ts` | `uploadAvatar`; multipart, field `file` (#52) |
| DELETE | `/auth/me/foto` | ✅ | `akun/api/foto.ts` | `deleteAvatar` (#52) |

### Health

| Method | Endpoint | Status | File FE | Catatan |
| --- | --- | --- | --- | --- |
| GET | `/health` | ➖ | - | cek server, tidak dipakai UI |

### Realtime & publik

| Method | Endpoint | Status | File FE | Catatan |
| --- | --- | --- | --- | --- |
| GET | `/events` | ✅ | `src/lib/api/events.ts` | `openEventStream`, dipakai `notifikasi/components/notification-watcher.tsx` (#51); BUG-12 selesai di `fd374df`, belum diuji ulang |
| POST | `/publik/konsultasi` | ✅ | `landing/api/konsultasi.ts` (`submitConsultation`; formulir `landing/components/consultation-section.tsx`) | #44; rate limit berlaku di `fd374df` |

### Wali (`/wali/*`)

| Method | Endpoint | Status | File FE | Catatan |
| --- | --- | --- | --- | --- |
| GET | `/wali/dashboard` | ✅ | `dashboard/api/wali-dashboard.ts` | `getWaliDashboard` (temuan #40) |
| GET | `/wali/profil` | ➖ | - | duplikat `/wali/pendaftaran/defaults` (temuan #2) |
| GET | `/wali/akun` | ✅ | `akun/api/akun.ts` | `getWaliAccount` |
| PUT | `/wali/akun` | ✅ | `akun/api/akun.ts` | `updateWaliAccount`; 409 `duplicate_field` → galat di field email (#48) |
| GET | `/wali/pendaftaran/defaults` | ✅ | `pendaftaran/api/pendaftaran.ts` | `getPendaftaranDefaults` (isian awal nama & WhatsApp wali) |
| POST | `/wali/pendaftaran` | ✅ | `pendaftaran/api/pendaftaran.ts` | `submitPendaftaran`; 409 `already_registered` (`details.registrationId`) → banner "Siswa sudah terdaftar"; 422 → `applyFieldErrors` + pindah ke langkah field tsb. |
| GET | `/wali/pendaftaran` | ✅ | `pendaftaran/api/pendaftaran.ts` | `getOngoingRegistrations`; `?status=berjalan` → kartu "Pendaftaran berjalan" di Beranda (temuan #1, `3b4b345`) |
| GET | `/wali/pendaftaran/terbaru` | ✅ | `pendaftaran/api/pendaftaran.ts` | `getRegistrationStatus()`; `registration: null` → tampilan kosong |
| GET | `/wali/pendaftaran/:id` | ✅ | `pendaftaran/api/pendaftaran.ts` | `getRegistrationStatus(id)`; 404 → "Pendaftaran tidak ditemukan" (temuan #15, `e892351`); `scheduleProposal` (#45) |
| POST | `/wali/pendaftaran/:id/usulan-jadwal/terima` | ✅ | `pendaftaran/api/pendaftaran.ts` | `acceptScheduleProposal`; 409 `already_processed` → toast + muat ulang (#45) |
| POST | `/wali/pendaftaran/:id/usulan-jadwal/tolak` | ✅ | `pendaftaran/api/pendaftaran.ts` | `declineScheduleProposal`; body `{ note? }` (#45) |
| GET | `/wali/jadwal` | ✅ | `jadwal/api/jadwal.ts` | `getWaliSchedule` |
| GET | `/wali/jadwal/rutin/:id` | ➖ | - | kanonik dari alias `GET /wali/jadwal/:id` yang dipakai FE |
| GET | `/wali/jadwal/:id` | ✅ | `jadwal/api/jadwal.ts` | `getRoutine`; alias dari `/wali/jadwal/rutin/:id` |
| POST | `/wali/pengajuan-jadwal` | ✅ | `jadwal/api/jadwal.ts` | `submitScheduleChange` |
| GET | `/wali/pengajuan-jadwal/:id` | ✅ | `jadwal/api/jadwal.ts` | `getChangeRequest` |
| POST | `/wali/jadwal/:routineId/berhenti` | ✅ | `jadwal/api/jadwal.ts` | `submitStopRequest`; 409 `request_pending` → banner + "Lihat pengajuan" (`details.requestId`), 409 `already_processed` → toast (#49) |
| GET | `/wali/pengajuan-berhenti` | ✅ | `jadwal/api/jadwal.ts` | `getStopRequests`; `?siswa=`, bagian Pengajuan di Jadwal dan banner di Detail Jadwal (TL-1) |
| GET | `/wali/pengajuan-berhenti/:id` | ✅ | `jadwal/api/jadwal.ts` | `getStopRequest`; layar Detail Pengajuan, 404 → keadaan kosong (TL-2) |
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
| GET | `/wali/pembayaran/:trxId/kuitansi` | ✅ | `tagihan/api/tagihan.ts` | `getPaymentReceipt`; diminta hanya saat tombol Unduh Kuitansi ditekan (#54) |
| GET | `/wali/notifikasi` | ✅ | `notifikasi/api/notifikasi.ts` | `getNotifications` |
| POST | `/wali/notifikasi/:id/read` | ➖ | - | alias bahasa Inggris dari `dibaca`/`dibaca-semua` |
| POST | `/wali/notifikasi/read-all` | ➖ | - | alias bahasa Inggris dari `dibaca`/`dibaca-semua` |
| POST | `/wali/notifikasi/:id/dibaca` | ✅ | `notifikasi/api/notifikasi.ts` | `markRead`; 404 ID asing → tujuan tetap dibuka (temuan #38, `8384f72`) |
| POST | `/wali/notifikasi/dibaca-semua` | ✅ | `notifikasi/api/notifikasi.ts` | `markAllRead` |

### Tutor (`/tutor/*`)

| Method | Endpoint | Status | File FE | Catatan |
| --- | --- | --- | --- | --- |
| GET | `/tutor/dashboard` | ✅ | `dashboard/api/tutor-dashboard.ts` | `getTutorDashboard` (temuan #40); tugas `penawaran` (#41) |
| GET | `/tutor/akun` | ✅ | `akun/api/akun.ts` | `getTutorAccount` |
| PUT | `/tutor/akun` | ✅ | `akun/api/akun.ts` | `updateTutorAccount`; 409 `duplicate_field` (#48) |
| PUT | `/tutor/ketersediaan` | ✅ | `akun/api/akun.ts` | `updateAvailability`; 409 `active_schedule` → banner + daftar jadwal bentrok (#48, TL-8) |
| GET | `/tutor/presensi` | ✅ | `presensi/api/presensi.ts` | `getTutorSessions` |
| GET | `/tutor/presensi/status` | ✅ | `presensi/api/presensi.ts` | `getAttendanceStatus` |
| GET | `/tutor/presensi/:id` | ✅ | `presensi/api/presensi.ts` | `getTutorSession` |
| POST | `/tutor/presensi/:id` | ✅ | `presensi/api/presensi.ts` | `submitAttendance`; 409 `already_filled`, 400 `not_started` |
| POST | `/tutor/presensi/:id/koreksi` | ✅ | `presensi/api/presensi.ts` | `submitCorrection`; hanya field yang berubah; 409 `not_filled`/`already_finalized`/`correction_pending` (#46) |
| POST | `/tutor/presensi/:id/klarifikasi` | ✅ | `presensi/api/presensi.ts` | `submitClarification`; 409 `not_objected`/`already_processed`/`already_filled` (#47) |
| POST | `/tutor/dokumentasi` | ✅ | `presensi/api/presensi.ts` | `uploadDocumentation`; multipart, field `file`; `url` dikirim ulang di `attachment` presensi (temuan #27, `7a1f9f4`) |
| GET | `/tutor/riwayat` | ✅ | `presensi/api/presensi.ts` | `getTutorHistory` |
| GET | `/tutor/jadwal` | ✅ | `jadwal/api/jadwal-tutor.ts` | `getTutorSchedule` |
| GET | `/tutor/jadwal/:id` | ✅ | `jadwal/api/jadwal-tutor.ts` | `getTutorScheduleSession`; tanpa request tambahan (temuan #23, `4868bad`) |
| POST | `/tutor/pengajuan-jadwal` | ✅ | `jadwal/api/jadwal-tutor.ts` | `submitTutorScheduleChange`; `routineId` = `PairSession`, 409 `already_processed` → "Pengajuan sudah ada" (temuan #25, `d1413a0`) |
| GET | `/tutor/penawaran` | ✅ | `penawaran/api/penawaran-tutor.ts` | `getTutorOffers` (#41) |
| GET | `/tutor/penawaran/:id` | ✅ | `penawaran/api/penawaran-tutor.ts` | `getTutorOffer`; 404 → "Penawaran tidak ditemukan" (#41) |
| POST | `/tutor/penawaran/:id/terima` | ✅ | `penawaran/api/penawaran-tutor.ts` | `acceptTutorOffer`; 409 `already_answered` (#41) |
| POST | `/tutor/penawaran/:id/tolak` | ✅ | `penawaran/api/penawaran-tutor.ts` | `declineTutorOffer`; 422 `reason` (#41) |
| GET | `/tutor/honor` | ✅ | `keuangan/api/honor-tutor.ts` | `getTutorHonors` (#50) |
| GET | `/tutor/honor/:bulan` | ✅ | `keuangan/api/honor-tutor.ts` | `getTutorHonor`; 404 → tampilan kosong (#50) |
| POST | `/tutor/honor/:bulan/konfirmasi` | ✅ | `keuangan/api/honor-tutor.ts` | `confirmTutorHonor`; 409 `not_paid`, 422 `note` (#50) |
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
| POST | `/pengelola/pendaftaran/:id/usulan-jadwal` | ✅ | `pencocokan/api/pencocokan.ts` | `proposeSchedule`; 409 `proposal_pending`/`already_processed` (#45) |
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
| GET | `/pengelola/pengajuan-berhenti` | ✅ | `jadwal-les/api/jadwal-les.ts` | `getStopRequests`; bagian "Pengajuan berhenti / cuti" di Jadwal (#49) |
| GET | `/pengelola/pengajuan-berhenti/:id` | ✅ | `jadwal-les/api/jadwal-les.ts` | `getStopRequest`; layar Tinjau, 404 → keadaan kosong (TL-3) |
| POST | `/pengelola/pengajuan-berhenti/:id` | ✅ | `jadwal-les/api/jadwal-les.ts` | `decideStopRequest`; 409 `already_processed` (#49) |
| GET | `/pengelola/presensi` | ✅ | `presensi/api/verifikasi-presensi.ts` | `getFinalOverview` |
| POST | `/pengelola/presensi/final` | ✅ | `presensi/api/verifikasi-presensi.ts` | `finalizeAttendance` |
| GET | `/pengelola/presensi/:id/keberatan` | ✅ | `presensi/api/verifikasi-presensi.ts` | `getObjection`; `clarification` (#47) |
| POST | `/pengelola/presensi/:id/keberatan` | ✅ | `presensi/api/verifikasi-presensi.ts` | `reviewObjection` |
| GET | `/pengelola/koreksi-presensi` | ✅ | `presensi/api/verifikasi-presensi.ts` | `getCorrections`; bagian "Koreksi dari tutor" di Verifikasi Presensi (#46) |
| GET | `/pengelola/koreksi-presensi/:id` | ✅ | `presensi/api/verifikasi-presensi.ts` | `getCorrection`; layar Tinjau Koreksi, 404 → keadaan kosong (TL-4) |
| POST | `/pengelola/koreksi-presensi/:id` | ✅ | `presensi/api/verifikasi-presensi.ts` | `decideCorrection`; 409 `already_finalized`/`already_processed` (#46) |
| GET | `/pengelola/honor` | ✅ | `keuangan/api/honor.ts` | `getHonorRecap` |
| POST | `/pengelola/honor/hitung` | ✅ | `keuangan/api/honor.ts` | `calculateHonor` |
| GET | `/pengelola/honor/:bulan/:tutorId` | ✅ | `keuangan/api/honor.ts` | `getHonorDetail`; `confirmation` (#50) |
| POST | `/pengelola/honor/:bulan/:tutorId/bayar` | ✅ | `keuangan/api/honor.ts` | `recordHonorPayment`; multipart, field `proof`; `amount` tetap kumulatif, riwayat dari `payments[]` (temuan #34, `f2bb249`) |
| GET | `/pengelola/tutor` | ✅ | `data-master/api/data-master.ts` | `getTutors` |
| POST | `/pengelola/tutor` | ✅ | `data-master/api/data-master.ts` | `saveTutor`; `email` wajib, toast dari `credentialDelivery` (temuan #8, #36, BUG-06) |
| GET | `/pengelola/tutor/:id` | ✅ | `data-master/api/data-master.ts` | `getTutor` |
| PUT | `/pengelola/tutor/:id` | ✅ | `data-master/api/data-master.ts` | `saveTutor` |
| PATCH | `/pengelola/tutor/:id/status` | ✅ | `data-master/api/data-master.ts` | `setTutorStatus`; 409 `active_schedule` bila masih ada jadwal |
| PUT | `/pengelola/tutor/:id/foto` | ✅ | `data-master/api/data-master.ts` | `uploadTutorPhoto` (#52) |
| GET | `/pengelola/siswa` | ✅ | `data-master/api/data-master.ts` | `getStudents` |
| GET | `/pengelola/siswa/:id` | ✅ | `data-master/api/data-master.ts` | `getStudent` |
| PATCH | `/pengelola/siswa/:id/status` | ✅ | `data-master/api/data-master.ts` | `setStudentStatus`; 409 `active_schedule` bila masih ada jadwal |
| GET | `/pengelola/akun/siswa` | ✅ | `manajemen-akun/api/akun.ts` | `getLinkableStudents` (pilihan "Tautkan ke siswa") |
| GET | `/pengelola/akun` | ✅ | `manajemen-akun/api/akun.ts` | `getAccounts`; query `peran`, `q` |
| POST | `/pengelola/akun` | ✅ | `manajemen-akun/api/akun.ts` | `saveAccount`; 409 `duplicate_field` → error di field email/username; toast dari `credentialDelivery` (#36, BUG-06) |
| GET | `/pengelola/akun/:id` | ✅ | `manajemen-akun/api/akun.ts` | `getAccount`; 404 → "Akun tidak ditemukan" |
| PUT | `/pengelola/akun/:id` | ✅ | `manajemen-akun/api/akun.ts` | `saveAccount` (mode ubah) |
| POST | `/pengelola/akun/:id/reset-password` | ✅ | `manajemen-akun/api/akun.ts` | `resetPassword` → `{ email, credentialDelivery }`; toast dari `credentialDelivery` (#36, BUG-06) |
| PATCH | `/pengelola/akun/:id/status` | ✅ | `manajemen-akun/api/akun.ts` | `setAccountStatus`; 409 `active_schedule` untuk tutor → pesan BE di toast |
| PUT | `/pengelola/akun/:id/siswa` | ✅ | `manajemen-akun/api/akun.ts` | `linkStudents`; body `{ siswaIds }` |
| GET | `/pengelola/konsultasi` | ✅ | `konsultasi/api/konsultasi.ts` | `getConsultations`; daftar per tab, kartu di Pendaftaran, dan layar detail (sampai TL-11) (#44) |
| PATCH | `/pengelola/konsultasi/:id` | ✅ | `konsultasi/api/konsultasi.ts` | `updateConsultation`; status (dihubungi, ditutup, buka kembali) dan catatan (#44, TL-12) |
| POST | `/pengelola/konsultasi/:id/akun` | ✅ | `konsultasi/api/konsultasi.ts` | `createConsultationAccount`; toast dari `credentialDelivery`; 409 `already_processed`/`duplicate_field`, 422 email → toast (#44) |
| GET | `/pengelola/riwayat-les` | ✅ | `rekap-les/api/rekap-les.ts` | `getLessonRecap` |
| GET | `/pengelola/laporan-keuangan` | ✅ | `keuangan/api/laporan.ts` | `getFinanceSummary` |
| POST | `/pengelola/laporan-keuangan/unduh` | ✅ | `keuangan/api/laporan.ts` | `generateReport` |
| GET | `/pengelola/tagihan` | ✅ | `keuangan/api/laporan.ts` | `getStudentBills`; `generatedAt` → "Diterbitkan <tanggal>" (#42) |
| GET | `/pengelola/tagihan/:id` | ✅ | `keuangan/api/laporan.ts` | `getStudentBill` |
| POST | `/pengelola/tagihan/:id/pembayaran` | ✅ | `keuangan/api/laporan.ts` | `recordManualPayment`; multipart dengan field `proof` bila ada bukti, JSON bila tidak (temuan #35, `31e8b69`) |
| GET | `/pengelola/tarif` | ✅ | `keuangan/api/tarif.ts` | `getTariffs`; layar Tarif per Sesi dan ringkasan di Laporan Keuangan (#42) |
| PUT | `/pengelola/tarif` | ✅ | `keuangan/api/tarif.ts` | `saveTariffs`; tarif jenjang + tarif khusus mapel; belum bisa menghapus (TL-13) |
| POST | `/pengelola/tagihan/terbitkan` | ✅ | `keuangan/api/tarif.ts` | `issueBills`; toast `created`/`skipped`, `409 already_generated` hanya bila semua siswa `sudah_ada` (BUG-09 ✅ `8c69f85`) (#42) |
| GET | `/pengelola/pengaturan-notifikasi` | ✅ | `pengaturan-notifikasi/api/pengaturan-notifikasi.ts` | `getNotificationSettings` |
| GET | `/pengelola/pengaturan-notifikasi/:id` | ✅ | `pengaturan-notifikasi/api/pengaturan-notifikasi.ts` | `getNotificationSetting` |
| PUT | `/pengelola/pengaturan-notifikasi/:id` | ✅ | `pengaturan-notifikasi/api/pengaturan-notifikasi.ts` | `saveNotificationSetting`; 422 `{ variables }` (temuan #5) |
| GET | `/pengelola/riwayat-notifikasi` | ✅ | `riwayat-notifikasi/api/riwayat-notifikasi.ts` | `getNotificationLogs`; `simulated`, jenis `kredensial-akun` (#39) |
| POST | `/pengelola/riwayat-notifikasi/kirim-ulang` | ✅ | `riwayat-notifikasi/api/riwayat-notifikasi.ts` | `resendAllFailed` |
| GET | `/pengelola/riwayat-notifikasi/:id` | ✅ | `riwayat-notifikasi/api/riwayat-notifikasi.ts` | `getNotificationLog` |
| POST | `/pengelola/riwayat-notifikasi/:id/kirim-ulang` | ✅ | `riwayat-notifikasi/api/riwayat-notifikasi.ts` | `resendNotification`; 409 `resend_failed` |
| GET | `/pengelola/notifikasi` | ✅ | `notifikasi/api/notifikasi-pengelola.ts` | `getPengelolaNotifications`; jenis `tagihan`, `presensi`, `ulasan`, `akun` (#53) |
| POST | `/pengelola/notifikasi/:id/dibaca` | ✅ | `notifikasi/api/notifikasi-pengelola.ts` | `markPengelolaRead`; 404 ID asing → tujuan tetap dibuka (temuan #38) |
| POST | `/pengelola/notifikasi/dibaca-semua` | ✅ | `notifikasi/api/notifikasi-pengelola.ts` | `markAllPengelolaRead` |
| POST | `/pengelola/notifikasi/:id/read` | ➖ | - | alias bahasa Inggris dari `dibaca`/`dibaca-semua` |
| POST | `/pengelola/notifikasi/read-all` | ➖ | - | alias bahasa Inggris dari `dibaca`/`dibaca-semua` |
| POST | `/pengelola/pengingat/jalankan` | ➖ | - | pemicu manual job pengingat (temuan #37b), tidak dipakai UI |

## Lampiran B. Riwayat integrasi FE per branch

Catatan kerja FE: pembagian branch, commit, dan hasil uji manual per endpoint. Tidak perlu dibaca untuk memperbaiki temuan; disertakan sebagai bukti uji.

<details>
<summary>Tampilkan riwayat per branch (24 branch, PR #8–#25, #31, `feature/api-integrations`, dan PR #39–#43)</summary>

### Pembagian per branch

Konvensi: satu branch `feature/<fitur>-integration` per folder fitur di `src/features/`, dibuat dari `develop`, di-merge lewat PR ke `develop`.
Urutan mengikuti alur bisnis (pendaftaran → verifikasi → pencocokan → penawaran → jadwal → presensi → tagihan/honor), supaya data hasil branch sebelumnya bisa dipakai untuk menguji branch berikutnya. Dashboard dikerjakan terakhir karena merangkum data fitur lain.

Branch #1–#18 di-merge ke `develop` lewat PR #8–#25 (terakhir 30 Nov 2026), branch #19 lewat PR #31, dan branch #20 berisi tahap 1–5 fase 6. Mulai branch #6: satu commit per endpoint. Data uji dihapus dari DB lokal sebelum merge.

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
| 19 | `feature/api-revision` | ✅ merged (PR #31) | 3 baru (+ penyesuaian kontrak) | `pendaftaran`, `penawaran`, `verifikasi`, `jadwal`, `absensi`, `dashboard`, `keuangan`, `presensi`, `data-master`, `notifikasi` |
| 20 | `feature/api-integrations` | ✅ tahap 1–5 ke `develop`; ⏳ tahap 6–7 (9 endpoint ⬜) menunggu bug BE | 25 baru (fase 6, `ec98d21`) | `penawaran`, `riwayat-notifikasi`, `akun`, `notifikasi`, `keuangan`, `presensi`, `pencocokan`, `pendaftaran`, `jadwal`, `jadwal-les`, `data-master`, `tagihan`, `src/lib/api` |
| 21 | `fix/bug-resolve` | ✅ merged (PR #39) | 7 baru (TL-1 s.d. TL-4, 3 endpoint konsultasi #44) + penyesuaian kontrak | `jadwal`, `jadwal-les`, `presensi`, `manajemen-akun`, `data-master`, `riwayat-notifikasi`, `konsultasi`, `verifikasi` |
| 22 | `feature/tarif-tagihan` | ✅ merged (PR #40) | 3 baru (`GET`/`PUT /pengelola/tarif`, `POST /pengelola/tagihan/terbitkan`, #42) + `generatedAt` | `keuangan` |
| 23 | `feature/ganti-password` | ✅ merged (PR #41) | 2 baru (`POST /auth/ganti-password`, `POST /auth/lupa-password`, #36) + `mustChangePassword` | `auth`, `akun` |
| 24 | `feature/formulir-konsultasi` | ✅ merged (PR #43; `fix/wali-tanpa-anak` PR #42 tanpa endpoint baru, BUG-18) | 1 baru (`POST /publik/konsultasi`, #44) | `landing` |
| | | | **143** ✅ | 11 endpoint ➖ tidak masuk branch mana pun (Lampiran A) |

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

**Hasil uji manual di browser (28 Nov 2026, akun seed `ila`, data uji "Uji FE Tiga/Empat" milik `yuni.lestari`, dibuat + diverifikasi lewat API):**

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

**Hasil uji manual di browser (28 Nov 2026, akun seed `ila`, data uji "Uji FE Tiga–Tujuh" milik `yuni.lestari`, disiapkan lewat API):**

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

**Hasil uji manual di browser (28 Nov 2026, akun seed `ila`, data uji "Uji FE Delapan/Sembilan" milik `yuni.lestari`, disiapkan lewat API, sudah dihapus setelah uji):**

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

Wali melihat tagihan, membayar, dan melihat riwayat pembayaran.

| Method | Endpoint | File FE | Commit |
| --- | --- | --- | --- |
| GET | `/wali/tagihan` | `tagihan/api/tagihan.ts` (`getBills`; hanya tagihan belum lunas, urut jatuh tempo) | `fd47c30` |
| GET | `/wali/tagihan/:id` | `tagihan/api/tagihan.ts` (`getBill`; 404 (tidak ada / milik wali lain) → "Tagihan tidak ditemukan" lewat `isNotFoundError`) | `d293747` |
| POST | `/wali/tagihan/:id/bayar` | `tagihan/api/tagihan.ts` (`createPayment`; alias `/pembayaran`; body `{ nominal, simulateFailure? }`; 400 nominal tidak valid → toast pesan BE + tagihan dimuat ulang) | `9a222fa`, `a068b64` (muat ulang tagihan) |
| GET | `/wali/pembayaran` | `tagihan/api/tagihan.ts` (`getPayments`) | `f806512` |
| GET | `/wali/pembayaran/:trxId` | `tagihan/api/tagihan.ts` (`getPaymentResult`; dipakai halaman bayar untuk memulihkan hasil dari `?trx=…`) | `0fcd01a` |

`GET /wali/pembayaran/:trxId` sebelumnya tidak punya fungsi FE. Sekarang, setelah bayar, nomor transaksi ditulis ke URL (`/wali/tagihan/:id/bayar?trx=TRX-…`). Halaman yang dimuat ulang mengambil hasilnya dari BE. `trx` milik tagihan lain atau tidak dikenal diabaikan (formulir bayar tampil). "Coba Bayar Lagi" menghapus `trx` dari URL. `?hasil=gagal` (hanya development) dikirim sebagai `simulateFailure: true`.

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

Data uji sudah dibersihkan: rekap honor November (1 rekap, 3 baris, 1 pembayaran), 4 notifikasi (3 rekap honor tutor, 1 pembayaran wali), 3 `File` + berkasnya di `uploads/` (2 bukti honor, 1 laporan PDF), 1 transaksi manual; tagihan Fikri dikembalikan ke Rp0 belum bayar (`updatedAt` asli). Jumlah kembali ke baseline sebelum uji (1 rekap, 3 transaksi, 1 file, 12 notifikasi, 16 log). Transaksi QRIS Rp150.000 Aisyah (28 Nov 09:39) bukan data uji FE dan tidak disentuh.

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
| Tambah tutor | ✅ `POST` → profil "Kak Uji FE Tutor" ("Kak" dari BE), kecamatan Kamal diturunkan dari alamat, akun login `uji.fe.tutor` dibuat |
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
