import { useQuery } from "@tanstack/react-query"

import { DetailScreen } from "@/components"
import { JadwalSubnav, LesSubnav } from "@/features/les/components"
import { scheduleBoardQuery } from "@/features/jadwal-les/api"
import { JadwalAktifPanel } from "@/features/jadwal-les/components"

/*
 * Jadwal Aktif · submenu Jadwal. Sidebar desktop membuka langsung layar ini;
 * mobile memakai sub-nav Les + Jadwal.
 */
function JadwalAktif() {
  const query = useQuery(scheduleBoardQuery())

  return (
    <DetailScreen
      title="Jadwal Aktif"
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
      <JadwalAktifPanel query={query} />
    </DetailScreen>
  )
}

export { JadwalAktif }
