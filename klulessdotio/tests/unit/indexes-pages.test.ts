import { describe, expect, it, vi } from "vitest"

vi.mock("next/navigation", () => ({ notFound: vi.fn(), useRouter: vi.fn(), useSearchParams: vi.fn(), usePathname: vi.fn() }))

describe("folk indexes pages", () => {
  // A render with a failed source would otherwise be cached as long as the data, a full day.
  it("rebuild hourly, so a failed source clears within the hour while good data stays cached a day", async () => {
    const intro = await import("@/app/indexes/page")
    const index = await import("@/app/indexes/[slug]/page")
    expect(intro.revalidate).toBe(3600)
    expect(index.revalidate).toBe(3600)
  })
})
