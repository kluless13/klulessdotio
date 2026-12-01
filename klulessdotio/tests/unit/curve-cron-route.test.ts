import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const revalidateTag = vi.fn()
vi.mock("next/cache", () => ({ revalidateTag }))

const request = (auth?: string) =>
  new Request("https://1tx.dev/api/cron/curve", { headers: auth ? { authorization: auth } : {} })

const csv = "observation_date,X\n2026-01-02,1\n"
const fred = vi.fn(async (..._args: unknown[]) => new Response(csv))

beforeEach(() => {
  revalidateTag.mockClear()
  fred.mockClear()
  fred.mockImplementation(async () => new Response(csv))
  vi.stubEnv("CRON_SECRET", "s3cret-value")
  vi.stubGlobal("fetch", fred)
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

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

  it("keeps the cached data when FRED is not serving the core yields", async () => {
    fred.mockImplementation(async () => new Response("no", { status: 404 }))
    const { GET } = await import("@/app/api/cron/curve/route")
    const response = await GET(request("Bearer s3cret-value"))
    expect(response.status).toBe(503)
    expect(await response.json()).toEqual({ ok: false, error: "fred unavailable" })
    expect(revalidateTag).not.toHaveBeenCalled()
  })
})
