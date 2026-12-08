import { BellIcon } from "lucide-react"
import { useNavigate } from "react-router"

import { TopAppBarButton } from "@/components"

function NotificationButton({
  to,
  unread = 0,
  className,
}: {
  to: string
  unread?: number
  className?: string
}) {
  const navigate = useNavigate()
  return (
    <TopAppBarButton
      label={unread > 0 ? `Notifikasi, ${unread} belum dibaca` : "Notifikasi"}
      dot={unread > 0}
      onClick={() => navigate(to)}
      className={className}
    >
      <BellIcon />
    </TopAppBarButton>
  )
}

export { NotificationButton }
