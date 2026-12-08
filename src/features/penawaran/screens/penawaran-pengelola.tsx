import { useQuery } from "@tanstack/react-query"

import { DetailScreen } from "@/components"
import { LesSubnav } from "@/features/les/components"
import { offersQuery } from "@/features/penawaran/api"
import { OffersPanel } from "@/features/penawaran/components"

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
