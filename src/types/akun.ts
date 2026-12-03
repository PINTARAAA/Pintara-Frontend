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
  teaching: {
    subjects: string[]
    levels: string
    availability: string
    rate: number
  }
  lbbContact: LbbContact
  appVersion: string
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
