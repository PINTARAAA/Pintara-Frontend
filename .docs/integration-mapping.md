# Mapping Integrasi Endpoint Fase 6 · PINTARA

Dari: tim Frontend · Sumber BE: `Pintara-Backend` @ `ec98d21` · 3 Desember 2026

## 1. Konteks

- **Cakupan.** Endpoint dan field baru yang dikerjakan BE untuk 15 temuan terbuka di `api-docs.md` (#36–#54). 105 endpoint yang sudah terintegrasi tidak dibahas ulang (lihat `api-docs.md` Lampiran A).
- **Isi.** Untuk setiap endpoint: fungsi API FE, file tempatnya, layar dan route yang memakainya, tipe yang perlu ditambah, dan status FE saat ini.
- **Bug BE** yang memengaruhi integrasi ditandai `BUG-NN` dan dirinci di `bug-reports.md`. Endpoint yang terdampak bug kritis sebaiknya diintegrasikan setelah BE memperbaikinya.
- **Path** file FE relatif terhadap `pintara-frontend/src/`.

### Status FE

| Status | Arti | Jumlah endpoint |
| --- | --- | --- |
| ✅ | Fungsi API dan layar sudah ada dan tersambung ke BE (termasuk yang dikerjakan di tahap 1–5) | 36 |
| 🟡 | Sebagian ada (layar atau fungsi), field atau tipe perlu ditambah | 3 |
| ⬜ | Belum ada di FE | 12 |
| | **Total baris mapping (endpoint baru + endpoint lama yang berubah)** | **51** |

### Konvensi

Mengikuti pola yang sudah dipakai di `features/*/api/*.ts`:

- Satu fungsi `async` per endpoint memakai `httpClient` dari `@/lib/api`; GET juga punya `xxxQuery()` (`queryOptions`) dengan `queryKey` diawali nama fitur.
- Parameter path di-`encodeURIComponent`.
- Error dibaca lewat helper `isXxxError` di `@/lib/api` (mis. `isAlreadyProcessedError`); kode baru ditambahkan di sana.
- Mutasi meng-invalidate `queryKey` fitur terkait. Mutasi yang memengaruhi notifikasi juga meng-invalidate `["notifikasi"]`.

## 2. Urutan pengerjaan yang disarankan

| Tahap | Temuan | Alasan |
| --- | --- | --- |
| 1 | #41, #54 | FE sudah siap; cukup uji dengan BE dan bersihkan komentar "masih dikerjakan BE" · **selesai** |
| 2 | #52, #48, #39, #53 | Perubahan kecil di layar yang sudah ada (Akun, Riwayat Notifikasi, ikon notifikasi) · **selesai** |
| 3 | #51 | Sambungkan SSE ke `notification-watcher.tsx` agar tahap berikutnya langsung terasa realtime · **selesai di FE**; event belum sampai karena BUG-12 |
| 4 | #46, #47, #50 | Alur tutor baru di layar presensi dan honor · **selesai** |
| 5 | #45, #49 | Alur wali ↔ pengelola (usulan jadwal, berhenti/cuti) · **selesai** |
| 6 | #42 | Tarif + terbitkan tagihan, **setelah BUG-05 dan BUG-09 diperbaiki** |
| 7 | #36, #44 | Kredensial dan konsultasi, **setelah BUG-01 s.d. BUG-04 dan BUG-06 diperbaiki** |

## 3. Mapping per temuan

### #36 · Kredensial akun

Terdampak BUG-02, BUG-03, BUG-04, BUG-06, BUG-11.

| Method | Endpoint | Fungsi FE | File FE | Layar / route | Status |
| --- | --- | --- | --- | --- | --- |
| POST | `/auth/login` | `login` (ubah tipe respons) | `features/auth/api/login.ts` | Masuk → arahkan ke Ganti Password bila `mustChangePassword` | 🟡 |
| GET | `/auth/me` | `getCurrentUser` (ubah tipe respons) | `features/auth/api/session.ts`, `app/auth-guards.ts` | guard: paksa ke Ganti Password bila `mustChangePassword` | 🟡 |
| POST | `/auth/ganti-password` | `changePassword` | **baru** `features/auth/api/password.ts` | **baru** `/{peran}/akun/ganti-password` (wali, tutor, pengelola) | ⬜ |
| POST | `/auth/lupa-password` | `forgotPassword` | **baru** `features/auth/api/password.ts` | **baru** `/masuk/lupa-password` (publik) | ⬜ |
| POST | `/pengelola/tutor` | `saveTutor` (baca `credentialDelivery`) | `features/data-master/api/data-master.ts` | toast di Form Tutor | ⬜ |
| POST | `/pengelola/akun` | `saveAccount` (baca `credentialDelivery`) | `features/manajemen-akun/api/akun.ts` | toast di Form Akun | ⬜ |
| POST | `/pengelola/akun/:id/reset-password` | `resetPassword` (respons `{ email, credentialDelivery }`) | `features/manajemen-akun/api/akun.ts` | toast di Detail Akun | ⬜ |

- **Body:** `changePassword({ currentPassword, newPassword })` → `204`. `forgotPassword({ identifier })` → selalu `204`.
- **Error:** `400 invalid_password` (field `currentPassword`); `422 VALIDATION_ERROR` field `newPassword` (min. 8 karakter / sama dengan lama).
- **Tipe (`types/auth.ts`):** `SessionUser` + `mustChangePassword: boolean`, `avatarUrl: string | null`. **Tipe baru:** `CredentialDelivery = { channel: "email" | "whatsapp"; to: string; status: "terkirim" | "gagal"; reason?: string; logId?: string; simulated?: boolean }` (`simulated` menunggu BUG-06).
- **Toast:** `terkirim` → "Password sementara dikirim ke {to}"; `gagal` → "Gagal mengirim password sementara" + tautan ke `/pengelola/riwayat-notifikasi/{logId}`.
- **Teks yang disesuaikan:** "Lupa password?" di halaman masuk (kini ke layar baru, bukan WhatsApp), FAQ landing page, dan kartu Akun wali.

### #39 · Pengiriman WhatsApp/email

| Method | Endpoint | Fungsi FE | File FE | Layar / route | Status |
| --- | --- | --- | --- | --- | --- |
| GET | `/pengelola/riwayat-notifikasi` | `getNotificationLogs` (field baru) | `features/riwayat-notifikasi/api/riwayat-notifikasi.ts` | Riwayat Notifikasi: lencana "Simulasi" | ✅ |
| GET | `/pengelola/riwayat-notifikasi/:id` | `getNotificationLog` (field baru) | sama | Detail Notifikasi: lencana "Simulasi" | ✅ |
| POST | `/pengelola/riwayat-notifikasi/:id/kirim-ulang` | `resendNotification` | sama | tanpa perubahan kontrak | ✅ |
| POST | `/pengelola/riwayat-notifikasi/kirim-ulang` | `resendAllFailed` | sama | tanpa perubahan kontrak | ✅ |

- **Tipe (`types/riwayat-notifikasi.ts`):** `NotificationLog` + `simulated: boolean`; `kind` + `"kredensial-akun"`.
- **Catatan:** detail log `kredensial-akun` saat ini menampilkan password plaintext (BUG-03). Sampai diperbaiki, FE sebaiknya menyembunyikan isi `message` untuk jenis ini.
- **Dikerjakan (tahap 2):** `simulated` dan jenis `kredensial-akun` (label "Kredensial akun", ikut pilihan filter Jenis) di tipe dan `KIND_LABEL`. Lencana info "Simulasi" di daftar (slot `badge` ListItem) dan di ringkasan detail beserta penjelasan singkat. `hidesMessage(log)` menyembunyikan isi pesan `kredensial-akun` (BUG-03).
- **Uji di browser (`ila`):** daftar & detail tetap tampil normal ✅. Semua log dari BE masih `simulated: false` (BUG-06), jadi lencana belum terlihat dengan data lokal; belum ada log `kredensial-akun` di DB lokal.

### #41 · Penawaran tutor

FE sudah siap (`penawaran-tutor.ts`, 3 layar, route, tipe `TutorOfferList` + `answeredBy`, ikon `user-plus`).

| Method | Endpoint | Fungsi FE | File FE | Layar / route | Status |
| --- | --- | --- | --- | --- | --- |
| GET | `/tutor/penawaran` | `getTutorOffers` / `tutorOffersQuery` | `features/penawaran/api/penawaran-tutor.ts` | `/tutor/penawaran` (`pages/penawaran/penawaran-tutor`) | ✅ |
| GET | `/tutor/penawaran/:id` | `getTutorOffer` / `tutorOfferQuery` | sama | `/tutor/penawaran/:offerId` | ✅ |
| POST | `/tutor/penawaran/:id/terima` | `acceptTutorOffer` | sama | Detail Penawaran | ✅ |
| POST | `/tutor/penawaran/:id/tolak` | `declineTutorOffer` | sama | `/tutor/penawaran/:offerId/tolak` | ✅ |
| GET | `/tutor/dashboard` | `getTutorDashboard` (tugas `penawaran`) | `features/dashboard/api/tutor-dashboard.ts` | Beranda tutor | ✅ |

- **Dikerjakan (tahap 1):** komentar `penawaran-tutor.ts` diperbarui (daftar endpoint, error `422`). Baris "Dijawab oleh" kini juga tampil di Detail Penawaran pengelola ("Tutor, di aplikasi" / "Pengelola LBB"). Penawaran tanpa `answeredBy` (dijawab sebelum #41) dianggap dicatat pengelola, bukan "Anda".
- **Uji di browser (BE lokal, `budi.santoso`):** daftar menunggu/riwayat dari BE ✅; detail `pw-0001` ✅; penawaran tutor lain (`pw-0007`) → "Penawaran tidak ditemukan" ✅. Terima/tolak belum diuji ujung-ke-ujung karena seed tidak punya penawaran menunggu milik tutor ini.

### #42 · Tarif & penerbitan tagihan

Terdampak BUG-05, BUG-09.

| Method | Endpoint | Fungsi FE | File FE | Layar / route | Status |
| --- | --- | --- | --- | --- | --- |
| GET | `/pengelola/tarif` | `getTariffs` / `tariffsQuery` | **baru** `features/keuangan/api/tarif.ts` | **baru** `/pengelola/tarif` (menu Lainnya) | ⬜ |
| PUT | `/pengelola/tarif` | `saveTariffs` | sama | layar Tarif | ⬜ |
| POST | `/pengelola/tagihan/terbitkan` | `issueBills` | `features/keuangan/api/laporan.ts` | tombol "Terbitkan tagihan" di Laporan Keuangan / Tagihan Siswa | ⬜ |
| GET | `/pengelola/tagihan?periode=YYYY-MM` | `getStudentBills` (+ `generatedAt`) | `features/keuangan/api/laporan.ts` | "Diterbitkan {tanggal}" di Tagihan Siswa | 🟡 |

- **Body:** `saveTariffs({ rates: [{ level: "SD" | "SMP" | "SMA", subject: string | null, pricePerSession: number }] })` → `{ rates }`. `issueBills({ month: "2026-12" })` → `{ month, created, skipped: [{ studentId, reason: "sudah_ada" | "tidak_ada_sesi" | "tarif_belum_diisi" }], generatedAt }`.
- **Error:** `409 already_generated` (`details: { month, skipped }`); `422 VALIDATION_ERROR` field `rates.N.level` / `rates.N.pricePerSession`.
- **Tipe baru (`types/keuangan.ts`):** `Tariff`, `IssueBillsResult`; `StudentBillList` + `generatedAt: Date | null`.

### #44 · Konsultasi calon wali

Terdampak BUG-01, BUG-04, BUG-06.

| Method | Endpoint | Fungsi FE | File FE | Layar / route | Status |
| --- | --- | --- | --- | --- | --- |
| POST | `/publik/konsultasi` | `submitConsultation` | **baru** `features/landing/api/konsultasi.ts` | formulir "Konsultasi gratis" di landing (`features/landing/screens/landing.tsx`) | ⬜ |
| GET | `/pengelola/konsultasi?status=` | `getConsultations` / `consultationsQuery` | **baru** `features/konsultasi/api/konsultasi.ts` | **baru** `/pengelola/konsultasi` (menu Lainnya) | ⬜ |
| PATCH | `/pengelola/konsultasi/:id` | `updateConsultation` | sama | **baru** `/pengelola/konsultasi/:consultationId` | ⬜ |
| POST | `/pengelola/konsultasi/:id/akun` | `createAccountFromConsultation` | sama | tombol "Buat akun wali" di detail | ⬜ |

- **Body:** `submitConsultation({ parentName, whatsapp, email?, studentLevel?, subjects?, district?, message? })` → `201 { id }`. `updateConsultation(id, { status?, note? })`.
- **Respons buat akun:** item konsultasi + `account: { id, username, email }` + `credentialDelivery`.
- **Error:** `429` (pesan FE sendiri); `422` field `email` bila konsultasi belum punya email; `409 duplicate_field`; `409 already_processed` (`details.accountId` → tautan ke Detail Akun).
- **Tipe baru (`types/konsultasi.ts`):** `Consultation = { id, parentName, whatsapp, email, studentLevel, subjects, district, message, status: "baru" | "dihubungi" | "jadi_akun" | "ditutup", note?, accountId?, studentName?, createdAt, updatedAt }`.

### #45 · Usulan jadwal saat tidak ada tutor cocok

| Method | Endpoint | Fungsi FE | File FE | Layar / route | Status |
| --- | --- | --- | --- | --- | --- |
| POST | `/pengelola/pendaftaran/:id/usulan-jadwal` | `proposeSchedule` | `features/pencocokan/api/pencocokan.ts` | item "Usulkan jadwal lain" di Cocokkan Tutor → **baru** `/pengelola/les/pencocokan/:registrationId/usulan-jadwal` | ✅ |
| GET | `/wali/pendaftaran/:id` | `getRegistrationStatus` (+ `scheduleProposal`) | `features/pendaftaran/api/pendaftaran.ts` | kartu usulan di Status Pendaftaran | ✅ |
| POST | `/wali/pendaftaran/:id/usulan-jadwal/terima` | `acceptScheduleProposal` | `features/pendaftaran/api/pendaftaran.ts` | tombol Terima Jadwal di kartu | ✅ |
| POST | `/wali/pendaftaran/:id/usulan-jadwal/tolak` | `declineScheduleProposal` | sama | tombol Tolak + catatan opsional | ✅ |

- **Body:** `proposeSchedule(id, { days: ["Selasa", "Kamis"], startTime: "16.00", note? })` → detail pendaftaran pengelola. `declineScheduleProposal(id, { note? })`. Terima/tolak → detail status pendaftaran wali.
- **Error:** `409 already_processed` (sudah dipasangkan / usulan sudah dijawab); `409 proposal_pending`; `422` field `days`.
- **Tipe (`types/pendaftaran.ts`, `types/verifikasi.ts`):** `ScheduleProposal = { days: string[]; startTime: string; note?: string; status: "menunggu" | "diterima" | "ditolak"; proposedAt: Date; decidedAt?: Date }`; tambahkan `scheduleProposal?` di detail pendaftaran wali dan pengelola.
- **Dikerjakan (tahap 5):** tipe `ScheduleProposal` (+ `decisionNote?`) di `Registration` dan `PengelolaRegistration`. `proposeSchedule` + `proposalConflictMessage` (`proposal_pending`, `already_processed`); `acceptScheduleProposal`, `declineScheduleProposal`, `isProposalAnsweredError`. Layar baru `UsulkanJadwal` (hari, jam mulai 07.00–20.00, catatan maks. 300; menampilkan usulan yang pernah ditolak). Cocokkan Tutor (tanpa kandidat): item "Usulkan jadwal lain", atau "Usulan jadwal menunggu jawaban wali" bila masih menunggu; banner info bila wali menolak; tautan WhatsApp tetap ada sebagai alternatif. Status Pendaftaran wali: kartu usulan (jadwal usulan vs awal, catatan, Tolak dengan catatan opsional · Terima Jadwal dengan dialog konfirmasi), lalu banner hasil setelah dijawab.
- **Uji di browser:** `ila` kirim form kosong → galat hari + jam ✅; kirim Senin & Kamis 16.00 → kembali ke Cocokkan Tutor dengan item "menunggu jawaban wali" ✅. `wahyu.hidayat` buka `/wali/pendaftaran/reg-0112` → dialihkan ke Status Pendaftaran, kartu usulan tampil ✅; Tolak dengan catatan → toast + banner "Anda menolak usulan jadwal" ✅. `ila` → banner "Wali menolak usulan jadwal sebelumnya" + catatan ✅. Terima belum diuji agar hari pendaftaran seed tidak berubah.
- **Celah kontrak BE:** notifikasi usulan untuk wali menuju `/wali/pendaftaran/:id`, sedangkan layar FE ada di `/wali/pendaftaran/status?id=`; FE menambah route pengalih.

### #46 · Koreksi presensi

| Method | Endpoint | Fungsi FE | File FE | Layar / route | Status |
| --- | --- | --- | --- | --- | --- |
| POST | `/tutor/presensi/:id/koreksi` | `submitCorrection` | `features/presensi/api/presensi.ts` | tombol "Ajukan koreksi" di Detail Presensi tutor → **baru** `/tutor/presensi/status/:sessionId/koreksi` | ✅ |
| GET | `/pengelola/koreksi-presensi?status=` | `getCorrections` / `correctionsQuery` | `features/presensi/api/verifikasi-presensi.ts` | daftar "Koreksi dari tutor" di Verifikasi Presensi | ✅ |
| POST | `/pengelola/koreksi-presensi/:id` | `decideCorrection` | sama | **baru** `/pengelola/koreksi-presensi/:correctionId` (tujuan notifikasi) | ✅ |

- **Body:** `submitCorrection(sessionId, { changes: { held?, actualStart?, actualEnd?, studentPresent?, topic?, notes?, cancelReason? }, reason })` → detail sesi tutor. `decideCorrection(id, { decision: "setujui" | "tolak", note? })`.
- **Error:** `409 not_filled`, `409 already_finalized`, `409 correction_pending`, `409 already_processed`; `422` field `changes`.
- **Dikerjakan (tahap 4):** tipe `CorrectionChanges`, `CorrectionSummary`, `AttendanceCorrection`; `record.correction`. Layar `AjukanKoreksi` berisi data presensi saat ini dan hanya mengirim field yang berubah (FE juga menolak bila tidak ada perubahan). Detail Presensi: tombol "Ajukan Koreksi" (bila belum final dan tidak ada yang menunggu) dan kartu "Pengajuan koreksi" (status, perubahan, alasan, catatan pengelola). Pengelola: bagian "Koreksi dari tutor" di Verifikasi Presensi dan layar `TinjauKoreksi` (data lama dicoret vs diajukan, catatan opsional, Tolak · Setujui Koreksi). Kode 409 dipetakan ke pesan lewat `presensiConflictMessage`.
- **Uji di browser:** `budi.santoso` kirim tanpa perubahan → banner "Belum ada perubahan" + galat alasan ✅; ubah materi + alasan → toast, kartu "Menunggu keputusan", tombol Ajukan Koreksi hilang ✅. `ila` → "Koreksi dari tutor · 1" ✅ → Tinjau Koreksi → Tolak dengan catatan → toast "Koreksi ditolak", daftar kosong lagi ✅. Setujui belum diuji agar presensi seed tidak berubah.
- **Celah kontrak BE:** belum ada `GET /pengelola/koreksi-presensi/:id`; layar detail mengambil seluruh daftar lalu memilih berdasarkan ID. Notifikasi keputusan untuk tutor menuju `/tutor/presensi/:id` (layar Isi Presensi), bukan Detail Presensi `/tutor/presensi/status/:id`.
- **Tipe (`types/presensi.ts`):** `AttendanceCorrection = { id, sessionId, tutorId, tutorName, studentName, subject, start, changes, reason, status: "menunggu" | "disetujui" | "ditolak", submittedAt, decidedAt?, note?, current }`; detail sesi + `correction?: { status, changes, reason, submittedAt, decidedAt? }`.

### #47 · Klarifikasi tutor atas keberatan

| Method | Endpoint | Fungsi FE | File FE | Layar / route | Status |
| --- | --- | --- | --- | --- | --- |
| POST | `/tutor/presensi/:id/klarifikasi` | `submitClarification` | `features/presensi/api/presensi.ts` | form klarifikasi di Detail Presensi tutor | ✅ |
| GET | `/pengelola/presensi/:id/keberatan` | `getObjection` (+ `clarification`) | `features/presensi/api/verifikasi-presensi.ts` | "Klarifikasi tutor" di kartu Data dari tutor, Tinjau Keberatan | ✅ |

- **Body:** `submitClarification(sessionId, { message })` → detail sesi tutor.
- **Error:** `409 not_objected`, `409 already_processed`, `409 already_filled`.
- **Tipe:** `clarification?: { message: string; submittedAt: Date }` di detail sesi tutor dan `Objection`.
- **Dikerjakan (tahap 4):** `record.clarification`; `submitClarification`. Detail Presensi: saat keberatan belum diputuskan dan belum ada klarifikasi, kartu "Beri klarifikasi" (maks. 500 karakter, sekali kirim); sesudahnya kartu "Klarifikasi Anda". Tinjau Keberatan menampilkan klarifikasi atau "Tutor belum mengirim klarifikasi."
- **Uji di browser:** belum. Data lokal tidak punya sesi berstatus keberatan, dan membuatnya berarti mengubah presensi seed. Typecheck + lint lolos.

### #48 · Pengguna memperbarui data sendiri

| Method | Endpoint | Fungsi FE | File FE | Layar / route | Status |
| --- | --- | --- | --- | --- | --- |
| PUT | `/wali/akun` | `updateWaliAccount` | `features/akun/api/akun.ts` | **baru** `/wali/akun/ubah` (tautan "Ubah kontak" di Akun wali) | ✅ |
| PUT | `/tutor/akun` | `updateTutorAccount` | sama | **baru** `/tutor/akun/ubah` (tautan "Ubah kontak" di Akun tutor) | ✅ |
| PUT | `/tutor/ketersediaan` | `updateAvailability` | sama | **baru** `/tutor/akun/ketersediaan` | ✅ |

- **Body:** `{ whatsapp?, email? }`; ketersediaan `{ days?, availableFrom?, availableUntil?, subjects?, levels? }` (semua opsional, yang tidak dikirim tetap). Respons: bentuk `GET /wali/akun` / `GET /tutor/akun`.
- **Error:** `409 duplicate_field` (`details.field = "email"`); `409 active_schedule` (`details.schedules: [{ id, day, startTime, endTime, subject, studentName }]`, tampilkan daftar jadwal yang bentrok); `422` field `days` / `availableFrom` / `availableUntil`.

- **Dikerjakan (tahap 2):** layar `UbahKontak` (wali/tutor, WhatsApp + email; 409 `duplicate_field` → galat di field email; 422 → galat per field) dan `UbahKetersediaan` (hari, jam, mapel, jenjang; 409 `active_schedule` → banner + daftar jadwal bentrok). `TutorAccount` + `whatsapp`, `username`, `availability`. Akun tutor kini menampilkan kartu Kontak & login. Sukses → `setQueryData(["akun", peran])`.
- **Uji di browser (`budi.santoso`):** ketersediaan tanpa Senin → banner "Bentrok dengan 1 jadwal les aktif" + daftar jadwal ✅; email milik wali lain → galat di field email ✅; ubah WhatsApp → toast "Kontak diperbarui" dan kembali ke Akun ✅ (nomor dikembalikan ke semula).
- **Celah kontrak BE:** `subject` pada `details.schedules` kosong; FE menyembunyikan bagian yang kosong.

### #49 · Berhenti / cuti les

Terdampak BUG-07.

| Method | Endpoint | Fungsi FE | File FE | Layar / route | Status |
| --- | --- | --- | --- | --- | --- |
| POST | `/wali/jadwal/:routineId/berhenti` | `submitStopRequest` | `features/jadwal/api/jadwal.ts` | tautan "Berhenti atau cuti les" di Detail Jadwal wali → **baru** `/wali/jadwal/:routineId/berhenti` | ✅ |
| GET | `/pengelola/pengajuan-berhenti?status=` | `getStopRequests` / `stopRequestsQuery` | `features/jadwal-les/api/jadwal-les.ts` | bagian "Pengajuan berhenti / cuti" di tab Jadwal (Les pengelola) | ✅ |
| POST | `/pengelola/pengajuan-berhenti/:id` | `decideStopRequest` | sama | **baru** `/pengelola/pengajuan-berhenti/:requestId` (sama dengan tujuan notifikasi BE) | ✅ |

- **Body:** `submitStopRequest(routineId, { type: "berhenti" | "cuti", effectiveFrom: "2027-01-01", until?: string | null, reason })`; `decideStopRequest(id, { decision: "setujui" | "tolak", note? })`.
- **Error:** `409 request_pending` (`details.requestId`), `409 already_processed`; `422` field `effectiveFrom` / `until`.
- **Tipe baru (`types/jadwal-les.ts`):** `StopRequest = { id, studentId, studentName, tutorName, pairId, type, effectiveFrom, until, reason, status: "menunggu" | "disetujui" | "ditolak", submittedAt, decidedAt?, note? }`.
- **Dikerjakan (tahap 5):** tipe `StopRequest`, `StopRequestInput`, `StopDecision`. Wali: `submitStopRequest` (tanggal dikirim `YYYY-MM-DD`; `until` hanya untuk cuti), `isStopRequestPendingError`, `isRoutineInactiveError`; layar baru `AjukanBerhenti` (jenis berhenti/cuti, tanggal berlaku mulai hari ini, tanggal selesai untuk cuti, alasan wajib maks. 500, ringkasan dampak). 409 `request_pending` → banner dan tombol kirim dikunci; 409 `already_processed` → toast lalu kembali; 422 → galat per field. Pengelola: `getStopRequests` / `stopRequestsQuery`, `decideStopRequest`, `stopPeriod`; bagian "Pengajuan berhenti / cuti" di tab Jadwal (ikut dihitung di counter tab); layar baru `TinjauBerhenti` (ringkasan, kartu Pengajuan, banner dampak persetujuan, catatan opsional, Tolak · Setujui dengan dialog konfirmasi).
- **BUG-07 di FE:** bila jenisnya berhenti dan tanggal berlaku masih nanti, banner dampak berubah menjadi peringatan bahwa les langsung ditandai selesai begitu disetujui.
- **Uji di browser:** `sari.wulandari` kirim form kosong → galat jenis, tanggal, alasan ✅; tanggal sebelum hari ini tidak bisa dipilih ✅; berhenti IPA mulai 31 Des 2026 → toast, kembali ke Detail Jadwal ✅; ajukan lagi di jadwal Matematika (pasangan sama) → banner "Masih ada pengajuan yang menunggu" ✅. `ila` → tab Jadwal menampilkan pengajuan (counter +1) ✅ → Tinjau → peringatan BUG-07 tampil ✅, dialog Setujui terbuka lalu dibatalkan ✅ → Tolak dengan catatan → toast, kembali ke tab Jadwal, counter turun ✅. Setujui dan cuti belum diuji agar pasangan seed tidak berubah.
- **Celah kontrak BE:** belum ada `GET /pengelola/pengajuan-berhenti/:id` (layar detail memilih dari daftar). Wali tidak punya cara melihat pengajuan berhenti/cuti miliknya: `GET /wali/jadwal/:id` tidak menyertakannya, jadi status menunggu baru diketahui lewat 409 saat mengajukan ulang. Notifikasi keputusan untuk wali menuju `/wali/jadwal` (daftar), bukan detail.
- **Lanjutan (status untuk wali, Figma Changelog grup 16):** wali kini punya tempat melihat pengajuannya. Bagian "Pengajuan" di tab Jadwal memuat pengajuan berhenti/cuti (menunggu, atau diputuskan ≤ 14 hari lalu); Detail Jadwal menampilkan banner "Pengajuan … sedang ditinjau" + "Lihat pengajuan"; layar baru `DetailBerhenti` di `/wali/jadwal/berhenti/:requestId` (Ringkasan, Alasan, Progres, banner keputusan + catatan Pengelola). Form Berhenti/Cuti: banner 409 `request_pending` kini bertautan ke pengajuan itu (`details.requestId`). **FE dibuat terhadap kontrak usulan di bawah; selama BE belum menyediakannya, daftar dianggap kosong dan layar detail menampilkan galat BE.**
- **Permintaan ke BE (kontrak usulan):**

| Method | Endpoint | Respons | Catatan |
| --- | --- | --- | --- |
| GET | `/wali/pengajuan-berhenti?siswa=:studentId` | `WaliStopRequest[]`, terbaru dulu | hanya milik wali yang login |
| GET | `/wali/pengajuan-berhenti/:id` | `WaliStopRequest` | 404 bila bukan milik wali |

  `WaliStopRequest = { id, pairId, studentId, studentName, tutorName, type, effectiveFrom, until, reason, status, submittedAt, decidedAt?, note?, routines: [{ id, subject, weekday, startTime, durationMinutes }] }` (`routines` = semua jadwal rutin pasangan les, `id` sama dengan `routineId` di `GET /wali/jadwal`). Notifikasi keputusan untuk wali sebaiknya menuju `/wali/jadwal/berhenti/:id`, bukan `/wali/jadwal`.

### #50 · Honor tutor

Terdampak BUG-10.

| Method | Endpoint | Fungsi FE | File FE | Layar / route | Status |
| --- | --- | --- | --- | --- | --- |
| GET | `/tutor/honor` | `getTutorHonors` / `tutorHonorsQuery` | **baru** `features/keuangan/api/honor-tutor.ts` | **baru** `/tutor/honor` (menu Akun tutor) | ✅ |
| GET | `/tutor/honor/:bulan` | `getTutorHonor` / `tutorHonorQuery` | sama | **baru** `/tutor/honor/:month` (pakai ulang komponen Rincian Honor) | ✅ |
| POST | `/tutor/honor/:bulan/konfirmasi` | `confirmTutorHonor` | sama | form konfirmasi di rincian | ✅ |
| GET | `/pengelola/honor/:bulan/:tutorId` | `getHonorDetail` (+ `confirmation`) | `features/keuangan/api/honor.ts` | status konfirmasi di Rincian Honor pengelola | ✅ |

- **Respons daftar:** `[{ month, total, paidAmount, status: "belum_bayar" | "sebagian" | "lunas", sessions, confirmedAt }]`. Rincian: bentuk `HonorDetail` + `confirmation: { received, note?, confirmedAt } | null`.
- **Body:** `confirmTutorHonor(month, { received: boolean, note? })` (`note` wajib bila `received = false`).
- **Error:** `404` (honor bulan itu belum dihitung → tampilan kosong); `409 not_paid`; `422` field `note`.
- **Tipe (`types/keuangan.ts`):** `TutorHonorSummary`; `HonorDetail` + `confirmation`.
- **Dikerjakan (tahap 4):** `features/keuangan/api/honor-tutor.ts` (`getTutorHonors`, `getTutorHonor`, `confirmTutorHonor`, `isNotPaidError`). Layar baru `HonorTutor` (`/tutor/honor`, tautan "Honor per bulan" di Akun tutor): bulan, sesi, total, status, lencana "Perlu konfirmasi" bila sudah dibayar tetapi belum dikonfirmasi. `RincianHonor` menerima `perspective="tutor"` (tanpa Catat Pembayaran, kembali ke Honor). Kartu konfirmasi: tutor memilih "Sudah Diterima" (dialog konfirmasi) atau "Ada Selisih" (catatan wajib); pengelola melihat status konfirmasi, atau teks "Tutor belum mengonfirmasi". `month` "YYYY-MM" dari BE kini diubah ke `Date` di `withProofUrls`. Jenis notifikasi pengelola `honor` (ikon `HandCoinsIcon`) dan route pengalih untuk BUG-10.
- **Uji di browser:** `budi.santoso` → daftar Oktober 2026 "Perlu konfirmasi" ✅ → rincian; "Ada Selisih" tanpa catatan → galat field ✅; "Sudah Diterima" → dialog → lencana "Sudah diterima" + waktu ✅. `ila` → `/pengelola/honor/2026-10/tt-budi` dialihkan ke Rincian Honor, kartu "Konfirmasi tutor: Sudah diterima" ✅. Laporan selisih ke BE belum dikirim agar tidak membuat notifikasi pengelola tambahan.
- **Catatan data:** rincian Oktober menulis "Dari 13 presensi terverifikasi final" (`sessions` di rekap) tetapi `sessionList` berisi 15 sesi final. Kemungkinan rekap dihitung sebelum 2 sesi difinalkan; perlu dicek BE apakah rekap seharusnya dihitung ulang.

### #51 · Realtime (SSE)

| Method | Endpoint | Fungsi FE | File FE | Layar / route | Status |
| --- | --- | --- | --- | --- | --- |
| GET | `/events` | `openEventStream` | **baru** `src/lib/api/events.ts` | dipakai `features/notifikasi/components/notification-watcher.tsx` | ✅ |

- **Cara sambung:** `fetch` dengan header `Authorization: Bearer` dan `Accept: text/event-stream`, baca `response.body` per baris (bukan `EventSource`). Sambung ulang dengan backoff bila putus; berhenti dan kembali ke polling bila `401`.
- **Event:** `notification` → jalankan langkah yang sama dengan polling (toast + invalidate). `invalidate` (`data.scope`, mis. `"jadwal"`) → invalidate `queryKey` yang cocok. Baris `: ping` diabaikan.
- **Polling:** `POLL_MS` di `notification-watcher.tsx:34` diperlambat (mis. 5 menit) selama stream tersambung.
- **Catatan:** event dari `notifyRole` (semua notifikasi pengelola) belum membawa `id`; deduplikasi toast pakai `kind + title + createdAt`.
- **Dikerjakan (tahap 3):** `openEventStream({ onEvent, onStatusChange })` di `lib/api/events.ts` (parser SSE dari `fetch`, sambung ulang dengan backoff 1–30 dtk, berhenti saat `401` atau tanpa token). `NotificationWatcher` membuka stream sekali per peran. Event `notification` memicu ambil ulang daftar notifikasi, jadi toast dan deduplikasi tetap per `id` lewat jalur polling (tidak perlu dedup `kind + title + createdAt`). `invalidate` → `invalidateQueries({ queryKey: [scope] })`. Polling 30 dtk baru diperlambat ke 5 menit setelah stream benar-benar mengantar event, dan kembali 30 dtk saat stream putus. Jadi selama BUG-12 belum diperbaiki, notifikasi tidak lebih lambat dari sebelumnya.
- **Uji di browser (`ila`):** `GET /events` tersambung (200, satu stream per tab) ✅. Parser diuji dengan stream tiruan (chunk terpotong, CRLF, baris `: ping`) → dua event terbaca benar ✅. **Event asli dari BE tidak pernah datang** karena BUG-12; notifikasi tetap muncul lewat polling.

### #52 · Foto profil

| Method | Endpoint | Fungsi FE | File FE | Layar / route | Status |
| --- | --- | --- | --- | --- | --- |
| PUT | `/auth/me/foto` | `uploadAvatar` | **baru** `features/akun/api/foto.ts` | avatar di Akun wali/tutor/pengelola → "Tambah/Ganti foto" | ✅ |
| DELETE | `/auth/me/foto` | `deleteAvatar` | sama | "Hapus foto" | ✅ |
| PUT | `/pengelola/tutor/:id/foto` | `uploadTutorPhoto` | `features/data-master/api/data-master.ts` | Profil Tutor (avatar) | ✅ |

- **Body:** multipart, field `file` (JPG/PNG/WebP, maks. 2 MB; validasi juga di FE). Respons `{ avatarUrl }`; DELETE → `204`.
- **Error:** `400` file kosong; `422` format/ukuran.
- **Tipe:** `avatarUrl: string | null` pada `SessionUser`, akun wali/tutor/pengelola, objek `tutor` (dashboard, jadwal, data master, pencocokan, penawaran), `student`/`parent` di sesi tutor, dan item Manajemen Akun.
- **Komponen:** `components/ui/avatar.tsx` menampilkan `resolveFileUrl(avatarUrl)` bila ada, selain itu tetap inisial. Setelah unggah, invalidate `["auth", "me"]` dan query akun.
- **Dikerjakan (tahap 2) · tampilan foto:** `InitialsAvatar` (`features/dashboard/components/initials-avatar.tsx`) menerima `src` dan kembali ke inisial bila foto gagal dimuat. `avatarUrl` ditambahkan ke `AuthUser` (login & `/auth/me`), `WaliAccount`, `TutorAccount`, `PengelolaMenu`, `Person` (dashboard), tutor di sesi absensi, dan `Tutor` (Data Master). Foto dipakai di kartu Akun ketiga peran, Beranda wali (tutor), Beranda tutor (wali), Beri Ulasan, dan Profil Tutor.
- **Dikerjakan (tahap 2) · ganti/hapus foto sendiri:** komponen `ProfilePhotoButton` / `OwnProfilePhoto` (`features/akun/components/profile-photo.tsx`) di kartu Akun wali, tutor, dan Lainnya pengelola. Avatar bisa diketuk → menu "Tambah/Ganti foto" · "Hapus foto" (dengan konfirmasi). Validasi lokal JPG/PNG/WebP ≤ 2 MB, pratinjau + progres persen selama unggah, lalu invalidate `["akun"]`, `["auth","me"]`, `["dashboard"]`.
- **Uji di browser (`sari.wulandari`):** unggah PNG → toast "Foto profil diperbarui" dan foto dari `/uploads/…` tampil ✅; file PDF → "Gunakan foto berformat JPG, PNG, atau WebP." tanpa request ke BE ✅; Hapus foto → konfirmasi → kembali ke inisial ✅.
- **Dikerjakan (tahap 2) · foto tutor oleh pengelola:** `uploadTutorPhoto` memakai helper unggahan yang sama (`putAvatar`). Avatar di Profil Tutor (`/pengelola/tutor/:tutorId`) memakai `ProfilePhotoButton` tanpa opsi hapus (BE belum punya endpoint hapus foto tutor untuk pengelola), lalu invalidate `["data-master","tutor"]`.
- **Uji di browser (`ila`):** unggah PNG untuk `tt-budi` → foto dari `/uploads/…` tampil di Profil Tutor ✅.
- **Celah kontrak BE:** `avatarUrl` belum dikirim di `GET /pengelola/tutor` (daftar), `GET /pengelola/akun` dan `/:id`, `GET /pengelola/pencocokan/:id`, serta daftar jadwal tutor. Di objek tutor/wali/siswa BE hanya mengirimnya bila foto ada (field tidak muncul bila `null`). Layar yang memakai endpoint tersebut tetap menampilkan inisial.

### #53 · Notifikasi baru untuk pengelola

| Method | Endpoint | Fungsi FE | File FE | Layar / route | Status |
| --- | --- | --- | --- | --- | --- |
| GET | `/pengelola/notifikasi` | `getPengelolaNotifications` (jenis baru) | `features/notifikasi/api/notifikasi-pengelola.ts` | Notifikasi pengelola | ✅ |

- **Tipe (`types/notifikasi.ts`):** `PengelolaNotificationKind` + `"tagihan" | "presensi" | "ulasan" | "akun"`; ikon untuk masing-masing (sementara jatuh ke ikon lonceng).
- **Catatan:** BE bisa mengirim ringkasan yang sama beberapa kali sehari (BUG-08).
- **Dikerjakan (tahap 2):** empat jenis baru di `PengelolaNotificationKind` dengan ikon sendiri di `notifikasi-pengelola.tsx`: `tagihan` → `ReceiptIcon`, `presensi` → `ClipboardCheckIcon`, `ulasan` → `StarIcon`, `akun` → `UserCogIcon`.
- **Uji di browser (`ila`):** notifikasi "4 presensi belum diisi tutor", "11 presensi siap difinalisasi" (presensi), dan "2 tagihan lewat jatuh tempo" (tagihan) tampil dengan ikonnya ✅.

### #54 · Detail riwayat pembayaran wali

FE sudah siap (layar `tagihan/pembayaran/:trxId`, tipe `Payment` dengan `number`, `studentName`, `paidAt`, `source`, `balanceAfter`).

| Method | Endpoint | Fungsi FE | File FE | Layar / route | Status |
| --- | --- | --- | --- | --- | --- |
| GET | `/wali/pembayaran` | `getPayments` | `features/tagihan/api/tagihan.ts` | tab Riwayat Pembayaran (nama siswa) | ✅ |
| GET | `/wali/pembayaran/:trxId` | `getPaymentResult` | sama | `/wali/tagihan/pembayaran/:trxId` (`pages/tagihan/detail-pembayaran`) | ✅ |
| GET | `/wali/pembayaran/:trxId/kuitansi` | `getPaymentReceipt` | sama | tombol "Unduh Kuitansi" di Detail Pembayaran | ✅ |

- **Respons kuitansi:** `{ name, size, url }` (sama dengan `POST /pengelola/laporan-keuangan/unduh`); buka `resolveFileUrl(url)`. Tipe `ReceiptFile` di `types/tagihan.ts`.
- **Dikerjakan (tahap 1):** tombol Unduh Kuitansi di bilah aksi (hanya transaksi `berhasil`), toast + "Coba lagi" bila gagal. BE membuat file PDF baru di setiap permintaan, jadi kuitansi hanya diminta saat tombol ditekan.
- **Uji di browser (`sari.wulandari`, `TRX-20261128-8843`):** field #54 dari BE tampil (nomor, dicatat oleh, sisa setelah transaksi, nama siswa) ✅; Unduh Kuitansi → `GET …/kuitansi` 200 dan PDF terunduh ✅. Pembayaran manual dari pengelola (`source: "pengelola"`, `proof`) belum diuji karena seed tidak punya transaksi manual untuk wali ini.

## 4. Tujuan notifikasi baru (`to`) ↔ route FE

Notifikasi yang dibuat BE fase 6 dan route FE tujuannya. Route bertanda ⬜ perlu dibuat bersama layar terkait; ❌ berarti BE perlu mengubah path.

| Penerima | `to` dari BE | Route FE | Status |
| --- | --- | --- | --- |
| Tutor | `/tutor/penawaran/:id` | `tutor/penawaran/:offerId` | ✅ |
| Tutor | `/tutor/penawaran` | `tutor/penawaran` | ✅ |
| Tutor | `/tutor/presensi/:sessionId` (keputusan koreksi) | `tutor/presensi/:sessionId` membuka **Isi Presensi**; lebih tepat `tutor/presensi/status/:sessionId` | ❌ minta BE ubah ke `/tutor/presensi/status/:sessionId` |
| Tutor | `/tutor/jadwal` | tab Jadwal | ✅ |
| Wali | `/wali/tagihan/:billId` | `wali/tagihan/:billId` | ✅ |
| Wali | `/wali/absensi/:sessionId` | `wali/absensi/:sessionId` | ✅ |
| Wali | `/wali/jadwal` | tab Jadwal | ✅ |
| Wali | `/wali/jadwal` (keputusan berhenti/cuti) | tab Jadwal; detail ada di `wali/jadwal/berhenti/:requestId` | ❌ minta BE ubah ke `/wali/jadwal/berhenti/:id` |
| Wali | `/wali/pendaftaran/status` | `wali/pendaftaran/status` | ✅ |
| Wali | `/wali/pendaftaran/:id` (usulan jadwal) | wali memakai `wali/pendaftaran/status?id=`; FE menambah route pengalih (tahap 5) | ❌ minta BE ubah ke `/wali/pendaftaran/status?id=:id` |
| Pengelola | `/pengelola/les/penawaran/:offerId` | `pengelola/les/penawaran/:offerId` | ✅ |
| Pengelola | `/pengelola/pendaftaran/:id` | `pengelola/pendaftaran/:registrationId` | ✅ |
| Pengelola | `/pengelola/pendaftaran` | tab Pendaftaran | ✅ |
| Pengelola | `/pengelola/presensi` | `pengelola/presensi` | ✅ |
| Pengelola | `/pengelola/presensi/keberatan/:sessionId` | `pengelola/presensi/keberatan/:sessionId` | ✅ |
| Pengelola | `/pengelola/laporan-keuangan/tagihan` | `pengelola/laporan-keuangan/tagihan` | ✅ |
| Pengelola | `/pengelola/laporan-keuangan/tagihan/:billId` | `pengelola/laporan-keuangan/tagihan/:billId` | ✅ |
| Pengelola | `/pengelola/tutor/:tutorId` | `pengelola/tutor/:tutorId` | ✅ |
| Pengelola | `/pengelola/honor/:bulan/:tutorId` | `pengelola/keuangan/honor/:month/:tutorId` | ❌ BUG-10 |
| Pengelola | `/pengelola/konsultasi/:id` | **baru** `pengelola/konsultasi/:consultationId` | ⬜ |
| Pengelola | `/pengelola/koreksi-presensi/:id` | `pengelola/koreksi-presensi/:correctionId` (tahap 4) | ✅ |
| Pengelola | `/pengelola/pengajuan-berhenti/:id` | `pengelola/pengajuan-berhenti/:requestId` (tahap 5, FE mengikuti path BE) | ✅ |

## 5. Kode error baru untuk `@/lib/api`

| Kode | HTTP | Endpoint | `details` |
| --- | --- | --- | --- |
| `invalid_password` | 400 | `POST /auth/ganti-password` | - |
| `already_generated` | 409 | `POST /pengelola/tagihan/terbitkan` | `month`, `skipped` |
| `proposal_pending` | 409 | `POST /pengelola/pendaftaran/:id/usulan-jadwal` | - |
| `not_filled` | 409 | `POST /tutor/presensi/:id/koreksi` | - |
| `already_finalized` | 409 | `POST /tutor/presensi/:id/koreksi`, `POST /pengelola/koreksi-presensi/:id` | - |
| `correction_pending` | 409 | `POST /tutor/presensi/:id/koreksi` | - |
| `not_objected` | 409 | `POST /tutor/presensi/:id/klarifikasi` | - |
| `request_pending` | 409 | `POST /wali/jadwal/:routineId/berhenti` | `requestId` |
| `not_paid` | 409 | `POST /tutor/honor/:bulan/konfirmasi` | - |
| `already_answered` | 409 | `POST /tutor/penawaran/:id/terima`, `/tolak` | - |
| `duplicate_field` | 409 | `PUT /wali/akun`, `PUT /tutor/akun`, `POST /pengelola/konsultasi/:id/akun` | `field` |
| `active_schedule` | 409 | `PUT /tutor/ketersediaan` | `schedules[]` (objek, bukan angka seperti di endpoint pengelola) |
| `already_processed` | 409 | usulan jadwal, berhenti/cuti, koreksi, klarifikasi, konsultasi → akun | konsultasi: `accountId` |

Perhatikan `active_schedule`: di `PATCH /pengelola/*/status` `details.schedules` berisi **angka**, sedangkan di `PUT /tutor/ketersediaan` berisi **daftar objek**. Helper FE perlu menangani keduanya.
