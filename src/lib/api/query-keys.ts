import type { QueryKey } from "@tanstack/react-query"
import { format, startOfMonth } from "date-fns"

import type { MasterFilter, Level } from "@/types/data-master"
import type { StopRequestStatus } from "@/types/jadwal-les"
import type { AccountRole } from "@/types/manajemen-akun"
import type { CorrectionStatus } from "@/types/presensi"
import type { RecapFilter } from "@/types/rekap-les"
import type { LogFilter } from "@/types/riwayat-notifikasi"
import type { RegistrationStatus } from "@/types/verifikasi"

const monthKey = (month?: Date) =>
  month ? format(startOfMonth(month), "yyyy-MM") : "now"

const absensi = ["absensi"] as QueryKey
const akun = ["akun"] as QueryKey
const auth = ["auth"] as QueryKey
const dashboard = ["dashboard"] as QueryKey
const dataMaster = ["data-master"] as QueryKey
const dataMasterTutor = [...dataMaster, "tutor"] as QueryKey
const dataMasterSiswa = [...dataMaster, "siswa"] as QueryKey
const jadwal = ["jadwal"] as QueryKey
const jadwalLes = ["jadwal-les"] as QueryKey
const jadwalLesBerhenti = [...jadwalLes, "berhenti"] as QueryKey
const honor = ["honor"] as QueryKey
const honorTutor = [...honor, "tutor"] as QueryKey
const laporanKeuangan = ["laporan-keuangan"] as QueryKey
const konsultasi = ["konsultasi"] as QueryKey
const manajemenAkun = ["manajemen-akun"] as QueryKey
const masterData = ["master-data"] as QueryKey
const notifikasi = ["notifikasi"] as QueryKey
const penawaran = ["penawaran"] as QueryKey
const penawaranTutor = [...penawaran, "tutor"] as QueryKey
const pencocokan = ["pencocokan"] as QueryKey
const pendaftaran = ["pendaftaran"] as QueryKey
const pendaftaranStatus = [...pendaftaran, "status"] as QueryKey
const pengaturanNotifikasi = ["pengaturan-notifikasi"] as QueryKey
const presensi = ["presensi"] as QueryKey
const presensiStatus = [...presensi, "status"] as QueryKey
const presensiKoreksi = [...presensi, "koreksi"] as QueryKey
const rekapLes = ["rekap-les"] as QueryKey
const riwayatNotifikasi = ["riwayat-notifikasi"] as QueryKey
const tagihan = ["tagihan"] as QueryKey
const verifikasi = ["verifikasi"] as QueryKey
const verifikasiDaftar = [...verifikasi, "daftar"] as QueryKey

/**
 * Satu-satunya sumber query key TanStack Query. Properti berupa array adalah
 * prefix untuk invalidasi; fungsi menghasilkan key lengkap untuk satu query.
 */
