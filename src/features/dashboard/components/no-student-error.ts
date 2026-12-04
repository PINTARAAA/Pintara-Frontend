import { isApiError } from "@/lib/api"

/*
 * Wali tanpa anak terdaftar (sementara untuk BUG-18). BE membalas
 * `404 Siswa tidak ditemukan` di /wali/dashboard, /wali/jadwal, dan
 * /wali/riwayat-les bila wali belum punya siswa, padahal seharusnya `200`
 * dengan `students: []`. Selama BE belum memperbaikinya, 404 untuk
 * permintaan TANPA `studentId` dibaca sebagai "belum ada anak". 404 untuk
 * `studentId` yang dikirim (anak bukan milik wali) tetap tampil sebagai
 * error biasa.
 */
export const isNoStudentError = (
  error: unknown,
  requestedStudentId: string | undefined
) =>
  !requestedStudentId && isApiError(error) && error.code === "not_found"
