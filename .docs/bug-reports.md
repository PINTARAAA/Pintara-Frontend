# Laporan Bug Backend · PINTARA

Untuk: tim Backend (`Pintara-Backend`) · Dari: tim Frontend (`pintara-frontend`) · Diperbarui 7 Desember 2026

## 1. Ringkasan

- **Dasar pemeriksaan:** `Pintara-Backend` @ `605ba9b` (cabang `fix/bug-reports-p7`). Semua bug di bawah sudah dicek masih ada di commit ini. **Lokasi kode** relatif terhadap `Pintara-Backend/src/`, nomor baris per `605ba9b`. Pengecualian: BUG-30 dan BUG-31 diperiksa pada alur konfirmasi dua arah (`feat/schedule-confirmation-bruno`, `ScheduleService`/`ScheduleChangeService` dari `a713a1e`), dengan nomor baris per commit itu.
- **Yang perlu dikerjakan BE:** 9 bug yang belum disentuh (7 🟡, 2 🟢) dan 1 sisa perbaikan BUG-14 dari `605ba9b`. Tindak lanjut endpoint/field (TL-10 s.d. TL-16) ada di `api-docs.md`; urutan pengerjaan gabungan ada di bagian 2.
- **Yang sudah selesai** (BUG-01 s.d. BUG-12, BUG-15 s.d. BUG-17, BUG-21, BUG-24, BUG-25, BUG-27 s.d. BUG-29, di `fd374df` dan `605ba9b`) sudah dihapus dari dokumen ini supaya tidak membingungkan; riwayatnya ada di git dokumen ini. Nomor bug tidak diubah.
- **Kontrak FE:** tidak ada perbaikan di bawah yang mengubah bentuk respons, kecuali BUG-18 (lihat poinnya). FE akan menyesuaikan sendiri setelah perbaikan masuk.

Kolom **Status** mohon diisi tim BE (`✅ selesai di <commit>`, `⏳ dikerjakan`, `💬 perlu diskusi`, `❌ tidak dikerjakan + alasan`).

| ID | Prioritas | Ringkasan | Endpoint | Status |
| --- | --- | --- | --- | --- |
| BUG-14 | 🟡 | Sisa: job perpanjang sesi membuat ulang sesi asal yang sudah dipindah "sekali", dan job hanya jalan pukul 01.00 | job `extendLessons`, `POST /pengelola/pengajuan-jadwal/:id` | ⏳ |
| BUG-30 | 🟡 | Perubahan jadwal "sekali" ke hari yang lebih awal dalam minggu jatuh ke minggu berikutnya, bukan minggu sesi asal | `POST /pengelola/pengajuan-jadwal/:id`, `POST /{wali,tutor}/pengajuan-jadwal/:id/konfirmasi` | ⏳ |
| BUG-31 | 🟡 | Persetujuan perubahan jadwal tidak dicek waktunya: tetap memindahkan sesi yang sudah lewat atau sudah `selesai` | `POST /pengelola/pengajuan-jadwal/:id`, `POST /{wali,tutor}/pengajuan-jadwal/:id/konfirmasi` | ⏳ |
| BUG-23 | 🟡 | Perbaikan data pendaftaran oleh pengelola tidak sampai ke data siswa (tarif tagihan bisa salah jenjang) | `PUT /pengelola/pendaftaran/:id` | ⏳ |
| BUG-22 | 🟡 | Hitung ulang honor menghapus konfirmasi tutor dan bisa menghapus riwayat pembayaran honor | `POST /pengelola/honor/hitung` | ⏳ |
| BUG-13 | 🟡 | Anak yang pendaftarannya ditolak/menunggu tetap muncul di pilihan anak wali | `GET /wali/dashboard`, `GET /wali/jadwal` (semua pemakai `waliStudents`) | ⏳ |
| BUG-18 | 🟡 | Wali yang belum punya anak terdaftar mendapat 404 di Beranda, Jadwal, dan Riwayat les | `GET /wali/dashboard`, `GET /wali/jadwal`, `GET /wali/riwayat-les` | ⏳ |
| BUG-19 | 🟡 | Anak yang sudah berhenti les tidak bisa didaftarkan ulang | `POST /wali/pendaftaran` | ⏳ |
| BUG-20 | 🟢 | Dua pembayaran bersamaan bisa saling menimpa `bill.paid` | `POST /wali/tagihan/:id/pembayaran` | ⏳ |
| BUG-26 | 🟢 | Cek bentrok jadwal mencocokkan siswa berdasarkan nama, bukan ID | `PUT /pengelola/jadwal`, `POST /pengelola/pengajuan-jadwal/:id` | ⏳ |

