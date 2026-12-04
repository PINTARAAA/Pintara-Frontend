# Laporan Bug Backend · PINTARA

Untuk: tim Backend (`Pintara-Backend`) · Dari: tim Frontend (`pintara-frontend`) · 3 Desember 2026

## 1. Konteks

- **Yang diperiksa:** `Pintara-Backend` @ `ec98d21` (`main`), yaitu hasil pengerjaan 15 temuan terbuka di `api-docs.md` (#36–#54).
- **Cara memeriksa:** membaca kode controller, service, DTO, dan serializer, lalu menjalankan `tsc --noEmit`. Setelah migrasi fase 6 diterapkan (bagian 5), perilaku yang disebut di BUG-10 dan BUG-12 juga dicek dengan server BE lokal saat FE menyambungkan endpoint. Suite e2e (`tests/e2e.test.mjs`) **belum dijalankan** karena suite itu mengubah data DB.
- **Hasil umum:** semua route yang diminta FE sudah ada, dan endpoint yang sudah terintegrasi sebelum fase 6 tidak berubah. Ada **5 bug kritis** (keamanan, integritas data, dan realtime), **7 bug penting**, **1 bug kecil**, dan beberapa perbedaan kontrak (bagian 4).
- **Lokasi kode** relatif terhadap `Pintara-Backend/src/`, nomor baris per commit `ec98d21`.

## 2. Ringkasan & pelacakan

| ID | Prioritas | Temuan asal | Ringkasan | Endpoint | Status |
| --- | --- | --- | --- | --- | --- |
| BUG-01 | 🔴 | #44 | Endpoint konsultasi pengelola bisa diakses wali/tutor | `GET`/`PATCH /pengelola/konsultasi*`, `POST /pengelola/konsultasi/:id/akun` | ⏳ |
| BUG-02 | 🔴 | #36 | Ubah data tutor mereset password tutor | `PUT /pengelola/tutor/:id` | ⏳ |
| BUG-03 | 🔴 | #36, #39 | Password sementara tersimpan plaintext dan terbaca di Riwayat Notifikasi | `GET /pengelola/riwayat-notifikasi`, `GET /pengelola/riwayat-notifikasi/:id` | ⏳ |
| BUG-04 | 🔴 | #36, #44 | Lupa password bisa dipakai mengunci akun orang lain; rate limit ketat tidak berlaku | `POST /auth/lupa-password`, `POST /publik/konsultasi` | ⏳ |
| BUG-12 | 🔴 | #51 | Event SSE tidak pernah sampai ke klien selama Redis aktif | `GET /events` | ⏳ |
| BUG-05 | 🟡 | #42 | Siswa dengan >1 pasangan les hanya ditagih untuk satu pasangan | `POST /pengelola/tagihan/terbitkan`, job tanggal 1 | ⏳ |
| BUG-06 | 🟡 | #36, #39 | `credentialDelivery.status = "terkirim"` padahal hanya simulasi | `POST /pengelola/tutor`, `POST /pengelola/akun`, `POST /pengelola/akun/:id/reset-password`, `POST /pengelola/konsultasi/:id/akun` | ⏳ |
| BUG-07 | 🟡 | #49 | Persetujuan berhenti langsung menutup pasangan walau tanggal efektif di masa depan | `POST /pengelola/pengajuan-berhenti/:id` | ⏳ |
| BUG-08 | 🟡 | #53 | Ringkasan harian pengelola bisa terkirim berkali-kali per hari | job pengingat (tiap 10 menit) | ⏳ |
| BUG-09 | 🟡 | #42 | `409 already_generated` juga muncul saat tidak ada sesi sama sekali | `POST /pengelola/tagihan/terbitkan` | ⏳ |
| BUG-10 | 🟡 | #50, #53 | Tujuan notifikasi honor salah path | notifikasi pengelola saat tutor melaporkan selisih honor | ⏳ |
| BUG-13 | 🟡 | — | Anak yang pendaftarannya ditolak tetap muncul di pilihan anak wali | `GET /wali/dashboard`, `GET /wali/jadwal` (dan endpoint lain yang memakai `waliStudents`) | ⏳ |
| BUG-11 | 🟢 | #36 | Teks email lupa password berbunyi "akun sudah dibuat" | `POST /auth/lupa-password` | ⏳ |

Kolom **Status** mohon diisi tim BE (`✅ selesai di <commit>`, `⏳ dikerjakan`, `💬 perlu diskusi`, `❌ tidak dikerjakan + alasan`).

## 3. Detail bug

### 3.1 🔴 Kritis

#### BUG-01 · Endpoint konsultasi pengelola tidak dijaga peran

- **Lokasi:** `modules/publik/publik.controller.ts:39` (`ConsultationController`), `common/guards.ts:43` (`RolesGuard`).
- **Masalah:** `ConsultationController` (`@Controller('pengelola')`) tidak memakai `@Roles('pengelola')`, berbeda dengan `PengelolaController`. `RolesGuard` meloloskan route tanpa metadata peran (`if (!roles?.length) return true`), sehingga cukup token peran apa pun.
- **Reproduksi:**
  1. Masuk sebagai wali (mis. `yuni.lestari`) lalu ambil token.
  2. `GET /pengelola/konsultasi` dengan token wali → `200` berisi daftar calon wali.
  3. `POST /pengelola/konsultasi/:id/akun` dengan token wali → akun wali baru dibuat.
- **Dampak:** data pribadi calon wali (nama, WhatsApp, email, pesan) terbuka untuk semua pengguna yang login. Wali atau tutor juga bisa mengubah status konsultasi dan membuat akun.
- **Saran:** tambahkan `@Roles('pengelola')` pada `ConsultationController`, atau pindahkan ketiga route ke `PengelolaController`. Pertimbangkan membuat `RolesGuard` menolak secara default untuk controller di bawah `/pengelola`.
- **Kontrak FE:** tidak berubah.

#### BUG-02 · `PUT /pengelola/tutor/:id` mereset password tutor

- **Lokasi:** `modules/pengelola/pengelola.service.ts:2036` (`updateTutor`).
- **Masalah:** `updateTutor` memanggil `this.credentials.issue(tutor.user)` di akhir, sama seperti `createTutor`. `issue()` membuat password acak baru, menyimpannya, men-set `mustChangePassword = true`, lalu mengirim email kredensial.
- **Reproduksi:** pengelola membuka Data Master → Ubah tutor → Simpan tanpa mengubah apa pun. Tutor tidak lagi bisa masuk dengan password lamanya dan menerima email "akun sudah dibuat".
- **Dampak:** setiap perbaikan data tutor (alamat, mapel, tarif) mengunci tutor dari akunnya.
- **Saran:** hapus pemanggilan `credentials.issue()` dari `updateTutor`. Bila email tutor berubah dan memang perlu kredensial baru, buat aksi terpisah (sudah ada `POST /pengelola/akun/:id/reset-password`). Respons `PUT` tidak perlu `credentialDelivery`.

#### BUG-03 · Password sementara tersimpan plaintext di Riwayat Notifikasi

- **Lokasi:** `modules/shared/credentials.service.ts` (`issue`, `message`), `modules/shared/notifications.service.ts` (`logEvent`), `modules/pengelola/pengelola.service.ts:3656` (`serializeNotificationLog`).
- **Masalah:** isi pesan kredensial (`Password sementara: <password>`) disimpan apa adanya di kolom `NotificationLog.message`, lalu dikirim di `GET /pengelola/riwayat-notifikasi` dan `GET /pengelola/riwayat-notifikasi/:id` (field `message`).
- **Dampak:**
  - Siapa pun yang membuka Riwayat Notifikasi, atau punya akses baca DB/backup, bisa melihat password sementara semua akun yang belum menggantinya. Ini bertentangan dengan kontrak #36 ("Password sementara tidak pernah dikembalikan API").
  - Kirim ulang log `kredensial-akun` mengirim password lama yang mungkin sudah diganti atau di-reset lagi.
- **Saran:**
  - Simpan `message` yang sudah disamarkan (mis. `Password sementara: ••••••••`) dan kirim isi asli hanya ke penyedia.
  - Untuk kirim ulang jenis `kredensial-akun`, terbitkan password sementara baru lewat `credentials.issue()`, jangan memutar ulang pesan lama.

#### BUG-04 · Lupa password bisa mengunci akun orang lain; rate limit tidak berlaku

- **Lokasi:** `modules/auth/auth.service.ts` (`forgotPassword`), `modules/auth/auth.controller.ts:58`, `modules/publik/publik.controller.ts:28`, `app.module.ts:37` (`skipIf` throttler `auth`).
- **Masalah:**
  1. `POST /auth/lupa-password` langsung mengganti `passwordHash` akun dengan password sementara baru. Password lama berhenti berlaku seketika, tanpa konfirmasi dari pemilik akun.
  2. `@Throttle({ auth: … })` pada `lupa-password` dan `publik/konsultasi` tidak berpengaruh. Throttler `auth` punya `skipIf` yang hanya meloloskan path `/auth/login`, jadi route lain selalu di-skip dan hanya terkena batas `default` (300 request / 15 menit). Batas 5 request untuk konsultasi juga tidak berlaku.
- **Reproduksi:** kirim `POST /auth/lupa-password` dengan `{ "identifier": "yuni.lestari" }` tanpa token. Password `yuni.lestari` langsung berubah. Ulangi berkali-kali: tidak ada `429` sampai ratusan request.
- **Dampak:** siapa pun yang tahu username atau email bisa terus mereset password orang lain dan membanjiri inbox mereka. Formulir konsultasi publik bisa dipakai spam.
- **Saran:**
  - Lupa password memakai token reset sekali pakai yang kedaluwarsa (mis. 30 menit) dan dikirim lewat email. Password lama tetap berlaku sampai token dipakai. Bila tetap memakai password sementara, simpan sebagai kredensial kedua yang berlaku berdampingan, bukan menimpa password lama.
  - Tambahkan batas per akun (mis. 3 permintaan / jam), selain batas per IP.
  - Perbaiki `skipIf` agar membaca daftar path ketat (`/auth/login`, `/auth/lupa-password`, `/publik/konsultasi`), atau pakai throttler bernama terpisah untuk masing-masing.
- **Kontrak FE:** tidak berubah (`204` tetap). Bila memakai token reset, FE butuh endpoint tambahan `POST /auth/reset-password` `{ token, newPassword }`. Mohon kabari FE.

#### BUG-12 · Event SSE tidak sampai ke klien saat Redis aktif

- **Lokasi:** `infrastructure/redis/redis.service.ts` (`createSubscriber`), `infrastructure/events/events.service.ts` (`ensureSubscriber`, `emit`).
- **Masalah:** subscriber dibuat dengan `enableOfflineQueue: false`, lalu `subscribe(CHANNEL)` langsung dipanggil sebelum koneksinya `ready`. Perintah itu ditolak dan error-nya ditelan `.catch(() => undefined)`, tetapi `this.subscriber` tetap terisi. Akibatnya `emit()` selalu `PUBLISH` ke Redis tanpa ada yang mendengar, dan event tidak pernah diteruskan ke stream.
- **Bukti (lokal, Redis di `localhost:6379`):** `PUBSUB NUMSUB pintara:events` → `0`. Stream `GET /events` milik `ila` hanya menerima `: connected` dan `: ping`; `PUT /tutor/ketersediaan` (yang memanggil `notifyRole('pengelola', …)`) membuat notifikasi di DB tetapi tidak mengirim `event: notification`.
- **Dampak:** fitur realtime #51 tidak berfungsi sama sekali di setiap lingkungan yang memakai Redis, sementara setiap klien tetap membuka koneksi stream.
- **Saran:** tunggu `subscriber.once('ready')` sebelum `subscribe`, atau izinkan offline queue khusus subscriber. Set `this.subscriber` hanya setelah `subscribe` berhasil, dan jatuh ke `deliver()` lokal bila gagal.
- **Dampak ke FE:** klien SSE sudah tersambung, tetapi notifikasi baru tetap datang lewat polling 30 detik. FE baru memperlambat polling setelah stream terbukti mengantar event, jadi bug ini tidak membuat notifikasi lebih lambat dari sebelumnya; hanya belum realtime.

### 3.2 🟡 Penting

#### BUG-05 · Tagihan siswa dengan lebih dari satu pasangan les tidak lengkap

- **Lokasi:** `modules/shared/billing.service.ts` (`issueFor`, perulangan `for (const pair of pairs)`).
- **Masalah:** penerbitan mengulang per **pasangan** aktif, tapi pemeriksaan idempoten (`bill.findFirst({ studentId, period })`) per **siswa**. Pasangan pertama membuat tagihan berisi sesi pasangan itu saja. Pasangan berikutnya milik siswa yang sama dilewati dengan `reason: "sudah_ada"`.
- **Reproduksi:** siswa dengan dua pasangan aktif (mis. Matematika dengan Kak Budi, IPA dengan Kak Nadia) → `POST /pengelola/tagihan/terbitkan { "month": "2026-12" }` → tagihan hanya memuat satu mapel, dan `skipped` berisi siswa yang sama.
- **Dampak:** wali kurang ditagih; Laporan Keuangan tidak akurat.
- **Saran:** kelompokkan sesi per siswa (semua pasangan aktif) sebelum membuat satu `Bill` dengan beberapa `BillItem`. `skipped` cukup satu entri per siswa.

#### BUG-06 · `credentialDelivery` melaporkan "terkirim" untuk pengiriman simulasi

- **Lokasi:** `modules/shared/credentials.service.ts` (`issue`), `infrastructure/mailer/mailer.service.ts` (`send`: tanpa SMTP → `{ simulated: true, status: 'terkirim' }`), `modules/shared/notifications.service.ts` (`logEvent`: WhatsApp selalu `simulated`).
- **Masalah:** `credentialDelivery` hanya membawa `status`, tanpa `simulated`. Akun tanpa email (kanal WhatsApp) atau server tanpa `SMTP_HOST` tetap menghasilkan `status: "terkirim"`. Di `.env` lokal saat ini `SMTP_HOST` belum diisi.
- **Dampak:** FE menampilkan "Password sementara dikirim ke …" padahal tidak ada pesan yang keluar, dan karena password tidak pernah dikembalikan API, pengguna tidak bisa masuk.
- **Saran:** tambahkan `credentialDelivery.simulated: boolean` (sama seperti `NotificationLog.simulated`), atau laporkan `status: "gagal"` dengan `reason: "Penyedia belum dikonfigurasi"` bila simulasi. FE akan menampilkan toast peringatan bila `simulated` bernilai `true`.

#### BUG-07 · Persetujuan berhenti menutup pasangan sebelum tanggal efektif

- **Lokasi:** `modules/pengelola/pengelola.service.ts:1181` (`decideStopRequest`).
- **Masalah:** untuk `type = "berhenti"`, `pair.status` langsung diubah ke `selesai` saat disetujui. Sesi yang hanya dibatalkan adalah yang `start >= effectiveFrom`, tapi seluruh layar dan job memfilter `pair.status = "aktif"`.
- **Reproduksi:** wali mengajukan berhenti efektif 1 Januari; pengelola menyetujui pada 3 Desember → jadwal Desember hilang dari Jadwal wali/tutor, pengingat dan tagihan Desember tidak lagi menghitung pasangan itu.
- **Dampak:** sisa sesi sebelum tanggal berhenti tidak muncul, tidak diingatkan, dan tidak ditagih, padahal masih berjalan.
- **Saran:** simpan `endsAt = effectiveFrom` pada pasangan dan ubah status ke `selesai` lewat job harian saat tanggalnya tiba, atau ubah status langsung hanya bila `effectiveFrom <= hari ini`.

#### BUG-08 · Ringkasan harian pengelola bisa terkirim berkali-kali

- **Lokasi:** `modules/shared/reminders.service.ts:507` (`alreadySentToday`), dipakai `remindOverdueBills`, `remindReadyToFinalize`, dan job ringkasan lain.
- **Masalah:** pemeriksaan "sudah dikirim hari ini" mencocokkan `kind` **dan `title`**, sedangkan `title` memuat angka (mis. "3 tagihan lewat jatuh tempo"). Job berjalan tiap 10 menit, jadi setiap kali jumlahnya berubah notifikasi baru dikirim lagi pada hari yang sama.
- **Dampak:** bertentangan dengan kontrak #53 ("sekali per hari per kelompok"); pengelola menerima notifikasi berulang.
- **Saran:** cocokkan berdasarkan kunci kelompok yang tetap (mis. kolom `digestKey = "tagihan-lewat-tempo"`, atau `to` + `kind`), bukan `title`.

#### BUG-09 · `409 already_generated` untuk periode tanpa sesi

- **Lokasi:** `modules/shared/billing.service.ts` (`issueFor`, `if (created === 0)`).
- **Masalah:** `409 already_generated` dilempar setiap kali tidak ada tagihan yang dibuat, termasuk bila semua siswa dilewati karena `tidak_ada_sesi` atau `tarif_belum_diisi`.
- **Dampak:** FE menampilkan "Tagihan periode ini sudah pernah diterbitkan" padahal belum pernah, mis. saat jadwal bulan depan belum dibuat.
- **Saran:** lempar `already_generated` hanya bila semua entri `skipped` beralasan `sudah_ada`. Selain itu kembalikan `200` dengan `created: 0` dan daftar `skipped` agar FE menampilkan alasannya.

#### BUG-10 · Tujuan notifikasi honor tidak cocok dengan route FE

- **Lokasi:** `modules/shared/honor.service.ts` (notifikasi pengelola saat tutor melaporkan selisih): `to: /pengelola/honor/:bulan/:tutorId`.
- **Masalah:** route FE untuk Rincian Honor adalah `/pengelola/keuangan/honor/:month/:tutorId`.
- **Dampak:** mengetuk notifikasi membuka halaman tidak ditemukan. Sementara ini FE memasang route pengalih `/pengelola/honor/:month/:tutorId` → `/pengelola/keuangan/honor/:month/:tutorId` (sudah diuji), jadi notifikasi tetap bisa dibuka. Pengalih bisa dihapus setelah BE diperbaiki.
- **Saran:** ubah menjadi `` `/pengelola/keuangan/honor/${monthKey(active)}/${tutorId}` ``. Tujuan notifikasi lain yang perlu diubah ada di `api-docs.md` bagian 3.1 (TL-5 s.d. TL-7).

#### BUG-13 · Anak yang pendaftarannya ditolak tetap muncul di pilihan anak wali

- **Lokasi:**
  - `modules/wali/wali.service.ts:448` (`submitRegistration`) membuat atau memakai ulang `Student` saat wali **mengirim** pendaftaran (baris 509), sebelum diverifikasi.
  - `modules/pengelola/pengelola.service.ts:418` (`rejectRegistration`) hanya mengubah `Registration.status` menjadi `ditolak`, dan `Student`-nya dibiarkan.
  - `modules/shared/access.service.ts:26` (`waliStudents`) mengembalikan **semua** `Student` milik wali tanpa melihat status pendaftaran atau pasangan les.
- **Masalah:** setelah pendaftaran ditolak, anak tetap ada di `students` pada respons Beranda dan Jadwal wali, jadi tampil di Student switcher. Anak yang pendaftarannya masih menunggu verifikasi juga ikut tampil, padahal belum punya jadwal atau data apa pun.
- **Reproduksi (data lokal):** login `sari.wulandari` → buka Beranda → switcher berisi "lorem ipsum" dan "testing" (pendaftaran `ditolak`, 0 pasangan) serta "Gal Bay" dan "bagasi" (`menunggu_verifikasi`, 0 pasangan).
- **Dampak:** wali bisa memilih anak yang ditolak dan melihat beranda kosong. Seharusnya anak itu hilang dan wali mendaftarkan ulang lewat Daftarkan anak.
- **Saran:**
  - `waliStudents` cukup mengembalikan siswa yang punya pasangan les (`pairs: { some: {} }`) atau pendaftaran `terverifikasi`. Siswa yang hanya punya pendaftaran `ditolak` atau `menunggu_verifikasi` tidak dikembalikan; statusnya tetap terlihat di Status Pendaftaran. Ini sudah keputusan produk: anak yang masih menunggu verifikasi juga disembunyikan dari pilihan anak.
  - Mohon pastikan pemanggil `waliStudents` lain (4 tempat di `wali.service.ts`) tetap benar bila hasilnya kosong, mis. wali yang semua pendaftarannya masih menunggu.
  - Daftar ulang dengan nama yang sama sudah memakai ulang `Student` yang ada (`submitRegistration`), jadi tidak perlu menghapus `Student` saat ditolak.
- **FE:** tidak bisa menyaring sendiri, karena `students` di respons tidak membawa status pendaftaran. Tidak perlu perubahan FE setelah BE diperbaiki.

### 3.3 🟢 Kecil

#### BUG-11 · Teks email lupa password salah konteks

- **Lokasi:** `modules/shared/credentials.service.ts` (`message`).
- **Masalah:** pesan yang sama dipakai untuk akun baru, reset oleh pengelola, dan lupa password: "Halo …, akun PINTARA Anda sudah dibuat."
- **Saran:** terima parameter konteks (`dibuat` / `direset` / `lupa-password`) dan sesuaikan kalimat pembuka.

## 4. Perbedaan kontrak (bukan bug, mohon dikonfirmasi)

FE akan mengikuti perilaku BE di bawah ini kecuali tim BE memilih mengubahnya. Mohon kabari bila ada yang akan diubah.

| Endpoint | Usulan di `api-docs.md` | Perilaku BE sekarang | Rencana FE |
| --- | --- | --- | --- |
| `POST /auth/ganti-password` | `400 VALIDATION_ERROR` untuk `newPassword` | `422 VALIDATION_ERROR` + `details[{ field: "newPassword" }]` | ikuti BE (422 sudah dipetakan ke field) |
| `POST /tutor/penawaran/:id/tolak`, `POST /pengelola/penawaran/:id/ditolak` | `400` bila `reason` tidak dikenal | `422 VALIDATION_ERROR` (`field: "reason"`); endpoint pengelola kini juga menolak alasan di luar 4 nilai | ikuti BE |
| `PUT /pengelola/tarif` | `400 VALIDATION_ERROR` | `422 VALIDATION_ERROR` (`field: "rates.N.level"` / `"rates.N.pricePerSession"`) | ikuti BE |
| `POST /tutor/presensi/:id/koreksi` | `409 already_finalized`, `409 correction_pending` | ditambah `409 not_filled` (presensi belum diisi) | tangani sebagai toast |
| `POST /tutor/presensi/:id/klarifikasi` | `409 already_processed`, `409 already_filled` | ditambah `409 not_objected` (sesi tidak dalam keberatan) | tangani sebagai toast |
| `POST /wali/pendaftaran/:id/usulan-jadwal/terima` & `/tolak` | – | `409 already_processed` bila usulan sudah dijawab atau tidak ada | tangani sebagai toast + muat ulang |
| `POST /wali/jadwal/:routineId/berhenti` | `409 request_pending` | ditambah `409 already_processed` bila pasangan tidak aktif; `request_pending` membawa `details.requestId` | tangani sebagai toast |
| `POST /tutor/honor/:bulan/konfirmasi` | – | `422` (`field: "note"`) bila `received = false` tanpa `note` | tampilkan error di field |
| `POST /pengelola/konsultasi/:id/akun` | – | `422` (`field: "email"`) bila email kosong; `409 duplicate_field`; `409 already_processed` (`details.accountId`) | arahkan ke edit konsultasi |
| `GET /events` | event `notification` dengan `id` | event dari `notifyRole` (semua notifikasi pengelola) **tanpa `id`** | mohon tambahkan `id`; sementara FE memuat ulang daftar notifikasi |
| Notifikasi pengelola | jenis baru `tagihan`, `presensi`, `ulasan` | ditambah `konsultasi` (tidak dipakai; konsultasi memakai `pendaftaran`) dan `akun` (ketersediaan tutor berubah) | tambah ikon `akun` |

## 5. Lingkungan lokal

Langkah setelah `git pull` BE agar server bisa dijalankan:

1. `npm install` (dependensi baru `nodemailer` belum terpasang; `tsc` gagal di `infrastructure/mailer/mailer.service.ts`).
2. `npx prisma migrate deploy` (4 migrasi belum diterapkan: `20261203090000_phase3_features`, `…091000_phase3_notification_simulated`, `…092000_phase3_payment_source`, `…093000_phase3_stop_tutor_relation`).
3. `npx prisma generate` (sudah dijalankan saat pemeriksaan ini).
4. Opsional: isi `SMTP_*` di `.env` (lihat `.env.example`) untuk menguji email sungguhan; tanpa itu semua email ditandai `simulated`.

Mohon tambahkan langkah 1–2 ke README BE bagian "Setelah pull".
