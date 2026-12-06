import { useQuery } from "@tanstack/react-query"

import { DetailScreen } from "@/components"
import { LesSubnav } from "@/features/les/components"
import { offersQuery } from "@/features/penawaran/api"
import { OffersPanel } from "@/features/penawaran/components"

/*
 * P4 · Penawaran · Figma "Penawaran / Daftar".
 *
 * Menu sendiri di sidebar desktop (submenu Operasional); mobile membuka
 * layar ini dari bottom navigation "Les" lalu sub-nav Pencocokan/Penawaran/
 * Jadwal.
 *
 * Desktop: Page header "Penawaran" + daftar selebar konten.
 */
function PenawaranPengelola() {
  const offers = useQuery(offersQuery())

  return (
    <DetailScreen
      title="Penawaran"
      backLabel={null}
      desktopHeader="page"
      desktopWidth="full"
      subheader={<LesSubnav />}
      desktopSubheader="hidden"
    >
      <OffersPanel query={offers} />
    </DetailScreen>
  )
}

export { PenawaranPengelola }
