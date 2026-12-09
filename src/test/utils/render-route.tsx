import type * as React from "react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { vi } from "vitest"

/** API browser yang tidak disediakan jsdom tetapi dipakai layout aplikasi. */
export function stubBrowserApis() {
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia
}

/**
 * Render satu screen di dalam data router dan QueryClient baru.
 * `otherRoutes` berguna untuk memeriksa navigasi keluar dari screen.
 */
export function renderRoute(
  element: React.ReactNode,
  {
    path,
    url,
    otherRoutes = {},
  }: { path: string; url: string; otherRoutes?: Record<string, string> }
) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const router = createMemoryRouter(
    [
      { path, element },
      ...Object.entries(otherRoutes).map(([to, text]) => ({
        path: to,
        element: <p>{text}</p>,
      })),
    ],
    { initialEntries: [url] }
  )
  return {
    router,
    ...render(
      <QueryClientProvider client={client}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    ),
  }
}
