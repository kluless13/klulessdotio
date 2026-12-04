import { describe, expect, it, vi } from "vitest"

vi.mock("@/lib/curve/load", () => ({ loadSnapshot: vi.fn() }))

describe("curve page", () => {
  // Rendered per request: a build or refresh that catches FRED down must never be saved as the page.
  it("is never prerendered", async () => {
    const page = await import("@/app/curve/page")
    expect(page.dynamic).toBe("force-dynamic")
  })
})
