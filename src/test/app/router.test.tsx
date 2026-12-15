// @vitest-environment jsdom
import type { RouteObject } from "react-router"
import { describe, expect, it } from "vitest"

import { router } from "@/app/router"

type RouteSnapshot = {
  path?: string
  index?: true
  id?: string
  handle?: unknown
  screen?: string
  children?: RouteSnapshot[]
}

async function describeRoute(route: RouteObject): Promise<RouteSnapshot> {
  const snapshot: RouteSnapshot = {}
  if (route.path !== undefined) snapshot.path = route.path
  if (route.index) snapshot.index = true
  if (route.handle !== undefined) snapshot.handle = route.handle
  if (typeof route.lazy === "function") {
    const loaded = await route.lazy()
    const component = (loaded as { Component?: { name: string } }).Component
    snapshot.screen = component?.name ?? "?"
  }
  if (route.children) {
    snapshot.children = await Promise.all(route.children.map(describeRoute))
  }
  return snapshot
}

describe("router", () => {
  it("memetakan setiap URL ke screen yang sama", async () => {
    const tree = await Promise.all(router.routes.map(describeRoute))
    expect(tree).toMatchSnapshot()
  }, 60_000)
})
