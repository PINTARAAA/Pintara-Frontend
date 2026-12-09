import * as React from "react"
import { useQuery } from "@tanstack/react-query"

import { waliAccountQuery } from "@/features/akun/api"
import type { Role } from "@/types/auth"
import type { AppNotification } from "@/types/notifikasi"

const STUDENT_SCOPED = new Set(["/wali/jadwal", "/wali/riwayat"])

const normalize = (value: string) => value.trim().toLowerCase()

function studentTarget(
  notification: Pick<AppNotification<string>, "to" | "body">,
  students: { id: string; name: string }[]
) {
  const [path, search = ""] = notification.to.split("?")
  if (!STUDENT_SCOPED.has(path)) return notification.to
  const params = new URLSearchParams(search)
  if (params.has("siswa")) return notification.to

  const parts = new Set(notification.body.split("·").map(normalize))
  const matches = students.filter((student) =>
    parts.has(normalize(student.name))
  )
  if (matches.length !== 1) return notification.to

  params.set("siswa", matches[0].id)
  return `${path}?${params}`
}

function useNotificationTarget(role: Role) {
  const account = useQuery({ ...waliAccountQuery(), enabled: role === "wali" })
  const students = account.data?.students
  return React.useCallback(
    (notification: Pick<AppNotification<string>, "to" | "body">) =>
      students ? studentTarget(notification, students) : notification.to,
    [students]
  )
}

export { useNotificationTarget }