## 2. Urutan pengerjaan yang disarankan

Gabungan bug di dokumen ini dan tindak lanjut di `api-docs.md`, diurutkan dari dampak terbesar ke uang dan data:

1. **BUG-23** · tagihan memakai jenjang lama, jadi wali bisa ditagih dengan tarif yang salah.
2. **BUG-22** · jejak konfirmasi dan pembayaran honor hilang; tidak bisa dipakai untuk audit.
3. **TL-15** · wali dinonaktifkan padahal masih punya les aktif atau tagihan belum lunas; ia tetap ditagih tanpa bisa masuk untuk membayar.
4. **BUG-30 + BUG-31 + BUG-14 (sisa)** · kerjakan bersamaan karena semuanya di `ScheduleService.applyChange`: sesi pindah ke minggu yang salah, sesi yang sudah lewat ikut dipindah, dan sesi ganda setelah pindah "sekali" (tutor diingatkan dua kali dan sesi ikut ditagih). Memperbaiki BUG-30 juga mengurangi kasus BUG-14 masalah 1.
5. **TL-13** · tarif yang salah tidak bisa dihapus, jadi tagihan berikutnya ikut salah.
6. **TL-10** · jumlah sesi di rekap honor berbeda dengan daftar sesinya (mohon jawaban dulu, lalu perbaikan bila perlu).
7. **BUG-13 + BUG-18** · kerjakan bersamaan: setelah BUG-13, wali yang semua pendaftarannya masih menunggu juga akan kena 404 BUG-18.
8. **BUG-19**, **TL-16**, **TL-12** · alur pendaftaran ulang, penautan siswa ke wali, dan konsultasi menjadi akun.
9. **BUG-20**, **BUG-26**, **TL-11**, **TL-14** · kecil; bisa disisipkan kapan saja.

## 3. Detail bug

### 3.1 🟡 Penting

#### BUG-14 · Sisa perbaikan: sesi les diperpanjang otomatis

- **Yang sudah ada di `605ba9b`:** `RemindersService.extendLessons` (cron `0 1 * * *`) menambah sesi agar setiap pasangan `aktif` selalu punya jadwal 8 minggu ke depan, tanpa menghapus sesi yang ada, dan melewati tanggal cuti. Bagian ini sudah benar.
- **Lokasi:** `modules/shared/reminders.service.ts:82` (`extendCron`), `:96` (`extendLessons`); `modules/pengelola/pengelola.service.ts:1387` (`decideChange`, cabang `scope: "sekali"`).
- **Masalah 1: sesi asal perubahan "sekali" dibuat ulang.** Perubahan "sekali" memindahkan sesi ke hari tujuan berikutnya setelah tanggal asal (BUG-17). Bila hari tujuan lebih awal dalam minggu (mis. Rabu → Senin), sesi pindah ke minggu berikutnya. Minggu asal jadi tanpa sesi dan tanggal asalnya kosong, sehingga `extendLessons` malam itu membuat lagi sesi Rabu asal. Hal yang sama terjadi untuk setiap pemindahan yang jatuh di minggu berikutnya.
- **Reproduksi (dari kode):** pasangan dengan 1 rutin Rabu 16.00 → wali mengajukan pindah sekali ke Senin 17.00 untuk sesi Rabu depan → pengelola menyetujui → job 01.00 berjalan (atau panggil `extendLessons()`) → Rabu itu punya sesi lagi, selain sesi Senin pindahannya.
- **Dampak:** wali dan tutor melihat dua sesi, tutor diingatkan untuk keduanya, sesi Rabu diminta presensinya, dan ikut dihitung di tagihan.
- **Masalah 2: job hanya jalan pukul 01.00.** `extendLessons` tidak dipanggil saat server menyala (berbeda dengan `run()` yang memakai `REMINDERS_ON_START`) dan tidak ikut `POST /pengelola/pengingat/jalankan`. Server yang mati atau tidur pada jam itu tidak pernah memperpanjang sesi. Di data seed lokal sesi berhenti 21–26 Desember 2026.
- **Saran:**
  - Simpan asal sesi yang dipindah (mis. kolom `originalStart` pada `LessonSession`) dan masukkan tanggal asal itu ke `exactDays` di `extendLessons`. Alternatif tanpa migrasi: lewati tanggal yang menjadi `effectiveDate` sebuah `ScheduleChangeRequest` `scope: "sekali"` yang disetujui untuk pasangan itu.
  - Panggil `extendLessons` juga saat bootstrap dan dari `POST /pengelola/pengingat/jalankan`. Job ini hanya menambah tanggal yang kosong, jadi aman dipanggil berulang.
