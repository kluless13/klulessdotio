/**
 * Weekday refresh of the curve page's data (schedule in vercel.json).
 * Vercel Cron sends `Authorization: Bearer ${CRON_SECRET}`. Anything else is refused.
 * Drops the "curve" data cache so the next visit reads fresh FRED and FOMC data.
 */
import { timingSafeEqual } from "node:crypto"
import { revalidateTag } from "next/cache"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

function authorized(header: string | null, secret: string | undefined): boolean {
  if (!secret || !header) return false
  const given = Buffer.from(header)
  const expected = Buffer.from(`Bearer ${secret}`)
  return given.length === expected.length && timingSafeEqual(given, expected)
}

export async function GET(request: Request): Promise<Response> {
  if (!authorized(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 })
  }
  revalidateTag("curve")
  return Response.json({ ok: true })
}
