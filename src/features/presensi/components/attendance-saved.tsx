import { useNavigate } from "react-router"

import { Button, ResultScreen } from "@/components"
import { firstName } from "@/lib/format"
import type { TutorSession } from "@/types/presensi"

import { AttendanceSummary } from "./attendance-summary"

function AttendanceSaved({ session }: { session: TutorSession }) {
  const navigate = useNavigate()
  const held = session.record?.held

  return (
    <ResultScreen
      title="Presensi tersimpan"
      pageTitle="Isi Presensi"
      description={
        held
          ? `Menunggu validasi dari ${session.student.parentName}, wali ${firstName(session.student.name)}. Anda akan diberi tahu jika ada keberatan.`
          : "Sesi tercatat tidak terlaksana. Pengelola LBB akan menindaklanjuti bila perlu."
      }
      footer={
        <>
          <Button
            size="lg"
            onClick={() => navigate("/tutor/presensi", { replace: true })}
          >
            Kembali ke Presensi
          </Button>
          <Button
            variant="tertiary"
            onClick={() =>
              navigate(`/tutor/presensi/status/${session.id}`, {
                replace: true,
              })
            }
          >
            Lihat status presensi
          </Button>
        </>
      }
    >
      <AttendanceSummary session={session} />
    </ResultScreen>
  )
}

export { AttendanceSaved }