- **Kontrak FE:** tidak berubah.

#### BUG-30 · Perubahan "sekali" ke hari yang lebih awal jatuh ke minggu berikutnya

- **Lokasi:** `modules/shared/schedule.service.ts:133` (`applyChange`), baris `:171` (`diff`).
- **Masalah:** untuk `scope: "sekali"`, hari tujuan selalu dicari **maju** dari tanggal sesi asal: `diff = (toWeekday - hariAsal + 7) % 7`. Bila hari tujuan lebih awal dalam minggu dibanding hari asal, sesi jatuh ke minggu berikutnya. Contoh: sesi Selasa 8 Des → Senin menghasilkan `(1 - 2 + 7) % 7 = 6` hari, jadi Senin **14 Des**, bukan Senin 7 Des.
- **Reproduksi (sudah dicoba di lokal, 7 Des 2026):** rutin Selasa 17.00 → wali mengajukan "sekali" pindah ke Senin 17.00 (sesi asal Selasa 8 Des) → pengelola meneruskan → tutor menyetujui → sesi `ls-hanpik-2` menjadi Senin 14 Des 17.00.
- **Dampak:**
  - Wali memilih hari dalam minggu yang sama, tetapi sesi pindah ke minggu depan. Minggu ini jadi tanpa les, dan tidak ada yang memberi tahu wali bahwa tanggalnya bergeser.
  - Minggu depan berisi dua sesi berturut-turut (Senin 14 Des pindahan dan Selasa 15 Des rutin).
  - Tanggal asal jadi kosong, sehingga `extendLessons` membuat ulang sesi asal (BUG-14 masalah 1).
- **Catatan aturan:** pengajuan hanya bisa untuk sesi mulai besok (`common/utils.ts:126`, `nextDateForDay` mulai dari `getDate() + 1`). Jadi pemindahan ke hari yang lebih awal bisa jatuh **hari ini atau kemarin**. Contoh di atas: Senin 7 Des adalah hari pengajuan. BE perlu memutuskan aturannya, tidak cukup membalik arah rumusnya.
- **Saran:**
  - Tambahkan field opsional `toDate` (`YYYY-MM-DD`) pada `POST /wali/pengajuan-jadwal` dan `POST /tutor/pengajuan-jadwal`, lalu simpan sebagai tanggal tujuan. Validasi: tidak di masa lalu, tidak bentrok, dan (bila ingin) dalam rentang tertentu dari sesi asal.
  - Sekaligus tambahkan pilihan sesi asal (`lessonId`, id `LessonSession`) agar wali dan tutor bisa memilih tanggal tertentu, bukan hanya sesi terdekat. Model sudah punya `effectiveDate`; cukup diisi dari sesi yang dipilih.
  - Bila tetap hanya memakai nama hari: tujuan dihitung dalam minggu yang sama dengan sesi asal (Senin–Minggu), dan pengajuan ditolak bila hasilnya hari ini atau sudah lewat.
- **Kontrak FE:** bertambah (field opsional). FE akan menambah pemilih tanggal di form Ajukan Perubahan setelah field tersedia. Tanpa field baru, FE tidak bisa menghindari bug ini.

#### BUG-31 · Persetujuan perubahan jadwal tidak dicek waktunya

