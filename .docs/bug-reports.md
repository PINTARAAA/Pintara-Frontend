# Laporan Bug Backend · PINTARA

Untuk: tim Backend (`Pintara-Backend`) · Dari: tim Frontend (`pintara-frontend`) · 3 Desember 2026

## 1. Konteks

- **Yang diperiksa:** `Pintara-Backend` @ `ec98d21` (`main`), yaitu hasil pengerjaan 15 temuan terbuka di `api-docs.md` (#36–#54).
- **Cara memeriksa:** membaca kode controller, service, DTO, dan serializer, lalu menjalankan `tsc --noEmit`. Setelah migrasi fase 6 diterapkan (bagian 5), perilaku yang disebut di BUG-10 dan BUG-12 juga dicek dengan server BE lokal saat FE menyambungkan endpoint. Suite e2e (`tests/e2e.test.mjs`) **belum dijalankan** karena suite itu mengubah data DB.
- **Pemeriksaan lanjutan (4 Desember):** BUG-14 s.d. BUG-27 ditemukan dari commit yang sama. BUG-14, BUG-15, dan BUG-18 sudah dibuktikan di server dan DB lokal; sisanya dari pembacaan kode, dengan alur reproduksi yang bisa diikuti.
- **Pemeriksaan perbaikan BE (4 Desember):** `Pintara-Backend` @ `fd374df` (cabang `fix/bug-reports-p6`) menutup 12 bug. Hasilnya diperiksa dengan membaca diff dan `tsc --noEmit` (lolos setelah `prisma generate`). Server dan suite e2e belum dijalankan ulang karena migrasi `20261204090000_phase6_bugfixes` belum diterapkan di DB lokal. 10 bug selesai, 3 bug baru sebagian (BUG-03, BUG-04, BUG-09; sisanya ditulis di bagian 3), dan 15 bug belum dikerjakan (BUG-13 s.d. BUG-27, termasuk BUG-14 dan BUG-15 yang baru dilaporkan 4 Desember).
- **Hasil umum:** semua route yang diminta FE sudah ada, dan endpoint yang sudah terintegrasi sebelum fase 6 tidak berubah. Ada **7 bug kritis** (keamanan, integritas data, jadwal, dan realtime), **13 bug penting**, **7 bug kecil**, dan beberapa perbedaan kontrak (bagian 4).
- **Setup email lokal (4 Desember):** email pengembangan ditangkap Mailpit (container Docker `pintara-mailpit`, SMTP `localhost:1025`, inbox `http://localhost:8025`). Saat memasangnya ditemukan BUG-29: aplikasi BE tidak memuat `.env`.
- **Temuan saat menyambungkan Ganti/Lupa Password (4 Desember):** BUG-28 (🔴) dibuktikan di BE lokal. Perbaikannya sekaligus menutup sisa BUG-04.
- **Batas per akun BUG-04 ditunda (4 Desember):** sisa BUG-04 yang masih diminta tinggal `mustChangePassword` pemilik akun.
- **Penurunan prioritas (4 Desember):** BUG-03 diturunkan dari 🔴 ke 🟢 dan dianggap diterima. Perbaikan utamanya sudah ada di `fd374df`; sisa penyamaran log lama ditunda ke pengembangan berikutnya.
- **Lokasi kode** relatif terhadap `Pintara-Backend/src/`, nomor baris per commit `ec98d21`.

## 2. Ringkasan & pelacakan

| ID | Prioritas | Temuan asal | Ringkasan | Endpoint | Status |
| --- | --- | --- | --- | --- | --- |
| BUG-01 | 🔴 | #44 | Endpoint konsultasi pengelola bisa diakses wali/tutor | `GET`/`PATCH /pengelola/konsultasi*`, `POST /pengelola/konsultasi/:id/akun` | ✅ selesai di `fd374df` |
| BUG-02 | 🔴 | #36 | Ubah data tutor mereset password tutor | `PUT /pengelola/tutor/:id` | ✅ selesai di `fd374df` |
| BUG-04 | 🔴 | #36, #44 | Lupa password bisa dipakai mengunci akun orang lain; rate limit ketat tidak berlaku | `POST /auth/lupa-password`, `POST /publik/konsultasi` | ⏳ sebagian di `fd374df`; sisa: `mustChangePassword` pemilik ikut berubah (batas per akun ditunda) |
| BUG-12 | 🔴 | #51 | Event SSE tidak pernah sampai ke klien selama Redis aktif | `GET /events` | ✅ selesai di `fd374df` (belum diuji di server) |
| BUG-14 | 🔴 | — | Sesi les hanya dibuat 8 minggu ke depan; setelah itu jadwal, pengingat, dan tagihan kosong | semua layar jadwal, job tagihan tanggal 1 | ⏳ |
| BUG-15 | 🔴 | — | Upload menerima file `.html`/`.js` dan BE menyajikannya sebagai halaman web | `POST /tutor/dokumentasi`, `PUT /auth/me/foto`, unggah bukti pembayaran oleh pengelola, `GET /uploads/*` | ⏳ |
| BUG-28 | 🔴 | #36 | Password sementara dari Lupa Password tidak bisa dipakai di Ganti Password; pengguna terjebak di layar wajib ganti | `POST /auth/lupa-password`, `POST /auth/login`, `POST /auth/ganti-password` | ⏳ |
| BUG-05 | 🟡 | #42 | Siswa dengan >1 pasangan les hanya ditagih untuk satu pasangan | `POST /pengelola/tagihan/terbitkan`, job tanggal 1 | ✅ selesai di `fd374df` |
| BUG-06 | 🟡 | #36, #39 | `credentialDelivery.status = "terkirim"` padahal hanya simulasi | `POST /pengelola/tutor`, `POST /pengelola/akun`, `POST /pengelola/akun/:id/reset-password`, `POST /pengelola/konsultasi/:id/akun` | ✅ selesai di `fd374df` |
| BUG-07 | 🟡 | #49 | Persetujuan berhenti langsung menutup pasangan walau tanggal efektif di masa depan | `POST /pengelola/pengajuan-berhenti/:id` | ✅ selesai di `fd374df` |
| BUG-08 | 🟡 | #53 | Ringkasan harian pengelola bisa terkirim berkali-kali per hari | job pengingat (tiap 10 menit) | ✅ selesai di `fd374df` |
| BUG-09 | 🟡 | #42 | `409 already_generated` juga muncul saat tidak ada sesi sama sekali | `POST /pengelola/tagihan/terbitkan` | ⏳ sebagian di `fd374df`; sisa: masih 409 bila sebagian siswa `sudah_ada` |
| BUG-10 | 🟡 | #50, #53 | Tujuan notifikasi honor salah path | notifikasi pengelola saat tutor melaporkan selisih honor | ✅ selesai di `fd374df` |
| BUG-13 | 🟡 | — | Anak yang pendaftarannya ditolak tetap muncul di pilihan anak wali | `GET /wali/dashboard`, `GET /wali/jadwal` (dan endpoint lain yang memakai `waliStudents`) | ⏳ |
| BUG-16 | 🟡 | #49 | Sesi yang dibatalkan karena cuti/berhenti tetap tampil, diingatkan, dan diminta presensinya | `GET /wali/dashboard`, `GET /wali/jadwal`, `GET /tutor/dashboard`, `GET /tutor/jadwal`, job pengingat | ⏳ |
| BUG-17 | 🟡 | — | Perubahan jadwal "sekali" mengabaikan hari tujuan; "seterusnya" berlaku seminggu terlalu cepat | `POST /pengelola/pengajuan-jadwal/:id` (keputusan) | ⏳ |
| BUG-18 | 🟡 | #44 | Wali yang belum punya anak terdaftar mendapat 404 di Beranda, Jadwal, dan Riwayat les | `GET /wali/dashboard`, `GET /wali/jadwal`, `GET /wali/riwayat-les` | ⏳ |
| BUG-19 | 🟡 | #49 | Anak yang sudah berhenti les tidak bisa didaftarkan ulang | `POST /wali/pendaftaran` | ⏳ |
| BUG-22 | 🟡 | #34, #50 | Hitung ulang honor menghapus konfirmasi tutor dan bisa menghapus riwayat pembayaran honor | `POST /pengelola/honor/hitung` | ⏳ |
| BUG-23 | 🟡 | #18 | Perbaikan data pendaftaran oleh pengelola tidak sampai ke data siswa | `PUT /pengelola/pendaftaran/:id` | ⏳ |
| BUG-29 | 🟡 | #39 | Aplikasi NestJS tidak memuat `.env`; `SMTP_*`, `JWT_SECRET`, `CORS_ORIGIN`, dan batas throttle memakai nilai default | semua (konfigurasi server) | ⏳ |
| BUG-11 | 🟢 | #36 | Teks email lupa password berbunyi "akun sudah dibuat" | `POST /auth/lupa-password` | ✅ selesai di `fd374df` |
| BUG-03 | 🟢 | #36, #39 | Password sementara tersimpan plaintext dan terbaca di Riwayat Notifikasi | `GET /pengelola/riwayat-notifikasi`, `GET /pengelola/riwayat-notifikasi/:id` | ✅ diterima: perbaikan utama di `fd374df`; sisa (log lama plaintext) diturunkan dari 🔴 dan ditunda ke pengembangan berikutnya |
| BUG-20 | 🟢 | #54 | Dua pembayaran bersamaan bisa saling menimpa `bill.paid` | `POST /wali/tagihan/:id/pembayaran` | ⏳ |
| BUG-21 | 🟢 | — | Wali bisa mengirim pengajuan perubahan jadwal ganda untuk sesi yang sama | `POST /wali/pengajuan-jadwal` | ⏳ |
| BUG-24 | 🟢 | #45 | Usulan jadwal bisa dikirim dan diterima saat penawaran tutor masih berjalan | `POST /pengelola/pendaftaran/:id/usulan-jadwal`, `POST /wali/pendaftaran/:id/usulan-jadwal/terima` | ⏳ |
| BUG-25 | 🟢 | — | Peran akun bisa diganti lewat `PUT /pengelola/akun/:id` | `PUT /pengelola/akun/:id` | ⏳ |
| BUG-26 | 🟢 | — | Cek bentrok jadwal mencocokkan siswa berdasarkan nama, bukan ID | `PUT /pengelola/jadwal` | ⏳ |
| BUG-27 | 🟢 | — | Notifikasi setelah jadwal pasangan diubah menyebut hari yang lama | `PUT /pengelola/jadwal` (ubah pasangan) | ⏳ |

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
- **Status:** ✅ `fd374df`: `@Roles('pengelola')` dipasang di `ConsultationController`.

#### BUG-02 · `PUT /pengelola/tutor/:id` mereset password tutor

- **Lokasi:** `modules/pengelola/pengelola.service.ts:2036` (`updateTutor`).
- **Masalah:** `updateTutor` memanggil `this.credentials.issue(tutor.user)` di akhir, sama seperti `createTutor`. `issue()` membuat password acak baru, menyimpannya, men-set `mustChangePassword = true`, lalu mengirim email kredensial.
- **Reproduksi:** pengelola membuka Data Master → Ubah tutor → Simpan tanpa mengubah apa pun. Tutor tidak lagi bisa masuk dengan password lamanya dan menerima email "akun sudah dibuat".
- **Dampak:** setiap perbaikan data tutor (alamat, mapel, tarif) mengunci tutor dari akunnya.
- **Saran:** hapus pemanggilan `credentials.issue()` dari `updateTutor`. Bila email tutor berubah dan memang perlu kredensial baru, buat aksi terpisah (sudah ada `POST /pengelola/akun/:id/reset-password`). Respons `PUT` tidak perlu `credentialDelivery`.
- **Status:** ✅ `fd374df`. Respons `PUT /pengelola/tutor/:id` tidak lagi membawa `credentialDelivery`.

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
- **Status:** ⏳ sebagian di `fd374df`. Lupa password kini menerbitkan password sementara yang berlaku berdampingan dengan password lama (kolom `temporaryPasswordHash`, kedaluwarsa `PASSWORD_RESET_TTL_MINUTES` = 30 menit, sekali pakai). `skipIf` throttler `auth` kini mencakup `/auth/lupa-password` dan `/publik/konsultasi`. Kontrak FE tetap `204`.
- **Sisa:**
  1. `issueTemporary` langsung men-set `mustChangePassword = true` pada akun. Orang lain yang memicu lupa password tetap bisa memaksa pemilik ke layar Ganti Password saat ia masuk dengan password lamanya, dan flag itu tidak kembali `false` setelah password sementara kedaluwarsa. Saran: set `mustChangePassword = true` hanya saat login berhasil memakai password sementara.
  2. ~~Belum ada batas per akun (mis. 3 permintaan / jam); yang berlaku baru batas per IP.~~ **Ditunda ke pengembangan berikutnya (4 Desember 2026).** Tanpa batas per akun, satu username masih bisa dikirimi banyak email/WhatsApp lupa password (batas per IP 20 request / 15 menit), dan tiap permintaan menimpa password sementara sebelumnya. Dampaknya hanya gangguan dan biaya pengiriman; akun tidak bisa diambil alih karena password sementara selalu dikirim ke kontak pemilik. Untuk skala PINTARA ini dinilai bisa diterima. Bila nanti diperlukan, cara termurah adalah jeda: abaikan permintaan baru selama password sementara sebelumnya masih berlaku dan baru diterbitkan beberapa menit lalu.
- **Yang masih diminta dari BE:** hanya butir 1 (`mustChangePassword`). Saran perbaikan BUG-28 (pindahkan password sementara ke `passwordHash` saat dipakai masuk, dan set `mustChangePassword` di situ) sekaligus menutup butir ini. FE `feature/ganti-password` sudah menyambungkan Ganti Password dan Lupa Password tanpa menunggu butir ini; akibatnya, siapa pun yang meminta lupa password untuk akun orang lain membuat pemiliknya diminta mengganti password di login berikutnya.

#### BUG-12 · Event SSE tidak sampai ke klien saat Redis aktif

- **Lokasi:** `infrastructure/redis/redis.service.ts` (`createSubscriber`), `infrastructure/events/events.service.ts` (`ensureSubscriber`, `emit`).
- **Masalah:** subscriber dibuat dengan `enableOfflineQueue: false`, lalu `subscribe(CHANNEL)` langsung dipanggil sebelum koneksinya `ready`. Perintah itu ditolak dan error-nya ditelan `.catch(() => undefined)`, tetapi `this.subscriber` tetap terisi. Akibatnya `emit()` selalu `PUBLISH` ke Redis tanpa ada yang mendengar, dan event tidak pernah diteruskan ke stream.
- **Bukti (lokal, Redis di `localhost:6379`):** `PUBSUB NUMSUB pintara:events` → `0`. Stream `GET /events` milik `ila` hanya menerima `: connected` dan `: ping`; `PUT /tutor/ketersediaan` (yang memanggil `notifyRole('pengelola', …)`) membuat notifikasi di DB tetapi tidak mengirim `event: notification`.
- **Dampak:** fitur realtime #51 tidak berfungsi sama sekali di setiap lingkungan yang memakai Redis, sementara setiap klien tetap membuka koneksi stream.
- **Saran:** tunggu `subscriber.once('ready')` sebelum `subscribe`, atau izinkan offline queue khusus subscriber. Set `this.subscriber` hanya setelah `subscribe` berhasil, dan jatuh ke `deliver()` lokal bila gagal.
- **Status:** ✅ `fd374df`. `subscribe` dipanggil setelah koneksi `ready`, `this.subscriber` baru diisi setelah berhasil, dan subscriber direset saat koneksi putus (dicoba lagi tiap 30 detik). Event dari `notifyRole` kini membawa `id`. Belum diuji FE di server.
- **Dampak ke FE:** klien SSE sudah tersambung, tetapi notifikasi baru tetap datang lewat polling 30 detik. FE baru memperlambat polling setelah stream terbukti mengantar event, jadi bug ini tidak membuat notifikasi lebih lambat dari sebelumnya; hanya belum realtime.

#### BUG-14 · Sesi les hanya dibuat untuk 8 minggu ke depan

- **Lokasi:** `modules/pengelola/pengelola.service.ts:3182` (`syncLessons`, perulangan `week < 8` di baris 3200). Dipanggil hanya dari `saveSchedule` (baris 835, saat pasangan dibuat) dan `decideChange` (baris 1249, perubahan jadwal "seterusnya").
- **Masalah:** `LessonSession` dibuat sekaligus untuk 8 minggu, lalu tidak ada job yang memperpanjangnya. Satu-satunya cron hanya pengingat (tiap 10 menit) dan tagihan (tanggal 1).
- **Bukti (DB lokal):** sesi terakhir kelima pasangan seed jatuh pada 21–26 Desember 2026; pasangan yang dibuat 3 Desember berhenti di 25 dan 29 Januari 2027. Setelah tanggal itu tidak ada sesi sama sekali.
- **Dampak:** sekitar 2 bulan setelah dipasangkan, jadwal wali dan tutor kosong, presensi tidak bisa diisi, pengingat tidak terkirim, dan tagihan bulan berikutnya dilewati (`tidak_ada_sesi`, atau 409 karena BUG-09). Di data seed ini terjadi mulai akhir Desember.
- **Saran:** tambahkan job harian yang menjaga sesi selalu tersedia minimal 8 minggu ke depan untuk setiap pasangan `aktif`. Job harus melewati tanggal yang dibatalkan (BUG-16) dan sesi "sekali" yang sudah dipindah. Pastikan job berjalan sebelum job tagihan tanggal 1, karena tagihan membaca sesi sebulan penuh.

#### BUG-15 · Upload menerima file HTML/JS dan BE menyajikannya sebagai halaman web

- **Lokasi:** `infrastructure/storage/storage.service.ts:70` (ekstensi diambil dari `file.originalname`), pemeriksaan tipe di baris 44 (`save`) memakai `file.mimetype` kiriman klien, dan `main.ts:25` (`useStaticAssets` untuk `/uploads/`).
- **Masalah:** tipe file hanya dicek dari header `Content-Type` milik bagian multipart, yang ditentukan klien. Nama file asli tetap menentukan ekstensi file yang disimpan, dan Express menyajikan `/uploads/*` berdasarkan ekstensi itu.
- **Bukti (lokal):** login sebagai tutor `dimas.arya` → `POST /tutor/dokumentasi` dengan `file=@uji.html;type=image/png` → `201` dengan `url: /uploads/<uuid>.html` → `GET` url itu dibalas `200 Content-Type: text/html`. CSP `script-src 'self'` memblokir skrip inline, tapi file `.js` yang diunggah dengan cara yang sama dianggap `'self'`. File uji sudah dihapus dari disk dan DB.
- **Dampak:** setiap pengguna yang login bisa menaruh halaman (dan skrip) di domain BE, mis. halaman login palsu di domain resmi. Bila nanti FE dan BE disajikan dari origin yang sama, ini menjadi XSS penuh. Celah yang sama ada di foto profil (`modules/auth/avatar.service.ts:38`) dan bukti pembayaran yang diunggah pengelola, karena semuanya lewat `save`/`saveBuffer`.
- **Masalah terkait:** `submitAttendance` (`modules/tutor/tutor.service.ts:399`) menautkan `attachment.id`/`url` ke presensi tanpa memeriksa `uploadedById`, jadi tutor bisa menautkan file milik pengguna lain.
- **Saran:**
  - Tentukan ekstensi dari tipe yang sudah divalidasi (`mimeExt`), bukan dari nama asli, dan cek isi file (magic bytes, mis. paket `file-type`).
  - Sajikan `/uploads/` dengan `Content-Disposition: attachment` untuk non-gambar dan `Content-Type` dari kolom `File.mimeType`, atau pindahkan ke domain/bucket terpisah.
  - Di `submitAttendance`, hanya terima file dengan `uploadedById = userId`.
- **Catatan:** `/uploads/` tidak memerlukan token, termasuk laporan keuangan hasil `POST /pengelola/laporan-keuangan/unduh` (`generateReport` menyimpan lewat `saveBuffer`). Nama file acak membuatnya sulit ditebak, tapi siapa pun yang memegang tautannya bisa mengunduh laporan. Pertimbangkan endpoint unduh yang memeriksa token untuk laporan dan dokumentasi presensi.

#### BUG-28 · Password sementara dari Lupa Password ditolak di Ganti Password

- **Lokasi:** `modules/auth/auth.service.ts` (`login`: cabang `validTemporary` menghapus `temporaryPasswordHash`; `changePassword`: hanya membandingkan `currentPassword` dengan `passwordHash`), `modules/shared/credentials.service.ts` (`issueTemporary`).
- **Masalah:** password sementara dari Lupa Password disimpan di `temporaryPasswordHash`, bukan `passwordHash` (BUG-04). Saat dipakai masuk, `login` langsung menghapusnya, dan `mustChangePassword` tetap `true`. Di Ganti Password pengguna mengisi password sementara itu sebagai "password saat ini", tetapi `changePassword` hanya mengecek `passwordHash` (password lama yang justru ia lupa), jadi selalu `400 invalid_password`.
- **Reproduksi (BE lokal, 4 Desember):** set `temporaryPasswordHash` akun uji → `POST /auth/login` dengan password sementara (berhasil, `mustChangePassword: true`) → `POST /auth/ganti-password` `{ currentPassword: <password sementara>, newPassword }` → `400 invalid_password`; `temporaryPasswordHash` sudah `null`.
- **Dampak:** alur Lupa Password tidak bisa diselesaikan. Pengguna yang lupa password masuk, lalu terkunci di layar wajib ganti (FE mengalihkan semua layar ke `/ganti-password` selama `mustChangePassword`). Jalan keluarnya hanya mengingat password lama atau meminta pengelola mereset (`issue()` menimpa `passwordHash`, jadi alur itu berfungsi).
- **Saran:** saat `login` berhasil dengan password sementara, pindahkan `temporaryPasswordHash` ke `passwordHash` (password lama baru gugur di titik ini, jadi BUG-04 tetap tertutup), kosongkan kolom sementara, lalu set `mustChangePassword = true`. `issueTemporary` tidak perlu lagi men-set `mustChangePassword`, sehingga sisa BUG-04 butir 1 ikut selesai.
- **Kontrak FE:** tidak berubah.
- **Status:** ⏳. FE `feature/ganti-password` sementara menampilkan petunjuk di kolom "Password saat ini" (mode wajib) saat `invalid_password`: masukkan password lama atau minta Pengelola LBB mereset password.

### 3.2 🟡 Penting

#### BUG-05 · Tagihan siswa dengan lebih dari satu pasangan les tidak lengkap

- **Lokasi:** `modules/shared/billing.service.ts` (`issueFor`, perulangan `for (const pair of pairs)`).
- **Masalah:** penerbitan mengulang per **pasangan** aktif, tapi pemeriksaan idempoten (`bill.findFirst({ studentId, period })`) per **siswa**. Pasangan pertama membuat tagihan berisi sesi pasangan itu saja. Pasangan berikutnya milik siswa yang sama dilewati dengan `reason: "sudah_ada"`.
- **Reproduksi:** siswa dengan dua pasangan aktif (mis. Matematika dengan Kak Budi, IPA dengan Kak Nadia) → `POST /pengelola/tagihan/terbitkan { "month": "2026-12" }` → tagihan hanya memuat satu mapel, dan `skipped` berisi siswa yang sama.
- **Dampak:** wali kurang ditagih; Laporan Keuangan tidak akurat.
- **Saran:** kelompokkan sesi per siswa (semua pasangan aktif) sebelum membuat satu `Bill` dengan beberapa `BillItem`. `skipped` cukup satu entri per siswa.
- **Status:** ✅ `fd374df`.

#### BUG-06 · `credentialDelivery` melaporkan "terkirim" untuk pengiriman simulasi

- **Lokasi:** `modules/shared/credentials.service.ts` (`issue`), `infrastructure/mailer/mailer.service.ts` (`send`: tanpa SMTP → `{ simulated: true, status: 'terkirim' }`), `modules/shared/notifications.service.ts` (`logEvent`: WhatsApp selalu `simulated`).
- **Masalah:** `credentialDelivery` hanya membawa `status`, tanpa `simulated`. Akun tanpa email (kanal WhatsApp) atau server tanpa `SMTP_HOST` tetap menghasilkan `status: "terkirim"`. Di `.env` lokal saat ini `SMTP_HOST` belum diisi.
- **Dampak:** FE menampilkan "Password sementara dikirim ke …" padahal tidak ada pesan yang keluar, dan karena password tidak pernah dikembalikan API, pengguna tidak bisa masuk.
- **Saran:** tambahkan `credentialDelivery.simulated: boolean` (sama seperti `NotificationLog.simulated`), atau laporkan `status: "gagal"` dengan `reason: "Penyedia belum dikonfigurasi"` bila simulasi. FE akan menampilkan toast peringatan bila `simulated` bernilai `true`.
- **Status:** ✅ `fd374df`: `credentialDelivery.simulated: boolean` ditambahkan. FE membacanya sejak `fix/bug-resolve` (tambah tutor, tambah akun, reset password): pengiriman simulasi tampil sebagai peringatan.

#### BUG-07 · Persetujuan berhenti menutup pasangan sebelum tanggal efektif

- **Lokasi:** `modules/pengelola/pengelola.service.ts:1181` (`decideStopRequest`).
- **Masalah:** untuk `type = "berhenti"`, `pair.status` langsung diubah ke `selesai` saat disetujui. Sesi yang hanya dibatalkan adalah yang `start >= effectiveFrom`, tapi seluruh layar dan job memfilter `pair.status = "aktif"`.
- **Reproduksi:** wali mengajukan berhenti efektif 1 Januari; pengelola menyetujui pada 3 Desember → jadwal Desember hilang dari Jadwal wali/tutor, pengingat dan tagihan Desember tidak lagi menghitung pasangan itu.
- **Dampak:** sisa sesi sebelum tanggal berhenti tidak muncul, tidak diingatkan, dan tidak ditagih, padahal masih berjalan.
- **Saran:** simpan `endsAt = effectiveFrom` pada pasangan dan ubah status ke `selesai` lewat job harian saat tanggalnya tiba, atau ubah status langsung hanya bila `effectiveFrom <= hari ini`.
- **Status:** ✅ `fd374df`: kolom `Pair.endsAt`; status langsung `selesai` hanya bila tanggal efektif sudah tiba, selebihnya ditutup job pengingat (tiap 10 menit).

#### BUG-08 · Ringkasan harian pengelola bisa terkirim berkali-kali

- **Lokasi:** `modules/shared/reminders.service.ts:507` (`alreadySentToday`), dipakai `remindOverdueBills`, `remindReadyToFinalize`, dan job ringkasan lain.
- **Masalah:** pemeriksaan "sudah dikirim hari ini" mencocokkan `kind` **dan `title`**, sedangkan `title` memuat angka (mis. "3 tagihan lewat jatuh tempo"). Job berjalan tiap 10 menit, jadi setiap kali jumlahnya berubah notifikasi baru dikirim lagi pada hari yang sama.
- **Dampak:** bertentangan dengan kontrak #53 ("sekali per hari per kelompok"); pengelola menerima notifikasi berulang.
- **Saran:** cocokkan berdasarkan kunci kelompok yang tetap (mis. kolom `digestKey = "tagihan-lewat-tempo"`, atau `to` + `kind`), bukan `title`.
- **Status:** ✅ `fd374df`: kolom `Notification.digestKey`.

#### BUG-09 · `409 already_generated` untuk periode tanpa sesi

- **Lokasi:** `modules/shared/billing.service.ts` (`issueFor`, `if (created === 0)`).
- **Masalah:** `409 already_generated` dilempar setiap kali tidak ada tagihan yang dibuat, termasuk bila semua siswa dilewati karena `tidak_ada_sesi` atau `tarif_belum_diisi`.
- **Dampak:** FE menampilkan "Tagihan periode ini sudah pernah diterbitkan" padahal belum pernah, mis. saat jadwal bulan depan belum dibuat.
- **Saran:** lempar `already_generated` hanya bila semua entri `skipped` beralasan `sudah_ada`. Selain itu kembalikan `200` dengan `created: 0` dan daftar `skipped` agar FE menampilkan alasannya.
- **Status:** ⏳ sebagian di `fd374df`. Periode tanpa sesi atau tanpa tarif kini dibalas `200` dengan `created: 0` dan `skipped`.
- **Sisa:** syarat 409 memakai `skipped.some(reason === 'sudah_ada')`, bukan semua entri. Bila sebagian siswa `sudah_ada` dan sisanya `tidak_ada_sesi`/`tarif_belum_diisi`, BE tetap membalas `409 already_generated` dan alasan siswa lain tidak sampai ke FE. Saran: pakai `every`. Terbukti di BE lokal (4 Desember): setelah tagihan Desember 2026 terbit untuk 6 siswa, satu siswa SMA tanpa tarif ikut tertutup 409 saat diterbitkan ulang.
- **FE `feature/tarif-tagihan`:** 409 ditampilkan sebagai "Tidak ada tagihan baru" dengan saran memeriksa tarif dan jadwal (tautan Atur tarif), bukan klaim semua siswa sudah tertagih. Setelah `every` dipakai, FE otomatis menampilkan alasan dari `skipped` tanpa perubahan.

#### BUG-10 · Tujuan notifikasi honor tidak cocok dengan route FE

- **Lokasi:** `modules/shared/honor.service.ts` (notifikasi pengelola saat tutor melaporkan selisih): `to: /pengelola/honor/:bulan/:tutorId`.
- **Masalah:** route FE untuk Rincian Honor adalah `/pengelola/keuangan/honor/:month/:tutorId`.
- **Dampak:** mengetuk notifikasi membuka halaman tidak ditemukan. Sementara ini FE memasang route pengalih `/pengelola/honor/:month/:tutorId` → `/pengelola/keuangan/honor/:month/:tutorId` (sudah diuji), jadi notifikasi tetap bisa dibuka. Pengalih bisa dihapus setelah BE diperbaiki.
- **Saran:** ubah menjadi `` `/pengelola/keuangan/honor/${monthKey(active)}/${tutorId}` ``. Tujuan notifikasi lain yang perlu diubah ada di `api-docs.md` bagian 3.1 (TL-5 s.d. TL-7).
- **Status:** ✅ `fd374df`. Route pengalih FE sudah dihapus di `fix/bug-resolve`.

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

#### BUG-16 · Sesi yang dibatalkan karena cuti/berhenti tetap tampil dan diingatkan

- **Lokasi:** `modules/pengelola/pengelola.service.ts:1154` (`decideStopRequest`) mengubah sesi menjadi `status: 'dibatalkan'`. Hanya `billing.service.ts` dan satu query pengelola (`pengelola.service.ts:2366`) yang memfilter status itu.
- **Masalah:**
  1. Query sesi wali dan tutor tidak memfilter `status`: `wali.service.ts:68` (`dashboard`), `:653` (`schedule`), `:1035` (`lessonHistory`), `tutor.service.ts:64` (`dashboard`), dan jadwal tutor. Job `remindUpcomingSessions` (`reminders.service.ts:131`) dan `remindMissingAttendance` (`:213`) juga tidak.
  2. Rentang cuti memakai `lte: request.until` (baris 1202), padahal `until` disimpan pukul 00.00. Sesi di hari terakhir cuti tidak ikut dibatalkan.
  3. `syncLessons` (baris 3182) menghapus semua sesi mendatang tanpa presensi, termasuk yang `dibatalkan`, lalu membuatnya ulang sebagai `terjadwal`. Perubahan jadwal "seterusnya" yang disetujui selama cuti menghidupkan lagi sesi yang dibatalkan.
- **Reproduksi:** wali mengajukan cuti 8–15 Desember → pengelola menyetujui → sesi 8–15 Desember tetap tampil di Beranda/Jadwal wali dan tutor; tutor diingatkan sebelum sesi dan mendapat tugas "Isi presensi" setelahnya; sesi 15 Desember tidak dibatalkan.
- **Dampak:** tutor bisa datang ke rumah siswa yang sedang cuti, dan wali melihat jadwal yang sudah dibatalkan.
- **Saran:** tambahkan `status: { not: 'dibatalkan' }` di semua query sesi untuk wali/tutor dan di job pengingat (atau tampilkan dengan label "Dibatalkan" bila memang perlu terlihat). Pakai `lt: addDays(until, 1)` untuk rentang cuti. Di `syncLessons`, hapus dan buat ulang hanya sesi `terjadwal`, dan jangan membuat sesi di tanggal yang sudah dibatalkan.

#### BUG-17 · Perubahan jadwal "sekali" mengabaikan hari tujuan

- **Lokasi:** `modules/pengelola/pengelola.service.ts:1249` (`decideChange`), baris 1320; `modules/wali/wali.service.ts:820` (`effectiveDate`).
- **Masalah:**
  1. Untuk `scope: "sekali"`, sesi baru dihitung dengan `dateAtTime(request.effectiveDate, request.toStartTime)`. `effectiveDate` adalah tanggal sesi **asal**, dan `toWeekday` tidak dipakai, jadi hanya jamnya yang berubah.
  2. Untuk `scope: "seterusnya"` dari wali, `effectiveDate` = sesi asal berikutnya + 7 hari (mulai minggu depan), tetapi `syncLessons` langsung memindahkan semua sesi mendatang, termasuk sesi terdekat.
- **Reproduksi:** wali mengajukan pindah sekali dari Rabu 16.00 ke Kamis 17.00 → pengelola menyetujui → sesi tetap di hari Rabu, pukul 17.00.
- **Dampak:** jadwal yang tampil berbeda dari yang disetujui; tutor dan wali bisa salah hari.
- **Saran:** untuk "sekali", hitung tanggal tujuan dari minggu `effectiveDate` dengan `toWeekday`, lalu pindahkan sesi asal ke tanggal itu. Untuk "seterusnya", buat ulang sesi hanya mulai `effectiveDate`.

#### BUG-18 · Wali tanpa anak terdaftar mendapat 404 di Beranda

- **Lokasi:** `modules/shared/access.service.ts:10` (`waliStudent` tanpa `studentId` → `404 Siswa tidak ditemukan`), dipakai `wali.service.ts` `dashboard`, `schedule`, dan `lessonHistory`.
- **Bukti (lokal):** login `yuni.lestari` (wali tanpa siswa) → `GET /wali/dashboard`, `/wali/jadwal`, dan `/wali/riwayat-les` semuanya `404`. `GET /wali/presensi` dan `/wali/tagihan` `200` dengan daftar kosong.
- **Dampak:** wali baru dari alur konsultasi (#44) langsung melihat layar error di Beranda, bukan ajakan mendaftarkan anak. Setelah BUG-13 diperbaiki, wali yang semua pendaftarannya masih menunggu verifikasi juga akan mengalami ini.
- **Saran:** tanpa `studentId`, kembalikan `200` dengan `students: []`, `activeStudentId: null`, dan data kosong (`nextSession: null`, `weekSchedule: []`, dst.). `404` tetap untuk `studentId` yang dikirim tapi bukan milik wali.
- **FE:** setelah diperbaiki, FE akan menampilkan keadaan kosong "Daftarkan anak" bila `students` kosong. Sementara itu `fix/wali-tanpa-anak` membaca `404` untuk permintaan tanpa `studentId` di Beranda, Jadwal, dan Riwayat les sebagai "Belum ada anak terdaftar" (tombol Daftarkan Anak ke `/wali/pendaftaran`; Beranda tetap menampilkan Pendaftaran berjalan bila ada). Diuji dengan `yuni.lestari` di BE lokal (4 Desember). Setelah BE membalas `200` dengan `students: []`, penanganan ini tidak terpakai lagi dan bisa dihapus bersama keadaan kosong versi `200`.

#### BUG-19 · Anak yang sudah berhenti les tidak bisa didaftarkan ulang

- **Lokasi:** `modules/wali/wali.service.ts:448` (`submitRegistration`, cek `status: { not: 'ditolak' }` di baris 452); `modules/pengelola/pengelola.service.ts:1154` (`decideStopRequest`).
- **Masalah:** persetujuan berhenti mengubah `Pair.status` menjadi `selesai`, tetapi `Registration.status` tetap `terverifikasi`. `submitRegistration` menganggap pendaftaran itu masih aktif.
- **Reproduksi:** wali berhenti les untuk anak A → disetujui → beberapa bulan kemudian Daftarkan anak dengan nama A → `409 already_registered`.
- **Dampak:** wali harus menghubungi admin, atau mengetik nama anak sedikit berbeda sehingga terbentuk `Student` ganda.
- **Saran:** pendaftaran dianggap aktif hanya bila `menunggu_verifikasi`, atau `terverifikasi` yang belum punya pasangan atau pasangannya masih `aktif`.

#### BUG-22 · Hitung ulang honor menghapus konfirmasi tutor

- **Lokasi:** `modules/pengelola/pengelola.service.ts:1715` (`calculateHonor`); `prisma/schema.prisma` (`HonorConfirmation` dan `HonorPayment` → `HonorLine` dengan `onDelete: Cascade`).
- **Masalah:** setiap hitung ulang menghapus semua `HonorLine` periode itu (`deleteMany`) lalu membuatnya lagi. Karena relasinya cascade:
  1. `HonorConfirmation` ikut terhapus dan tidak disalin, jadi konfirmasi "sudah diterima" atau laporan selisih dari tutor hilang.
  2. Pembayaran hanya disalin untuk tutor yang masih masuk rekap baru. Bila tutor itu kini tidak masuk (mis. `ratePerSession` dikosongkan sehingga masuk `skipped`, atau presensinya batal difinalkan), riwayat pembayarannya terhapus permanen.
  3. Semua tutor menerima notifikasi "Rekap honor siap" lagi setiap kali dihitung ulang.
- **Reproduksi:** tutor mengonfirmasi honor November → pengelola menekan Hitung ulang November → `GET /tutor/honor/2026-11` menampilkan `confirmation: null` dan tombol konfirmasi muncul lagi.
- **Dampak:** jejak konfirmasi dan pembayaran honor tidak bisa dipercaya untuk audit keuangan.
- **Saran:** perbarui baris yang ada (`upsert` per `recapId + tutorId`) alih-alih menghapus dan membuat ulang. Tolak hitung ulang (`409`) bila ada tutor yang sudah dibayar tetapi tidak masuk rekap baru. Kirim notifikasi hanya bila total tutor itu berubah. Bila total berubah setelah tutor mengonfirmasi, kosongkan konfirmasinya secara sengaja dan beri tahu tutor.

#### BUG-23 · Perbaikan data pendaftaran tidak sampai ke data siswa

- **Lokasi:** `modules/pengelola/pengelola.service.ts:371` (`editRegistration`) dan `:310` (`verifyRegistration`); `modules/wali/wali.service.ts:448` (`submitRegistration` membuat `Student` saat dikirim).
- **Masalah:** `Student` sudah dibuat (dan `studentId` terisi) sejak wali mengirim pendaftaran. `editRegistration` hanya mengubah `Registration`, dan `verifyRegistration` hanya membuat `Student` bila `studentId` kosong, yang kini tidak pernah terjadi. Nama, kelas, jenjang, sekolah, dan alamat yang dikoreksi pengelola tidak pernah masuk ke `Student`.
- **Reproduksi:** wali mendaftar dengan kelas "6 SD" → pengelola mengubahnya menjadi "7 SMP" di Ubah Pendaftaran → verifikasi → Data Siswa, jadwal, dan tagihan tetap "Kelas 6 SD".
- **Dampak:** selain tampilan yang salah, tagihan memakai `student.level` untuk memilih tarif (`billing.service.ts`, `levelOf`), jadi siswa ditagih dengan tarif jenjang yang salah. Alamat lama juga terpakai di penawaran dan pengingat tutor.
- **Saran:** di `editRegistration`, perbarui juga `Student` yang tertaut (nama, kelas, jenjang, sekolah, alamat), atau salin data pendaftaran ke `Student` saat `verifyRegistration`.

#### BUG-29 · Aplikasi tidak memuat `.env`

- **Lokasi:** `src/main.ts`, `src/config/env.ts` (membaca `process.env` saja); `prisma.config.ts` (satu-satunya yang memuat `.env`).
- **Masalah:** README meminta menyalin `.env.example` ke `.env` lalu mengisi `JWT_SECRET`, `REDIS_URL`, dan lainnya, tetapi tidak ada `dotenv`/`process.loadEnvFile()` di aplikasi. `DATABASE_URL` tetap jalan karena Prisma membaca `.env` sendiri; variabel lain diam-diam memakai default di `env.ts`.
- **Reproduksi (lokal, 4 Desember):** isi `SMTP_HOST=localhost`, `SMTP_PORT=1025` di `.env` lalu `npm run start:dev` → reset password akun → `credentialDelivery.simulated: true`, email tidak terkirim. Dijalankan dengan `node --env-file=.env …` → `simulated: false` dan email masuk ke Mailpit.
- **Dampak:** `JWT_SECRET` di `.env` diabaikan sehingga token ditandatangani dengan secret bawaan pengembangan; `CORS_ORIGIN`, `SMTP_*`, `AUTH_THROTTLE_LIMIT`, `DEFAULT_PRICE_PER_SESSION`, `BILLING_DUE_DAY` di `.env` tidak berpengaruh. Di server yang mengandalkan file `.env` (bukan variabel lingkungan dari platform), konfigurasi produksi tidak terpakai.
- **Saran:** panggil `process.loadEnvFile()` (Node ≥ 20.12) atau `import 'dotenv/config'` di baris pertama `src/main.ts`, sebelum `env.ts` dibaca. Variabel lingkungan yang sudah ada tetap didahulukan.
- **Kontrak FE:** tidak berubah. Setup lokal FE sementara menjalankan BE dengan `node --env-file=.env` (konfigurasi preview `backend` di `.claude/launch.json` folder induk).
- **Status:** ⏳.

### 3.3 🟢 Kecil

#### BUG-11 · Teks email lupa password salah konteks

- **Lokasi:** `modules/shared/credentials.service.ts` (`message`).
- **Masalah:** pesan yang sama dipakai untuk akun baru, reset oleh pengelola, dan lupa password: "Halo …, akun PINTARA Anda sudah dibuat."
- **Saran:** terima parameter konteks (`dibuat` / `direset` / `lupa-password`) dan sesuaikan kalimat pembuka.
- **Status:** ✅ `fd374df`: konteks `dibuat` / `direset` / `lupa-password`, subjek email lupa password "Setel ulang password PINTARA".

#### BUG-03 · Password sementara tersimpan plaintext di Riwayat Notifikasi

- **Lokasi:** `modules/shared/credentials.service.ts` (`issue`, `message`), `modules/shared/notifications.service.ts` (`logEvent`), `modules/pengelola/pengelola.service.ts:3656` (`serializeNotificationLog`).
- **Masalah:** isi pesan kredensial (`Password sementara: <password>`) disimpan apa adanya di kolom `NotificationLog.message`, lalu dikirim di `GET /pengelola/riwayat-notifikasi` dan `GET /pengelola/riwayat-notifikasi/:id` (field `message`).
- **Dampak:**
  - Siapa pun yang membuka Riwayat Notifikasi, atau punya akses baca DB/backup, bisa melihat password sementara semua akun yang belum menggantinya. Ini bertentangan dengan kontrak #36 ("Password sementara tidak pernah dikembalikan API").
  - Kirim ulang log `kredensial-akun` mengirim password lama yang mungkin sudah diganti atau di-reset lagi.
- **Saran:**
  - Simpan `message` yang sudah disamarkan (mis. `Password sementara: ••••••••`) dan kirim isi asli hanya ke penyedia.
  - Untuk kirim ulang jenis `kredensial-akun`, terbitkan password sementara baru lewat `credentials.issue()`, jangan memutar ulang pesan lama.
- **Status:** ⏳ sebagian di `fd374df`. Pesan baru disimpan tersamarkan (`Password sementara: ••••••••`) dan isi asli hanya dikirim ke penyedia; kirim ulang `kredensial-akun` menerbitkan password baru dan memperbarui baris log yang sama. FE `fix/bug-resolve` menampilkan isi pesan yang sudah tersamarkan; log lama tetap disembunyikan.
- **Sisa (ditunda):** baris `NotificationLog` yang dibuat sebelum perbaikan masih berisi password plaintext. Di FE isinya tetap disembunyikan, jadi tidak tampil di Riwayat Notifikasi, tetapi masih ada di DB/backup. Migrasi/skrip yang menyamarkan `message` lama berjenis `kredensial-akun` menjadi masukan pengembangan berikutnya.
- **Prioritas diturunkan 🔴 → 🟢 (4 Desember 2026):** skala pemakaian PINTARA kecil, pesan baru sudah tersamarkan, dan log lama tidak tampil di FE, sehingga sisa ini dinilai minor. Tidak menghalangi FE.

#### BUG-20 · Pembayaran bersamaan saling menimpa `bill.paid`

- **Lokasi:** `modules/wali/wali.service.ts:1112` (`createPayment`), baris 1154.
- **Masalah:** sisa tagihan dicek dari `bill` yang dibaca di awal, lalu ditulis `paid: bill.paid + nominal`. Dua permintaan bersamaan (mis. tombol Bayar ditekan dua kali) sama-sama lolos cek sisa, dan salah satu tambahan hilang, sementara kedua `PaymentTransaction` tercatat `berhasil`.
- **Saran:** jalankan dalam `$transaction` dengan update bersyarat (`updateMany({ where: { id, paid: bill.paid } })` atau `paid: { increment }` + cek `paid <= total`), dan tolak bila tidak ada baris yang berubah.

#### BUG-21 · Pengajuan perubahan jadwal wali bisa ganda

- **Lokasi:** `modules/wali/wali.service.ts:787` (`submitChange`).
- **Masalah:** berbeda dengan `submitChange` tutor, versi wali tidak memeriksa pengajuan terbuka untuk sesi yang sama, dan tidak memeriksa `pair.status = 'aktif'`.
- **Saran:** samakan dengan tutor: `409 already_processed` + `details.requestId` bila sudah ada pengajuan `ditinjau_pengelola`/`konfirmasi_tutor` untuk `routineId` itu, dan `409` bila pasangan tidak aktif. FE sudah menangani `already_processed` sebagai toast.

#### BUG-24 · Usulan jadwal saat penawaran tutor masih berjalan

- **Lokasi:** `modules/pengelola/pengelola.service.ts:1081` (`proposeSchedule`), `modules/wali/wali.service.ts` (`acceptProposal`).
- **Masalah:** `proposeSchedule` hanya menolak bila sudah ada pasangan atau usulan lain yang menunggu, dan tidak memeriksa status pendaftaran maupun penawaran aktif. Saat wali menerima usulan, `matchedTutorId` dikosongkan tetapi `TutorOffer` yang `menunggu_konfirmasi` atau `diterima` dibiarkan. Tutor masih bisa menerima penawaran dengan jadwal lama, dan penawaran itu muncul di "Siap dijadwalkan".
- **Saran:** tolak usulan (`409 already_sent` + `offerId`) bila ada penawaran yang belum `ditolak`, dan bila pendaftaran tidak `terverifikasi`.

#### BUG-25 · Peran akun bisa diganti lewat ubah akun

- **Lokasi:** `modules/pengelola/pengelola.service.ts:2249` (`updateAccount`), `AccountInputDto.role`.
- **Masalah:** `role` ikut disimpan saat ubah. Mengubah wali → tutor tidak membuat `TutorProfile`, sehingga semua endpoint tutor membalas `403 Profil tutor tidak ditemukan`. Mengubah tutor → wali membiarkan profil dan pasangan les aktifnya. FE sudah mengunci pilihan ini ("Peran tidak bisa diganti"), tapi BE tetap menerimanya.
- **Saran:** abaikan `role` pada `PUT`, atau balas `422` (`field: "role"`) bila berbeda dari peran sekarang.

#### BUG-26 · Cek bentrok jadwal mencocokkan siswa berdasarkan nama

- **Lokasi:** `modules/pengelola/pengelola.service.ts:3067` (`findScheduleConflict`): `pair.student.name === draft.student?.name`.
- **Masalah:** dua siswa berbeda dengan nama sama dianggap bentrok, sementara siswa yang namanya baru dikoreksi (BUG-23) lolos dari cek bentrok dengan jadwalnya sendiri.
- **Saran:** bandingkan `pair.studentId` dengan ID siswa dari draf (pendaftaran atau penawaran).

#### BUG-27 · Notifikasi ubah jadwal pasangan menyebut hari lama

- **Lokasi:** `modules/pengelola/pengelola.service.ts:835` (`saveSchedule`, cabang `draft.pairId`).
- **Masalah:** `pair` diambil dari `pair.update` sebelum `pairSession` dihapus dan dibuat ulang, jadi isi notifikasi ke wali dan tutor memakai hari lama. Judulnya juga tetap "Jadwal les ditetapkan"/"Jadwal les baru", bukan "diubah".
- **Saran:** muat ulang pasangan setelah `createMany` sebelum membuat notifikasi, dan gunakan judul "Jadwal les diubah" untuk cabang ubah.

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
| `POST /pengelola/konsultasi/:id/akun` | – | `422` (`field: "email"`) bila email kosong; `409 duplicate_field`; `409 already_processed` (`details.accountId`) | ditangani sebagai toast; email tidak bisa dilengkapi lewat PATCH, jadi FE mengarahkan ke Tambah Akun (lihat `api-docs.md` TL-12) |
| `GET /events` | event `notification` dengan `id` | event dari `notifyRole` (semua notifikasi pengelola) **tanpa `id`** | ✅ `id` ditambahkan di `fd374df`; FE bisa memakai `id` dari event |
| Notifikasi pengelola | jenis baru `tagihan`, `presensi`, `ulasan` | ditambah `konsultasi` (tidak dipakai; konsultasi memakai `pendaftaran`) dan `akun` (ketersediaan tutor berubah) | tambah ikon `akun` |

## 5. Lingkungan lokal

Langkah setelah `git pull` BE agar server bisa dijalankan:

1. `npm install` (dependensi baru `nodemailer` belum terpasang; `tsc` gagal di `infrastructure/mailer/mailer.service.ts`).
2. `npx prisma migrate deploy` (4 migrasi belum diterapkan: `20261203090000_phase3_features`, `…091000_phase3_notification_simulated`, `…092000_phase3_payment_source`, `…093000_phase3_stop_tutor_relation`).
3. `npx prisma generate` (sudah dijalankan saat pemeriksaan ini).
4. Setelah pull `fd374df`: `npx prisma migrate deploy` (migrasi `20261204090000_phase6_bugfixes`) lalu `npx prisma generate`; tanpa `generate`, `tsc` gagal karena kolom `temporaryPasswordHash`, `endsAt`, dan `digestKey` belum dikenal.
5. Opsional: isi `SMTP_*` di `.env` (lihat `.env.example`) untuk menguji email sungguhan; tanpa itu semua email ditandai `simulated`.

Mohon tambahkan langkah 1, 2, dan 4 ke README BE bagian "Setelah pull" (per `fd374df` belum ada).
