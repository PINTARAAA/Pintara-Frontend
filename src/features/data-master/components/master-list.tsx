import type * as React from "react"

import { Button } from "@/components"
import { DashboardList } from "@/features/dashboard/components"
import { useExpandable } from "@/hooks"

const PREVIEW = 10

function MasterList<T>({
  items,
  noun,
  preview = PREVIEW,
  renderItem,
}: {
  items: T[]
  noun: string
  preview?: number
  renderItem: (item: T) => React.ReactNode
}) {
  const list = useExpandable(items, preview)

  return (
    <>
      <DashboardList>{list.visible.map(renderItem)}</DashboardList>
      {list.hidden > 0 && (
        <Button
          variant="tertiary"
          size="sm"
          className="w-fit"
          aria-expanded={list.expanded}
          onClick={list.toggle}
        >
          {list.expanded ? "Ringkas" : `Lihat ${list.hidden} ${noun} lainnya`}
        </Button>
      )}
    </>
  )
}

export { MasterList }