- **Lokasi:** `modules/shared/schedule-change.service.ts:103` (`decide`), `:169` (`confirm`), `:255` (`applyApproved`); `modules/shared/schedule.service.ts:177` (pencarian sesi asal, filter `status: { not: 'dibatalkan' }` di `:184`).
- **Masalah:**
  1. Saat pengelola menyetujui atau pihak lawan mengonfirmasi, BE tidak mengecek apakah `effectiveDate` (tanggal sesi asal) sudah lewat. Pengajuan yang dibuat H-1 lalu disetujui setelah jam les tetap memindahkan sesi tanggal itu.
  2. Sesi asal dicari dengan semua status kecuali `dibatalkan`, jadi sesi `selesai` (sudah ada presensinya) ikut dipindah ke tanggal tujuan.
- **Reproduksi (dari kode):** rutin Senin 17.00 → wali mengajukan pada Minggu malam (sesi asal Senin) → tutor baru mengonfirmasi Senin 19.00 setelah presensi diisi → sesi Senin yang sudah `selesai` pindah ke tanggal tujuan beserta presensinya.
- **Dampak:** riwayat les dan presensi menunjuk tanggal yang salah; honor dan tagihan dihitung dari sesi yang tanggalnya berubah setelah terjadi.
- **Saran:**
  - Di `decide` dan `confirm`, tolak dengan `409` (mis. `code: "expired"`, pesan "Sesi asal sudah lewat") bila sesi asal sudah dimulai, dan ubah status pengajuan menjadi `kedaluwarsa` (atau `ditolak` dengan catatan otomatis).
  - Di `applyChange`, cari sesi asal hanya yang `status: 'terjadwal'`.
  - Opsional: job harian yang menandai pengajuan terbuka yang sesi asalnya sudah lewat, lalu memberi tahu pengaju.
- **Kontrak FE:** status/kode error baru. FE akan menampilkan pesan dari `error.message` seperti error `409` lainnya.

#### BUG-23 · Perbaikan data pendaftaran tidak sampai ke data siswa

- **Lokasi:** `modules/pengelola/pengelola.service.ts:385` (`editRegistration`) dan `:324` (`verifyRegistration`); `modules/wali/wali.service.ts:496` (`submitRegistration` membuat `Student` saat dikirim).
- **Masalah:** `Student` sudah dibuat (dan `studentId` terisi) sejak wali mengirim pendaftaran. `editRegistration` hanya mengubah `Registration`, dan `verifyRegistration` hanya membuat `Student` bila `studentId` kosong, yang kini tidak pernah terjadi. Nama, kelas, jenjang, sekolah, dan alamat yang dikoreksi pengelola tidak pernah masuk ke `Student`.
- **Reproduksi:** wali mendaftar dengan kelas "6 SD" → pengelola mengubahnya menjadi "7 SMP" di Ubah Pendaftaran → verifikasi → Data Siswa, jadwal, dan tagihan tetap "Kelas 6 SD".
- **Dampak:** tagihan memakai `student.level` untuk memilih tarif (`modules/shared/billing.service.ts`, `levelOf`), jadi siswa ditagih dengan tarif jenjang yang salah. Alamat lama juga terpakai di penawaran dan pengingat tutor.
- **Saran:** di `editRegistration`, perbarui juga `Student` yang tertaut (nama, kelas, jenjang, sekolah, alamat), atau salin data pendaftaran ke `Student` saat `verifyRegistration`.
- **Kontrak FE:** tidak berubah.

#### BUG-22 · Hitung ulang honor menghapus konfirmasi tutor

- **Lokasi:** `modules/pengelola/pengelola.service.ts:1787` (`calculateHonor`), `honorLine.deleteMany` di baris 1832; `prisma/schema.prisma` (`HonorConfirmation` baris 436 dan `HonorPayment` baris 551 → `HonorLine` dengan `onDelete: Cascade`).
- **Masalah:** setiap hitung ulang menghapus semua `HonorLine` periode itu lalu membuatnya lagi. Karena relasinya cascade:
  1. `HonorConfirmation` ikut terhapus dan tidak disalin, jadi konfirmasi "sudah diterima" atau laporan selisih dari tutor hilang.
  2. Pembayaran hanya disalin untuk tutor yang masih masuk rekap baru. Bila tutor itu kini tidak masuk (mis. `ratePerSession` dikosongkan sehingga masuk `skipped`, atau presensinya batal difinalkan), riwayat pembayarannya terhapus permanen.
  3. Semua tutor menerima notifikasi "Rekap honor siap" lagi setiap kali dihitung ulang.
