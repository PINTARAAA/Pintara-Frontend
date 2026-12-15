export type LbbContact = { name: string; whatsapp: string; display: string }

export type WaliAccount = {
  name: string
  initials: string
  role: string
  email: string
  avatarUrl: string | null
  whatsapp: string
  username: string
  address: string
  district: string
  city: string
  lat: number | null
  lng: number | null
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
  whatsapp: string
  username: string
  address: string
  district: string
  city: string
  lat: number | null
  lng: number | null
  availability: TutorAvailability
  teaching: {
    subjectIds: string[]
    subjects: string[]
    levels: string
    availability: string
  }
  lbbContact: LbbContact
  appVersion: string
}

export type TutorAvailability = {
  days: string[]
  availableFrom: string
  availableUntil: string
  subjectIds: string[]
  subjects: string[]
  levels: string[]
}

/** Yang dikirim ke server; nama mapel (`subjects`) hanya untuk tampilan. */
export type TutorAvailabilityInput = Omit<TutorAvailability, "subjects">

export type AccountContactInput = {
  whatsapp: string
  email: string
  address: string
  lat?: number
  lng?: number
}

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
