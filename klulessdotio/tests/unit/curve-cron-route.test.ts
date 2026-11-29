import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const revalidateTag = vi.fn()
vi.mock("next/cache", () => ({ revalidateTag }))

const request = (auth?: string) =>
  new Request("https://1tx.dev/api/cron/curve", { headers: auth ? { authorization: auth } : {} })

beforeEach(() => {
  revalidateTag.mockClear()
  vi.stubEnv("CRON_SECRET", "s3cret-value")
})
afterEach(() => vi.unstubAllEnvs())

describe("GET /api/cron/curve", () => {
  it("refuses a request without the cron secret", async () => {
    const { GET } = await import("@/app/api/cron/curve/route")
    expect((await GET(request())).status).toBe(401)
    expect(revalidateTag).not.toHaveBeenCalled()
  })

  it("refuses a wrong secret of the same length", async () => {
    const { GET } = await import("@/app/api/cron/curve/route")
    expect((await GET(request("Bearer s3cret-valuX"))).status).toBe(401)
    expect(revalidateTag).not.toHaveBeenCalled()
  })

  it("refuses everything when no secret is configured", async () => {
    vi.stubEnv("CRON_SECRET", "")
    const { GET } = await import("@/app/api/cron/curve/route")
    expect((await GET(request("Bearer "))).status).toBe(401)
    expect(revalidateTag).not.toHaveBeenCalled()
  })

  it("revalidates the curve tag for the right secret", async () => {
    const { GET } = await import("@/app/api/cron/curve/route")
    const response = await GET(request("Bearer s3cret-value"))
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true })
    expect(revalidateTag).toHaveBeenCalledWith("curve")
  })
})