- **Reproduksi:** tutor mengonfirmasi honor November → pengelola menekan Hitung ulang November → `GET /tutor/honor/2026-11` menampilkan `confirmation: null` dan tombol konfirmasi muncul lagi.
- **Dampak:** jejak konfirmasi dan pembayaran honor tidak bisa dipercaya untuk audit keuangan.
- **Saran:** perbarui baris yang ada (`upsert` per `recapId + tutorId`) alih-alih menghapus dan membuat ulang. Tolak hitung ulang (`409`) bila ada tutor yang sudah dibayar tetapi tidak masuk rekap baru. Kirim notifikasi hanya bila total tutor itu berubah. Bila total berubah setelah tutor mengonfirmasi, kosongkan konfirmasinya secara sengaja dan beri tahu tutor.
- **Kontrak FE:** tidak berubah. Bila memakai `409`, mohon kabari kodenya; FE akan menampilkannya sebagai toast.

#### BUG-13 · Anak yang pendaftarannya ditolak tetap muncul di pilihan anak wali

- **Lokasi:**
  - `modules/wali/wali.service.ts:496` (`submitRegistration`) membuat atau memakai ulang `Student` saat wali **mengirim** pendaftaran, sebelum diverifikasi.
  - `modules/pengelola/pengelola.service.ts:432` (`rejectRegistration`) hanya mengubah `Registration.status` menjadi `ditolak`, dan `Student`-nya dibiarkan.
  - `modules/shared/access.service.ts:26` (`waliStudents`) mengembalikan **semua** `Student` milik wali tanpa melihat status pendaftaran atau pasangan les.
- **Masalah:** setelah pendaftaran ditolak, anak tetap ada di `students` pada respons Beranda dan Jadwal wali, jadi tampil di pilihan anak. Anak yang pendaftarannya masih menunggu verifikasi juga ikut tampil, padahal belum punya jadwal atau data apa pun.
- **Reproduksi (data lokal):** login `sari.wulandari` → buka Beranda → pilihan anak berisi "lorem ipsum" dan "testing" (pendaftaran `ditolak`, 0 pasangan) serta "Gal Bay" dan "bagasi" (`menunggu_verifikasi`, 0 pasangan).
- **Dampak:** wali bisa memilih anak yang ditolak dan melihat beranda kosong. Seharusnya anak itu tidak muncul dan wali mendaftarkan ulang lewat Daftarkan anak.
- **Saran:**
  - `waliStudents` cukup mengembalikan siswa yang punya pasangan les (`pairs: { some: {} }`) atau pendaftaran `terverifikasi`. Siswa yang hanya punya pendaftaran `ditolak` atau `menunggu_verifikasi` tidak dikembalikan; statusnya tetap terlihat di Status Pendaftaran. Ini sudah keputusan produk: anak yang masih menunggu verifikasi juga disembunyikan dari pilihan anak.
  - Pastikan pemanggil `waliStudents` lain di `wali.service.ts` tetap benar bila hasilnya kosong (mis. wali yang semua pendaftarannya masih menunggu). Kerjakan bersama BUG-18.
  - Daftar ulang dengan nama yang sama sudah memakai ulang `Student` yang ada, jadi tidak perlu menghapus `Student` saat ditolak.
- **Kontrak FE:** tidak berubah. FE tidak bisa menyaring sendiri karena `students` tidak membawa status pendaftaran.

#### BUG-18 · Wali tanpa anak terdaftar mendapat 404 di Beranda