export const queryKeys = {
  absensi: {
    all: absensi,
    list: [...absensi, "daftar"] as QueryKey,
    lessonHistory: (studentId?: string, month?: Date) =>
      [
        ...absensi,
        "riwayat-les",
        studentId ?? "default",
        month?.getTime() ?? "now",
      ] as QueryKey,
    session: (id: string) => [...absensi, "sesi", id] as QueryKey,
  },
  akun: {
    all: akun,
    wali: [...akun, "wali"] as QueryKey,
    tutor: [...akun, "tutor"] as QueryKey,
    pengelola: [...akun, "pengelola"] as QueryKey,
  },
  auth: {
    me: [...auth, "me"] as QueryKey,
  },
  dashboard: {
    all: dashboard,
    pengelola: [...dashboard, "pengelola"] as QueryKey,
    tutor: [...dashboard, "tutor"] as QueryKey,
    wali: (studentId?: string) =>
      [...dashboard, "wali", studentId ?? "default"] as QueryKey,
  },
  dataMaster: {
    tutorAll: dataMasterTutor,
    studentAll: dataMasterSiswa,
    tutors: (filter: MasterFilter) =>
      [...dataMasterTutor, "daftar", filter] as QueryKey,
    tutor: (id: string) => [...dataMasterTutor, "detail", id] as QueryKey,
    students: (filter: MasterFilter) =>
      [...dataMasterSiswa, "daftar", filter] as QueryKey,
    student: (id: string) => [...dataMasterSiswa, "detail", id] as QueryKey,
  },
  masterData: {
    all: masterData,
    subjects: [...masterData, "mata-pelajaran"] as QueryKey,
    allSubjects: [...masterData, "mata-pelajaran", "semua"] as QueryKey,
    sessionTypes: [...masterData, "jenis-sesi"] as QueryKey,
    allSessionTypes: [...masterData, "jenis-sesi", "semua"] as QueryKey,
  },
  jadwal: {
    all: jadwal,
    wali: (studentId?: string) =>
      [...jadwal, "wali", studentId ?? "default"] as QueryKey,
    routine: (id: string) => [...jadwal, "rutin", id] as QueryKey,
    changeRequest: (id: string) => [...jadwal, "pengajuan", id] as QueryKey,
    stopRequests: (studentId: string) =>
      [...jadwal, "berhenti", "siswa", studentId] as QueryKey,
    stopRequest: (id: string) => [...jadwal, "berhenti", id] as QueryKey,
    tutor: (week: number) => [...jadwal, "tutor", week] as QueryKey,
    tutorSession: (id: string) => [...jadwal, "tutor", "sesi", id] as QueryKey,
    tutorChangeRequest: (id: string) =>
      [...jadwal, "tutor", "pengajuan", id] as QueryKey,
  },
  jadwalLes: {
    all: jadwalLes,
    board: [...jadwalLes, "papan"] as QueryKey,
    draft: (offerId: string) => [...jadwalLes, "draf", offerId] as QueryKey,
    pair: (pairId: string) => [...jadwalLes, "pasangan", pairId] as QueryKey,
    changeReview: (requestId: string) =>
      [...jadwalLes, "pengajuan", requestId] as QueryKey,
    stopRequestAll: jadwalLesBerhenti,
    stopRequests: (status?: StopRequestStatus) =>
      [...jadwalLesBerhenti, status ?? "semua"] as QueryKey,
    stopRequest: (id: string) =>
      [...jadwalLesBerhenti, "detail", id] as QueryKey,
  },
  honor: {
    all: honor,
    recap: (month?: Date) => [...honor, "rekap", monthKey(month)] as QueryKey,
    detail: (monthParam: string, tutorId: string) =>
      [...honor, "rincian", monthParam, tutorId] as QueryKey,
    tutorList: [...honorTutor, "daftar"] as QueryKey,
    tutorDetail: (monthParam: string) =>
      [...honorTutor, "rincian", monthParam] as QueryKey,
  },
  laporanKeuangan: {
    all: laporanKeuangan,
    summary: (month?: Date) =>
      [...laporanKeuangan, "ringkasan", monthKey(month)] as QueryKey,
    bills: (month?: Date) =>
      [...laporanKeuangan, "tagihan", monthKey(month)] as QueryKey,
    bill: (id: string) =>
      [...laporanKeuangan, "tagihan-detail", id] as QueryKey,
  },
  konsultasi: {
    all: konsultasi,
    list: [...konsultasi, "daftar"] as QueryKey,
  },
  manajemenAkun: {
    all: manajemenAkun,
    list: (role: AccountRole, query: string) =>
      [...manajemenAkun, "daftar", role, query.trim()] as QueryKey,
    detail: (id: string) => [...manajemenAkun, "detail", id] as QueryKey,
    linkableStudents: [...manajemenAkun, "siswa"] as QueryKey,
  },
  notifikasi: {
    all: notifikasi,
    wali: notifikasi,
    tutor: [...notifikasi, "tutor"] as QueryKey,
    pengelola: [...notifikasi, "pengelola"] as QueryKey,
  },
  penawaran: {
    all: penawaran,
    list: [...penawaran, "daftar"] as QueryKey,
    draft: (registrationId: string) =>
      [...penawaran, "draf", registrationId] as QueryKey,
    detail: (id: string) => [...penawaran, "detail", id] as QueryKey,
    tutorAll: penawaranTutor,
    tutorList: [...penawaranTutor, "daftar"] as QueryKey,
    tutorDetail: (id: string) => [...penawaranTutor, "detail", id] as QueryKey,
  },
  pencocokan: {
    all: pencocokan,
    queue: [...pencocokan, "antrean"] as QueryKey,
    candidates: (id: string) => [...pencocokan, "kandidat", id] as QueryKey,
  },
  pendaftaran: {
    all: pendaftaran,
    defaults: [...pendaftaran, "defaults"] as QueryKey,
    statusAll: pendaftaranStatus,
    status: (id?: string) =>
      [...pendaftaranStatus, id ?? "terbaru"] as QueryKey,
    ongoing: [...pendaftaranStatus, "berjalan"] as QueryKey,
    rejected: [...pendaftaranStatus, "ditolak"] as QueryKey,
  },
  pengaturanNotifikasi: {
    all: pengaturanNotifikasi,
    list: pengaturanNotifikasi,
    detail: (id: string) => [...pengaturanNotifikasi, id] as QueryKey,
  },
  presensi: {
    all: presensi,
    list: [...presensi, "daftar"] as QueryKey,
    statusAll: presensiStatus,
    status: (month?: Date) =>
      [...presensiStatus, month?.getTime() ?? "now"] as QueryKey,
    history: (month?: Date, student?: string | null) =>
      [
        ...presensi,
        "riwayat",
        month?.getTime() ?? "now",
        student ?? "semua",
      ] as QueryKey,
    session: (id: string) => [...presensi, "sesi", id] as QueryKey,
    finalOverview: (month?: Date) =>
      [
        ...presensi,
        "final",
        month ? startOfMonth(month).getTime() : "now",
      ] as QueryKey,
    objection: (sessionId: string) =>
      [...presensi, "keberatan", sessionId] as QueryKey,
    correctionAll: presensiKoreksi,
    corrections: (status?: CorrectionStatus) =>
      [...presensiKoreksi, status ?? "semua"] as QueryKey,
    correction: (id: string) => [...presensiKoreksi, "detail", id] as QueryKey,
  },
  rekapLes: {
    list: (filter: RecapFilter) =>
      [
        ...rekapLes,
        filter.month ? format(filter.month, "yyyy-MM") : "now",
        filter.tutorId ?? "",
        filter.studentId ?? "",
      ] as QueryKey,
  },
  riwayatNotifikasi: {
    all: riwayatNotifikasi,
    list: (filter: LogFilter) =>
      [...riwayatNotifikasi, "daftar", filter] as QueryKey,
    detail: (id: string) => [...riwayatNotifikasi, "detail", id] as QueryKey,
  },
  tagihan: {
    all: tagihan,
    list: [...tagihan, "daftar"] as QueryKey,
    payments: [...tagihan, "pembayaran"] as QueryKey,
    detail: (id: string) => [...tagihan, "detail", id] as QueryKey,
    paymentResult: (trxId: string) => [...tagihan, "hasil", trxId] as QueryKey,
  },
  verifikasi: {
    all: verifikasi,
    listAll: verifikasiDaftar,
    list: (filter: {
      status?: RegistrationStatus
      query?: string
      level?: Level
    }) =>
      [
        ...verifikasiDaftar,
        filter.status ?? "semua",
        filter.query ?? "",
        filter.level ?? "semua",
      ] as QueryKey,
    detail: (id: string) => [...verifikasi, "detail", id] as QueryKey,
  },
}
