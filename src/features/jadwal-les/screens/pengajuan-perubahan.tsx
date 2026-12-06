import { useQuery } from "@tanstack/react-query"

import { DetailScreen } from "@/components"
import { JadwalSubnav, LesSubnav } from "@/features/les/components"
import { scheduleBoardQuery } from "@/features/jadwal-les/api"
import { PengajuanPerubahanPanel } from "@/features/jadwal-les/components"

/*
 * Pengajuan Perubahan · submenu Jadwal. Menggabungkan pengajuan perubahan
 * jadwal (W4) dan pengajuan berhenti / cuti (#49).
 */
function PengajuanPerubahan() {
  const query = useQuery(scheduleBoardQuery())

  return (
    <DetailScreen
      title="Pengajuan Perubahan"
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
      <PengajuanPerubahanPanel query={query} />
    </DetailScreen>
  )
}

export { PengajuanPerubahan }
