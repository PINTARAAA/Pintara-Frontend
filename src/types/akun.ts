export type LbbContact = { name: string; whatsapp: string; display: string }

export type WaliAccount = {
  name: string
  initials: string
  role: string
  email: string
  /* Foto profil (temuan #52); null = tampilkan inisial */
  avatarUrl: string | null
  whatsapp: string
  username: string
  students: { id: string; name: string; grade: string; subjects: string[] }[]
  lbbContact: LbbContact
  appVersion: string
}

export type TutorAccount = {
  name: string
  initials: string
  role: string
  email: string
  avatarUrl: string | null
  /* Kontak & ketersediaan yang bisa diubah tutor sendiri (temuan #48) */
  whatsapp: string
  username: string
  availability: TutorAvailability
  teaching: {
    subjects: string[]
    levels: string
    availability: string
    rate: number
  }
  lbbContact: LbbContact
  appVersion: string
}

/* Isian mentah ketersediaan tutor; jam "HH.MM" */
export type TutorAvailability = {
  days: string[]
  availableFrom: string
  availableUntil: string
  subjects: string[]
  levels: string[]
}

/* Kontak yang bisa diubah wali/tutor sendiri (PUT /wali/akun, /tutor/akun) */
export type AccountContactInput = { whatsapp: string; email: string }

/* Jadwal aktif yang bentrok dengan ketersediaan baru (409 active_schedule) */
export type ScheduleConflict = {
  id: string
  day: string
  startTime: string
  endTime: string
  subject: string
  studentName: string
}

export type PengelolaMenu = {
  name: string
  initials: string
  role: string
  email: string
  avatarUrl: string | null
  tutors: { total: number; active: number }
  students: { total: number; active: number }
  failedNotifications: number
}
