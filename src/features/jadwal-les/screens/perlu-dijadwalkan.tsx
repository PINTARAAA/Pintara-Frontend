import { useQuery } from "@tanstack/react-query"

import { DetailScreen } from "@/components"
import { JadwalSubnav, LesSubnav } from "@/features/les/components"
import { scheduleBoardQuery } from "@/features/jadwal-les/api"
import { PerluDijadwalkanPanel } from "@/features/jadwal-les/components"

/*
 * Perlu Dijadwalkan · submenu Jadwal. Penawaran yang diterima tutor tetapi
 * belum punya jadwal.
 */
function PerluDijadwalkan() {
  const query = useQuery(scheduleBoardQuery())

  return (
    <DetailScreen
      title="Perlu Dijadwalkan"
      backLabel={null}
      desktopHeader="page"
      desktopWidth="full"
      subheader={
        <div className="flex flex-col gap-ns-m">
          <LesSubnav />
          <JadwalSubnav />
        </div>
      }
      desktopSubheader="hidden"
    >
      <PerluDijadwalkanPanel query={query} />
    </DetailScreen>
  )
}

export { PerluDijadwalkan }
