/**
 * Weekday refresh of the folk indexes data (schedule in vercel.json).
 * Vercel Cron sends `Authorization: Bearer ${CRON_SECRET}`. Anything else is refused.
 * Drops the "indexes" data cache so the next visit reads fresh FRED and SEC data, but only once FRED is serving
 * recession dates: while it is down, the cached data stays and the pages keep working.
 */
import { timingSafeEqual } from "node:crypto"
import { revalidateTag } from "next/cache"
import { fredAvailable } from "@/lib/indexes/fred"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"
export const maxDuration = 60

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
  if (!(await fredAvailable())) {
    console.error("Folk indexes refresh skipped: FRED is not serving recession dates")
    return Response.json({ ok: false, error: "fred unavailable" }, { status: 503 })
  }
  revalidateTag("indexes")
  return Response.json({ ok: true })
}
