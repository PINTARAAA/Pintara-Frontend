# Tindak Lanjut API untuk Backend · PINTARA

Untuk: tim Backend (`Pintara-Backend`) · Dari: tim Frontend (`pintara-frontend`) · Diperbarui 7 Desember 2026

## 1. Ringkasan

- **Kondisi integrasi:** semua endpoint BE yang dibutuhkan layar sudah disambungkan ke FE tanpa data mock (dasar: `Pintara-Backend` @ `605ba9b`, cabang `fix/bug-reports-p7`).
- **Yang tersisa untuk BE:** 16 tindak lanjut (TL-10 s.d. TL-20, TL-23, TL-25 s.d. TL-28) di dokumen ini, dan 9 bug + 1 sisa perbaikan di `bug-reports.md`. Urutan pengerjaan gabungan keduanya ada di `bug-reports.md` bagian 2.
- **Yang sudah selesai** (pekerjaan #36–#54, TL-1 s.d. TL-9) dihapus dari dokumen ini supaya tidak membingungkan; riwayatnya ada di git dokumen ini. Nomor TL dan nomor temuan (`#N`) tidak diubah karena dipakai di kode dan commit FE.
- **Lokasi kode** relatif terhadap `Pintara-Backend/src/`.

## 2. Mohon segera: TL-10 s.d. TL-16

Ketujuh tindak lanjut ini dicatat sejak FE menyambungkan fase 6 (3 Desember) dan **belum dikerjakan di `fd374df` maupun `605ba9b`**. FE sudah memasang jalan pintas sementara untuk semuanya, tetapi jalan pintas itu tidak bisa menggantikan perbaikan BE:

- **TL-15, TL-13, dan TL-10 menyangkut uang.** Wali yang dinonaktifkan tetap ditagih tanpa bisa membayar, tarif yang salah tidak bisa dihapus sehingga tagihan berikutnya ikut salah, dan rekap honor tutor tidak cocok dengan daftar sesinya. Mohon dikerjakan di putaran perbaikan berikutnya, bersama BUG-23 dan BUG-22.
- **TL-16 dan TL-12 menyangkut data akun.** Siswa bisa berpindah wali tanpa peringatan, dan akun yang dibuat dari konsultasi tidak tertaut ke konsultasinya.
- **TL-11 dan TL-14 kecil**, tetapi masing-masing mempermudah layar Detail Konsultasi dan pengujian lokal.

Kolom **Status** mohon diisi tim BE (`✅ selesai di <commit>`, `⏳ dikerjakan`, `💬 perlu diskusi`, `❌ tidak dikerjakan + alasan`). Bila bentuk respons atau kode error berbeda dari usulan, mohon kabari tim FE.

| Urutan | ID | Prioritas | # | Jenis | Ringkasan | Status |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | TL-15 | 🔴 | – | perilaku | Wali bisa dinonaktifkan walau anaknya masih punya les aktif atau tagihan belum lunas | ⏳ |
| 2 | TL-13 | 🔴 | 42 | endpoint baru | Tarif tidak bisa dihapus atau dikosongkan | ⏳ |
| 3 | TL-10 | 🟡 | 50 | data | Jumlah sesi di rekap honor berbeda dengan `sessionList` | 💬 |
| 4 | TL-16 | 🟡 | – | field | Siswa yang sudah punya wali bisa dipindah tanpa info wali lamanya | ⏳ |
| 5 | TL-12 | 🟡 | 44 | field | Email konsultasi tidak bisa dilengkapi, padahal wajib untuk membuat akun | ⏳ |
| 6 | TL-11 | 🟢 | 44 | endpoint baru | Belum ada `GET /pengelola/konsultasi/:id` | ⏳ |
| 7 | TL-14 | 🟢 | 36, 39 | perilaku | Password sementara dari pengiriman simulasi tidak bisa diketahui saat pengujian lokal | ⏳ |
| 8 | TL-17 | 🟢 | – | field | Respons tagihan wali belum membawa `studentId` | ⏳ |
| 9 | TL-18 | 🟢 | – | repo | Nama folder koleksi Bruno memakai `>` sehingga cabang tidak bisa di-checkout di Windows | ⏳ |
| 10 | TL-19 | 🟡 | – | perilaku | Status transaksi Midtrans `menunggu` baru berubah lewat webhook atau rekonsiliasi 5 menit | ⏳ |
| 11 | TL-20 | 🟡 | – | konfigurasi | `MIDTRANS_SNAP_BASE_URL=`/`MIDTRANS_API_BASE_URL=` kosong (bawaan `.env.example`) membuat semua charge gagal | ⏳ |
| 13 | TL-23 | 🔴 | – | perilaku | Pembayaran manual tidak membatalkan transaksi Midtrans yang masih menunggu, sehingga dana wali bisa tertarik dua kali | ⏳ |
| 14 | TL-24 | 🟡 | 27 | field | Detail sesi wali hanya mengirim nama dokumentasi tanpa `url`, sehingga wali tidak bisa melihat dokumentasi tutor | ✅ selesai di `a930059` (`feat/presensi-attachment-url`) |
| 17 | TL-25 | 🟡 | – | endpoint baru | Pengelola memverifikasi final presensi tanpa bisa melihat data dan dokumentasi sesi yang siap diverifikasi | ⏳ |
| 15 | TL-26 | 🟡 | – | endpoint baru | Tutor tidak bisa menemukan pengajuan perubahan jadwal yang perlu ia konfirmasi (tidak ada daftar, notifikasi tanpa id) | ⏳ |
| 16 | TL-27 | 🟡 | – | field | Pengelola tidak bisa menulis alasan saat menolak pengajuan perubahan jadwal | ⏳ |
| 18 | TL-28 | 🟢 | – | parameter | `GET /wali/jadwal` hanya mengirim 7 hari dari hari ini, wali tidak bisa melihat minggu lain | ⏳ |
| 12 | TL-22 | 🟢 | – | field | Transaksi Snap belum mengirim `callbacks.finish`, jadi halaman Snap hosted tidak kembali ke PINTARA | ✅ selesai di `b89fd7d` (`PAYMENT_FINISH_URL`) |

TL-17 s.d. TL-20, TL-22, dan TL-23 ditambahkan 6 Desember 2026 saat FE menyambungkan payment gateway (`feat/payment-gateway-midtrans`) dan konfirmasi jadwal (`feat/schedule-confirmation-bruno`). TL-17 dan TL-18 tidak mendesak; TL-19 menentukan seberapa cepat wali melihat pembayarannya berhasil.

## 3. Detail tindak lanjut

### TL-15 · Menonaktifkan wali yang masih punya les aktif atau tagihan

- **Endpoint:** `PATCH /pengelola/akun/:id/status` dengan `{ "status": "nonaktif" }` untuk akun **wali**.
- **Masalah:** untuk tutor sudah ada pengecekan `409 active_schedule`, tetapi untuk wali belum. Wali yang anaknya masih punya pasangan les aktif atau tagihan belum lunas tetap bisa dinonaktifkan.
- **Dampak:** wali itu tetap ditagih tiap bulan (job tagihan tanggal 1 membaca pasangan aktif), tetapi tidak bisa masuk untuk melihat atau membayar tagihan.
- **Usulan:** tolak dengan `409 active_students` dan `details: { students: [{ id, name }], unpaidBills: number }`. Bila BE memilih tetap mengizinkan, minimal kembalikan data yang sama di respons sukses agar FE bisa memperingatkan.
- **FE setelah perbaikan:** menampilkan dialog peringatan berisi nama anak dan jumlah tagihan belum lunas, sama seperti `active_schedule` untuk tutor.

### TL-13 · Menghapus tarif

- **Endpoint:** baru `DELETE /pengelola/tarif` (mis. body `{ level, subject }`), atau ubah `PUT /pengelola/tarif` agar mengganti seluruh daftar.
- **Masalah:** `PUT /pengelola/tarif` saat ini hanya menambah atau memperbarui baris. Tarif yang keliru (mis. tarif khusus mapel) tidak bisa dihapus, dan tarif jenjang tidak bisa dikosongkan.
- **Dampak:** tarif yang salah terus dipakai penerbitan tagihan bulan berikutnya.
- **FE sementara:** layar Tarif per Sesi menulis "belum bisa dihapus". Setelah endpoint ada, FE menambah aksi Hapus pada tarif khusus mapel dan Kosongkan pada tarif jenjang.

### TL-10 · Jumlah sesi di rekap honor tidak cocok dengan daftar sesi

- **Endpoint:** `GET /pengelola/honor/:bulan/:tutorId`.
- **Bukti (DB lokal, dicek ulang di `605ba9b`):** rekap Oktober 2026 untuk `tt-budi` masih menulis 13 sesi, sedangkan `sessionList` berisi 15 sesi final.
- **Pertanyaan:** apakah rekap perlu dihitung ulang setelah presensi difinalkan? Bila ya, mohon jelaskan pemicunya (otomatis saat finalisasi, atau pengelola menekan Hitung ulang). Perhatikan BUG-22: hitung ulang saat ini menghapus konfirmasi dan bisa menghapus pembayaran honor, jadi keduanya sebaiknya diselesaikan bersamaan.
- **FE:** menampilkan angka apa adanya dari BE; tidak ada perubahan FE yang dibutuhkan.

### TL-16 · Info wali pada daftar siswa untuk ditautkan

- **Endpoint:** `GET /pengelola/akun/siswa`, `PUT /pengelola/akun/:id/siswa`.
- **Masalah:** daftar siswa memuat siswa yang sudah punya wali tanpa info walinya, dan `PUT` langsung memindahkan siswa itu dari wali lamanya.
- **Dampak:** pengelola bisa memindahkan anak ke wali lain tanpa sadar; tagihan dan jadwal anak ikut pindah.
- **Usulan:** tambahkan `parent: { id, name } | null` di tiap item `GET /pengelola/akun/siswa`.
- **FE setelah perbaikan:** menandai siswa "Tertaut ke <nama wali>" dan meminta konfirmasi sebelum memindahkan.
- **Catatan:** skema mewajibkan `Student.parentId`, jadi "lepas tautan" tanpa wali baru memang tidak tersedia; salah tautkan diperbaiki dengan menautkan ke wali yang benar.

### TL-12 · Melengkapi email konsultasi

- **Endpoint:** `PATCH /pengelola/konsultasi/:id`.
- **Masalah:** `POST /pengelola/konsultasi/:id/akun` menolak konsultasi tanpa email (`422`, pesannya meminta melengkapi email lewat PATCH), tetapi `UpdateConsultationDto` hanya menerima `status` dan `note`.
- **Dampak:** konsultasi tanpa email tidak pernah bisa dijadikan akun dari layar konsultasi.
- **Usulan:** `PATCH` menerima `email` opsional: `422` (`field: "email"`) bila tidak valid, `409 duplicate_field` bila dipakai akun lain.
- **FE sementara:** mengarahkan ke Tambah Akun dengan nama dan WhatsApp terisi, sehingga akun tidak tertaut ke konsultasinya. Setelah perbaikan, FE menambah kolom email di Detail Konsultasi.

### TL-11 · Detail satu konsultasi

- **Endpoint:** baru `GET /pengelola/konsultasi/:id`: bentuk sama dengan item `GET /pengelola/konsultasi`, `404` bila tidak ada.
- **Alasan:** tujuan notifikasi "Konsultasi baru" sudah `/pengelola/konsultasi/:id`, tetapi belum ada endpoint detailnya.
- **FE sementara:** layar Detail Konsultasi mengambil seluruh daftar lalu memilih satu item.

### TL-14 · Log password sementara di mode pengembangan

- **Perilaku:** bila pengiriman kredensial disimulasikan (kanal WhatsApp, atau SMTP kosong) dan `NODE_ENV` bukan `production`, cetak isi pesan termasuk password sementara ke log server.
- **Alasan:** pesan di Riwayat Notifikasi disamarkan sejak BUG-03, jadi password akun tanpa email tidak bisa diketahui siapa pun saat pengujian lokal. Email sudah bisa dibaca lewat Mailpit.
- **FE:** tidak ada perubahan.

### TL-17 · `studentId` pada respons tagihan wali

- **Endpoint:** `GET /wali/tagihan`, `GET /wali/tagihan/:id` (`serializeBill`, `modules/shared/serializers.ts:418`).
- **Masalah:** tagihan hanya membawa `studentName`, padahal endpoint wali lain (mis. `GET /wali/riwayat-les?siswa=<id>`) memakai id siswa.
- **Kebutuhan FE:** kartu "Segera dibayar" kini menampilkan "Sesi sudah berjalan · X dari Y sesi" yang menautkan ke Riwayat Les anak dan bulan tagihan.
- **Usulan:** tambahkan `studentId` di `serializeBill`.
- **FE sementara:** mencocokkan nama siswa dengan daftar `students` dari `GET /wali/riwayat-les` (`features/tagihan/components/bill-sessions.tsx`). Keliru bila dua anak satu wali bernama sama.

### TL-18 · Nama folder koleksi Bruno tidak valid di Windows

- **Lokasi:** `bruno/pintara-api/50 Alur End-to-End/B. Tutor ajukan -> Wali konfirmasi/` (10 file di `feat/payment-gateway-midtrans`, 37 path di `feat/schedule-confirmation-bruno`).
- **Masalah:** karakter `>` tidak diizinkan di nama file Windows. Git for Windows menolak `checkout`/`merge` cabang tersebut (`error: invalid path`), dan sparse-checkout tidak menolong karena penolakan terjadi di index.
- **Dampak:** anggota tim di Windows tidak bisa memakai cabang itu, dan `main` juga tidak akan bisa di-pull setelah cabang di-merge.
- **Usulan:** ganti `->` dengan karakter aman (mis. `B. Tutor ajukan - Wali konfirmasi`) sebelum cabang di-merge, termasuk rujukannya di `docs/BRUNO.md` bila ada.
- **FE sementara:** cabang uji lokal dibuat dengan menggabungkan kedua cabang tanpa folder `bruno/`.

### TL-19 · Cek status Midtrans saat transaksi `menunggu` dibaca

- **Endpoint:** `GET /wali/pembayaran/:trxId` (`modules/wali/wali.service.ts:1285`, `paymentResult`).
- **Masalah:** endpoint hanya membaca DB. Status transaksi `menunggu` baru berubah lewat webhook Midtrans atau `reconcilePending` di job tiap 5 menit (`modules/payments/payments.scheduler.ts:21`).
- **Dampak:** di lokal/staging tanpa URL webhook publik, wali yang sudah membayar di popup Snap melihat "Menunggu pembayaran" hingga 5 menit. Di produksi, keterlambatan atau kegagalan webhook menimbulkan hal yang sama.
- **Usulan:** bila transaksi yang dibaca berstatus `menunggu` dan `provider = "midtrans"`, panggil `gateway.getStatus(externalId)` lalu `settle` (sama seperti `reconcilePending`) sebelum membalas, dengan batas frekuensi (mis. paling sering sekali per 5 detik per transaksi).
- **FE:** sudah mem-poll endpoint ini tiap 5 detik selama status `menunggu` dan membuka ulang Snap lewat "Lanjutkan Pembayaran"; tidak perlu perubahan FE setelah perbaikan.

### TL-20 · Base URL Midtrans kosong tidak memakai nilai bawaan

- **Lokasi:** `config/env.ts` (`snapBaseUrl`, `apiBaseUrl`), dipakai `modules/payments/midtrans.gateway.ts:82` dan `:128`.
- **Masalah:** nilai bawaan dipilih dengan `process.env.MIDTRANS_SNAP_BASE_URL ?? …`. `.env.example` menulis `MIDTRANS_SNAP_BASE_URL=` dan `MIDTRANS_API_BASE_URL=` (kosong, dengan komentar "Opsional"), sehingga nilainya string kosong, bukan `undefined`, dan `??` tidak memakai URL bawaan.
- **Bukti (lokal, 6 Desember 2026):** `POST /wali/tagihan/:id/bayar` gagal dengan log `Gagal membuat charge TRX-20261206-0001: Failed to parse URL from /snap/v1/transactions`; transaksi tercatat `gagal` ("Gagal membuat transaksi pembayaran"). Rekonsiliasi status (`/v2/:orderId/status`) akan gagal dengan cara yang sama.
- **Usulan:** pakai `||` (atau `?.trim() ||`) untuk kedua base URL, atau hapus kedua baris kosong itu dari `.env.example`.
- **Jalan pintas sementara:** hapus atau jadikan komentar baris `MIDTRANS_SNAP_BASE_URL=` dan `MIDTRANS_API_BASE_URL=` di `.env` BE.
- **FE:** tidak ada perubahan.

### TL-22 · Finish redirect Snap kembali ke layar status PINTARA

- **Lokasi:** `modules/payments/midtrans.gateway.ts` (`createCharge`, payload `POST /snap/v1/transactions`).
- **Masalah:** payload hanya berisi `transaction_details`, `customer_details`, dan `expiry`; tidak ada `callbacks.finish`. Finish Redirect URL di dashboard Midtrans juga belum diisi.
- **Dampak:** FE memakai popup Snap (tanpa redirect), tetapi bila popup gagal dimuat FE membuka `paymentUrl` (halaman Snap hosted) di tab baru. Setelah membayar di sana, wali diarahkan ke halaman bawaan Midtrans, bukan kembali ke PINTARA.
- **Usulan (disepakati tim FE):** kirim per transaksi
  ```json
  { "callbacks": { "finish": "<FRONTEND_URL>/wali/tagihan/<billId>/bayar?trx=<orderId>" } }
  ```
  dengan `FRONTEND_URL` dari variabel lingkungan baru (mis. `http://localhost:5173` di lokal). Midtrans menambahkan `order_id`, `status_code`, dan `transaction_status` ke URL; FE mengabaikannya dan membaca status dari BE.
- **FE:** tidak perlu perubahan. Rute `/wali/tagihan/:billId/bayar?trx=…` sudah menampilkan layar Menunggu pembayaran / Pembayaran sedang dikonfirmasi / Berhasil / Gagal sesuai status transaksi.
- **Penyelesaian BE (`b89fd7d`):** BE memilih satu URL tetap dari `PAYMENT_FINISH_URL` untuk `callbacks.finish`/`unfinish`/`error` (bukan URL per transaksi). FE menambah rute penerima `/wali/pembayaran/selesai` yang membaca `order_id`, memanggil `GET /wali/pembayaran/:order_id`, lalu meneruskan ke `/wali/tagihan/:billId/bayar?trx=…`. Nilai lokal: `PAYMENT_FINISH_URL=http://localhost:5173/wali/pembayaran/selesai`.

### TL-23 · Pembayaran manual saat transaksi Midtrans masih menunggu

- **Endpoint:** `POST /pengelola/tagihan/:id/pembayaran` (`modules/pengelola/pengelola.service.ts`, `recordManualPayment`) dan penyelesaian webhook (`modules/payments/payments.service.ts`, `settle`).
- **Masalah:** `recordManualPayment` tidak memeriksa maupun membatalkan transaksi gateway `menunggu` milik tagihan yang sama. Bila wali tetap menyelesaikan transaksi itu, `settle` menandainya `gagal` ("Nominal melebihi sisa tagihan") padahal dana sudah diterima Midtrans; tidak ada alur pengembalian dana.
- **Bukti (lokal, 6 Desember 2026):** `TRX-20261206-0007` (Midtrans, dibuat 14.58) masih menunggu saat pengelola mencatat tunai `TRX-20261206-0008` (15.03, tagihan lunas). Wali membayar VA BCA pukul 15.04.19 → Midtrans `settlement`, BE `gagal`. Dana tertarik dua kali.
- **Bukti kedua (race):** pengelola membuka Catat Pembayaran sebelum wali memulai `TRX-20261206-0010` (15.13.14), lalu menyimpan tunai `TRX-20261206-0011` pukul 15.13.31. Pemeriksaan di FE memakai data yang sudah usang, jadi hanya BE yang bisa menjamin satu pembayaran berlangsung pada satu waktu.
- **Usulan:** pilih salah satu, atau keduanya:
  1. `recordManualPayment` menolak dengan `409 payment_pending` (`details.payment`) selama ada transaksi gateway `menunggu` yang belum kedaluwarsa;
  2. sebelum mencatat pembayaran manual, BE membatalkan transaksi itu di Midtrans (`POST /v2/:orderId/cancel` atau `/expire`) lalu menandainya `kedaluwarsa`.
  Tambahan: saat transaksi gateway dibuat atau selesai, kirim `notifications.invalidate(<id pengelola>, 'tagihan')` (event SSE yang sudah ada) agar layar pengelola langsung menonaktifkan/mengaktifkan Catat Pembayaran tanpa menunggu polling.
  Kasus `overpaid` saat ini sudah memberi notifikasi "Pembayaran perlu ditinjau" ke pengelola, tetapi pengembalian dana tetap manual.
- **FE sementara:** tombol Catat Pembayaran Manual dan Simpan Pembayaran dinonaktifkan selama ada transaksi `menunggu` (halaman memeriksa ulang tiap 10 detik); di sisi wali, transaksi menunggu untuk tagihan yang sudah lunas ditandai tidak perlu dibayar; transaksi `gagal` karena melebihi sisa tagihan menampilkan arahan menghubungi pengelola. Penahanan di FE tidak mencegah panggilan API langsung, jadi pemeriksaan tetap dibutuhkan di BE.

### TL-24 · Url dokumentasi sesi untuk wali

- **Endpoint:** `GET /wali/presensi/:id` dan daftar `GET /wali/presensi`, `GET /wali/riwayat-les` (`modules/shared/serializers.ts`, `serializeAttendanceSession`).
- **Masalah:** `serializeAttendanceSession` hanya mengirim `attachments: [attachmentName]`, padahal temuan #27 sudah menambah `attachment.url` di serializer sesi tutor. Selain itu, detail `GET /wali/presensi/:id` memuat sesi lewat `access.sessionForUser` (`modules/shared/access.service.ts`) yang memakai `attendance: true` tanpa relasi `attachment`; hanya daftar wali (`lessonInclude`) yang sudah memuat `attendance.attachment`.
- **Bukti (lokal, 6 Desember 2026):** sesi `ls-hanpik-1` punya berkas `File` `/uploads/f1ef6afb-….png` (`image/png`, 63 KB, bisa diambil dengan 200). Di Detail Sesi wali hanya tampil nama `TRX-20261206-0008-qris.png`; nama berkas di server acak, jadi FE tidak bisa menyusun url sendiri.
- **Dampak:** wali memvalidasi kehadiran tanpa bisa melihat bukti dokumentasi yang diunggah tutor.
- **Usulan:** tambahkan field dengan bentuk yang sama seperti respons tutor, tanpa menghapus `attachments`:
  ```json
  "attachment": { "name": "TRX-20261206-0008-qris.png", "size": 64748, "url": "/uploads/f1ef6afb-….png" }
  ```
  Kirim `url` hanya bila berkas tertaut ke `File` (sama seperti #27). Perubahannya dua tempat:
  1. `serializeAttendanceSession`: tambahkan field `attachment` di atas, di samping `attachments`.
  2. `access.sessionForUser`: ubah `attendance: true` menjadi `attendance: { include: { attachment: true } }` agar detail sesi wali ikut membawa url.
- **FE:** sudah siap (`fix/absensi-audit`). Kartu Catatan & Dokumentasi di Detail Sesi dan Riwayat Les menampilkan gambar dengan dialog pratinjau, atau tombol Buka untuk PDF (tab baru, karena `/uploads` dikirim dengan X-Frame-Options SAMEORIGIN), begitu `attachment.url` ada; sebelum itu tetap menampilkan nama berkas.
- **Status:** ✅ selesai di `a930059` (`feat/presensi-attachment-url`). Detail dan daftar presensi wali kini mengirim `attachment: { name, size, url? }`; FE menampilkan pratinjau dokumentasi untuk wali.

### TL-25 · Detail presensi yang siap diverifikasi untuk pengelola

- **Endpoint:** `GET /pengelola/presensi?bulan=` (`modules/pengelola/pengelola.controller.ts:220`, `PengelolaService.attendanceOverview` di `modules/pengelola/pengelola.service.ts:1345`) dan `POST /pengelola/presensi/final` (`finalizeAttendance`, `:1399`).
- **Masalah:**
  - Untuk presensi `sudah_divalidasi` (siap diverifikasi), `attendanceOverview` hanya mengirim jumlah (`ready`) dan `readyByTutor: [{ tutor, count }]`. Daftar sesinya tidak dikirim, padahal query sudah memuat `attendance.attachment`.
  - Satu-satunya detail sesi untuk pengelola adalah `GET /pengelola/presensi/:id/keberatan` (`objection`, `:1571`), dan endpoint itu mengembalikan 404 untuk sesi yang bukan `keberatan` (temuan #32a).
  - `POST /pengelola/presensi/final` memfinalkan semua presensi siap dalam satu bulan sekaligus.
- **Dampak:** pengelola memverifikasi final (dasar honor tutor dan tagihan wali) tanpa bisa melihat jam, materi, catatan, atau dokumentasi sesi yang ia finalkan. Data yang salah baru ketahuan setelah final.
- **Usulan:**
  1. Tambah `GET /pengelola/presensi/:id` untuk sesi berstatus apa pun, dengan bentuk `TutorSession` (`serializeTutorSession`, termasuk `attachment: { name, size, url? }`).
  2. Tambah `readySessions: TutorSession[]` di respons `GET /pengelola/presensi` (atau `GET /pengelola/presensi?status=siap`), terurut per tutor lalu tanggal.
  3. Opsional: `POST /pengelola/presensi/final` menerima `sessionIds?: string[]` agar pengelola bisa memfinalkan sebagian dan menahan sesi yang meragukan.
- **FE:** setelah usulan 1 dan 2, Verifikasi Presensi (P6) menampilkan daftar sesi siap per tutor yang bisa dibuka ke detail (pola layar Tinjau Keberatan, tanpa aksi keberatan). Sementara itu pengelola hanya bisa memeriksa lewat Rekap & Riwayat Les, yang tidak memuat dokumentasi.

### TL-26 · Tutor tidak bisa membuka pengajuan perubahan jadwal yang perlu dikonfirmasi

- **Endpoint:** `GET /tutor/pengajuan-jadwal/:id` dan `POST /tutor/pengajuan-jadwal/:id/konfirmasi` (branch `feat/schedule-confirmation-bruno`, `modules/shared/schedule-change.service.ts`).
- **Masalah:** kedua endpoint butuh id pengajuan, tetapi tutor tidak pernah menerimanya untuk pengajuan dari wali:
  - `notifyCounterpart` (tutor) dan task dashboard "Konfirmasi perubahan jadwal" sama-sama menaut ke `/tutor/jadwal` tanpa id;
  - `requesterPath` untuk pengajuan tutor juga `/tutor/jadwal`, jadi notifikasi "disetujui/ditolak" tidak membuka pengajuannya;
  - tidak ada `GET /tutor/pengajuan-jadwal` (daftar), dan `GET /tutor/jadwal` tidak membawa pengajuan terbuka.
- **Dampak:** pengajuan wali yang sudah disetujui pengelola berhenti di `konfirmasi_tutor`; tutor melihat notifikasi tetapi tidak bisa mengonfirmasinya.
- **Usulan (pilih satu, idealnya keduanya):**
  1. Ubah `to` notifikasi tutor dan task dashboard menjadi `/tutor/jadwal/pengajuan/:id` (rute ini sudah ada di FE).
  2. Tambah `GET /tutor/pengajuan-jadwal?status=` yang mengembalikan `ChangeRequest[]` milik tutor (pengajuannya sendiri dan pengajuan wali untuk sesinya), terbaru dulu.
- **FE:** `feature/konfirmasi-perubahan-jadwal` sudah punya layar Detail Pengajuan tutor (`/tutor/jadwal/pengajuan/:id`) beserta Setujui/Tolak. Saat ini layar itu hanya terbuka dari halaman Pengajuan terkirim atau dari 409 `already_processed` (`details.requestId`). Setelah usulan 1, notifikasi langsung membukanya; setelah usulan 2, FE menambah bagian "Pengajuan" di Jadwal tutor.

### TL-27 · Alasan penolakan pengajuan perubahan jadwal oleh pengelola

- **Endpoint:** `POST /pengelola/pengajuan-jadwal/:id` (`modules/pengelola/pengelola.controller.ts:214`, `ChangeDecisionDto` di `modules/pengelola/pengelola.dto.ts:89`, `ScheduleChangeService.decide` di `modules/shared/schedule-change.service.ts:103`).
- **Masalah:** `ChangeDecisionDto` hanya punya `approved`. Saat pengelola menolak, `decide` mengubah status menjadi `ditolak` dan memberi tahu pengaju tanpa catatan. Sebaliknya, penolakan oleh wali/tutor (`confirm`) sudah menyimpan `note` ke `decisionNote` dan menyertakannya di notifikasi.
- **Dampak:** wali/tutor hanya menerima "Pengajuan perubahan jadwal ditolak" tanpa alasan. Layar Tinjau Pengajuan pengelola bahkan menyarankan "Tolak pengajuan dan tawarkan jam lain" saat jadwal bentrok, tetapi jam lain itu tidak bisa disampaikan lewat sistem.
- **Usulan:**
  1. Tambah `@IsString() @IsOptional() note?: string` (maks. 300 karakter) di `ChangeDecisionDto`.
  2. Di `decide`, cabang `approved: false`: simpan `decisionNote: dto.note?.trim() || null` dan teruskan `note` ke `notifyRequester`, sama seperti `confirm`.
  3. Opsional: tolak `approved: false` tanpa `note` dengan `400 validation_error`. FE tetap mewajibkannya di form.
- **Kontrak:** body `{ "approved": false, "note": "Jam itu tutor sudah mengajar siswa lain, bagaimana kalau 16.00?" }`. Respons tetap `ChangeRequest` dengan `decisionNote`.
- **FE:** detail pengajuan wali dan tutor (`ChangeProgressCard`) dan Tinjau Pengajuan pengelola sudah menampilkan `decisionNote` bila ada. Setelah TL ini, FE menambah isian catatan (wajib saat menolak) di dialog Tolak pengelola, sama seperti panel konfirmasi wali/tutor.

### TL-28 · Navigasi minggu pada jadwal wali

- **Endpoint:** `GET /wali/jadwal` (`modules/wali/wali.controller.ts:138`, `WaliService.schedule` di `modules/wali/wali.service.ts:805`).
- **Masalah:** jendela sesi dikunci pada 7 hari dari hari ini (`from` = hari ini, `to` = `from + 7`). Berbeda dengan `GET /tutor/jadwal` yang menerima `?minggu=`, wali tidak punya cara melihat minggu depan atau minggu sebelumnya.
- **Dampak:** wali tidak bisa merencanakan lebih dari seminggu ke depan dan tidak bisa menelusuri sesi yang sudah lewat dari layar Jadwal.
- **Usulan:** tambah query `minggu` (bilangan bulat, 0 = bawaan, negatif untuk lampau) pada `GET /wali/jadwal`, dengan perilaku sama seperti endpoint tutor. Respons `week.from`/`week.to` mengikuti minggu yang diminta; `routines` dan `pendingRequests` tidak berubah.
- **FE:** layar Jadwal wali kini berjudul "7 hari ke depan". Setelah TL ini, FE menambah tombol minggu sebelumnya/berikutnya di bagian itu (kunci query sudah dipisah per siswa, tinggal menambah `minggu`).

### TL-29 · Label kriteria kandidat tutor memuat tanda titik tengah

- **Endpoint:** `GET /pengelola/pencocokan/:id` (`modules/pengelola/pengelola.service.ts:3716`).
- **Masalah:** label kriteria jarak dikirim sebagai teks jadi dengan pemisah "·", misalnya `Jarak 6,4 km · di atas batas 5 km`. Pedoman UI melarang "·" pada teks tampilan.
- **Usulan:** kirim `Jarak 6,4 km, di atas batas 5 km` (koma), atau pisahkan angka dan keterangan menjadi field terstruktur.
- **FE:** sementara FE mengganti " · " dengan ", " saat memuat kandidat (`getMatchingCandidates`). Penggantian itu bisa dihapus setelah TL ini.

## 4. Di luar putaran ini

- **Pengiriman WhatsApp sungguhan (#39):** bukan prioritas saat ini, tidak perlu dikerjakan di putaran ini. Pengiriman tetap simulasi (`simulated: true`); FE sudah menampilkan lencana "Simulasi" dan peringatan saat kredensial tidak benar-benar terkirim, jadi tidak menghambat alur.

## Lampiran · Kontrak yang sudah dipakai FE (rujukan, bukan pekerjaan)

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

Kode yang ditambah di `605ba9b` dan sudah ditangani FE: `409 already_sent` + `details.offerId` dan `409 already_processed` (pendaftaran belum terverifikasi) di `POST /pengelola/pendaftaran/:id/usulan-jadwal`; `409 already_processed` (+ `details.requestId` bila pengajuan ganda) di `POST /wali/pengajuan-jadwal`; `422` "Isi berkas tidak sesuai dengan format yang didukung." di semua unggahan.
