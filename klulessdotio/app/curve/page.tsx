import { CurveView } from "@/components/curve/CurveView"
import { ToneShell } from "@/components/ToneShell"
import { loadSnapshot } from "@/lib/curve/load"
import type { QueryParams } from "@/lib/curve/query"
import { pageMetadata } from "@/lib/writing/seo"

// Room for a slow FRED: each series gets up to three bounded tries before the page falls back to the last good copy.
export const maxDuration = 30
// Rendered per request, with FRED's data cached for a day. A prerender would save whatever the build saw, so a build
// that caught FRED down would serve the error note until the next deploy.
export const dynamic = "force-dynamic"

export const metadata = pageMetadata(
  "/curve",
  "Curve blocks",
  "A live read of the US Treasury yield curve: what the market is pricing, how unusual it is, and what changed.",
)

export default async function CurvePage({ searchParams }: { searchParams: QueryParams }) {
  const loaded = await loadSnapshot(searchParams)
  return (
    <ToneShell className="curve">
      {"error" in loaded ? (
        <p className="curve-note">Something went wrong on my end. Try again in a minute.</p>
      ) : (
        <CurveView snapshot={loaded.snapshot} copy={loaded.copy} query={loaded.query} timeframes={loaded.timeframes} />
      )}
    </ToneShell>
  )
}
