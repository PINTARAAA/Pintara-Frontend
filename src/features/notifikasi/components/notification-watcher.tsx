import { useNotificationWatcher } from "@/features/notifikasi/hooks"
import type { Role } from "@/types/auth"

function NotificationWatcher({ role }: { role: Role }) {
  useNotificationWatcher(role)
  return null
}

export { NotificationWatcher }
