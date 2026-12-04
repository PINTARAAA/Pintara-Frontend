import { UserPlusIcon } from "lucide-react"
import { useNavigate } from "react-router"

import { DataState } from "@/components"

/* Keadaan kosong wali tanpa anak; lihat isNoStudentError (BUG-18) */
function NoStudentState({ description }: { description: string }) {
  const navigate = useNavigate()
  return (
    <DataState
      state="empty"
      icon={<UserPlusIcon />}
      title="Belum ada anak terdaftar"
      description={description}
      action={{
        label: "Daftarkan Anak",
        onClick: () => navigate("/wali/pendaftaran"),
      }}
    />
  )
}

export { NoStudentState }