- **Lokasi:** `modules/shared/access.service.ts:10` (`waliStudent` tanpa `studentId` → `404 Siswa tidak ditemukan`, baris 22), dipakai `modules/wali/wali.service.ts` `dashboard` (baris 68), `schedule` (701), dan `lessonHistory` (1104).
- **Bukti (lokal):** login `yuni.lestari` (wali tanpa siswa) → `GET /wali/dashboard`, `/wali/jadwal`, dan `/wali/riwayat-les` semuanya `404`. `GET /wali/presensi` dan `/wali/tagihan` `200` dengan daftar kosong.
- **Dampak:** wali baru dari alur konsultasi langsung melihat layar error di Beranda, bukan ajakan mendaftarkan anak. Setelah BUG-13 diperbaiki, wali yang semua pendaftarannya masih menunggu verifikasi juga akan mengalami ini.
- **Saran:** tanpa `studentId`, kembalikan `200` dengan `students: []`, `activeStudentId: null`, dan data kosong (`nextSession: null`, `weekSchedule: []`, dst.). `404` tetap untuk `studentId` yang dikirim tapi bukan milik wali.
- **Kontrak FE:** berubah dari `404` menjadi `200` dengan `students: []`. FE saat ini membaca `404` tanpa `studentId` sebagai "Belum ada anak terdaftar"; setelah BE diperbaiki FE menampilkan keadaan kosong yang sama dari `200` dan menghapus penanganan `404` itu. Mohon kabari FE saat perubahan ini masuk.

#### BUG-19 · Anak yang sudah berhenti les tidak bisa didaftarkan ulang

- **Lokasi:** `modules/wali/wali.service.ts:496` (`submitRegistration`, cek `status: { not: 'ditolak' }` di baris 500); `modules/pengelola/pengelola.service.ts:1209` (`decideStopRequest`).
- **Masalah:** persetujuan berhenti mengubah `Pair.status` menjadi `selesai`, tetapi `Registration.status` tetap `terverifikasi`. `submitRegistration` menganggap pendaftaran itu masih aktif.
- **Reproduksi:** wali berhenti les untuk anak A → disetujui → beberapa bulan kemudian Daftarkan anak dengan nama A → `409 already_registered`.
- **Dampak:** wali harus menghubungi admin, atau mengetik nama anak sedikit berbeda sehingga terbentuk `Student` ganda.
- **Saran:** pendaftaran dianggap aktif hanya bila `menunggu_verifikasi`, atau `terverifikasi` yang belum punya pasangan atau pasangannya masih `aktif`.
- **Kontrak FE:** tidak berubah.

### 3.2 🟢 Kecil

#### BUG-20 · Pembayaran bersamaan saling menimpa `bill.paid`

- **Lokasi:** `modules/wali/wali.service.ts:1185` (`createPayment`), penulisan `paid = bill.paid + dto.nominal` di baris 1227.
- **Masalah:** sisa tagihan dicek dari `bill` yang dibaca di awal, lalu ditulis `paid: bill.paid + nominal`. Dua permintaan bersamaan (mis. tombol Bayar ditekan dua kali) sama-sama lolos cek sisa, dan salah satu tambahan hilang, sementara kedua `PaymentTransaction` tercatat `berhasil`.
- **Saran:** jalankan dalam `$transaction` dengan update bersyarat (`updateMany({ where: { id, paid: bill.paid } })` atau `paid: { increment }` + cek `paid <= total`), dan tolak bila tidak ada baris yang berubah.
- **Kontrak FE:** tidak berubah. Bila penolakan memakai kode `409` baru, mohon kabari; FE akan menampilkannya sebagai toast dan memuat ulang tagihan.

#### BUG-26 · Cek bentrok jadwal mencocokkan siswa berdasarkan nama

- **Lokasi:** `modules/pengelola/pengelola.service.ts:3195` (`findScheduleConflict`): `pair.student.name === draft.student?.name` di baris 3245; dipanggil dari `saveSchedule` (baris 858) dan keputusan perubahan jadwal (baris 3288).
- **Masalah:** dua siswa berbeda dengan nama sama dianggap bentrok, sementara siswa yang namanya baru dikoreksi (BUG-23) lolos dari cek bentrok dengan jadwalnya sendiri.
- **Saran:** bandingkan `pair.studentId` dengan ID siswa dari draf (pendaftaran atau penawaran).
- **Kontrak FE:** tidak berubah.

## 4. Lain-lain

- **README BE:** bagian "Setelah pull" belum ada di `README.md`. Mohon tambahkan: `npm install` → `npx prisma migrate deploy` → `npx prisma generate` → restart server. Tanpa `generate`, `tsc` gagal setiap kali ada kolom baru.
- **Ditunda, tidak perlu dikerjakan sekarang:** penyamaran log `NotificationLog` lama yang masih berisi password plaintext (sisa BUG-03), dan batas lupa password per akun (sisa BUG-04 butir 2). Keduanya sudah disepakati untuk pengembangan berikutnya.
