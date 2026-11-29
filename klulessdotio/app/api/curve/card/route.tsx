/**
 * The share PNG for one curve card: GET /api/curve/card?id=…&asof=…&vs=… (blocks also reads preset, cut and blk; any card, tone=night).
 * Built from the same snapshot as the page, so the numbers match it for the same dates.
 * Reads only the allowlisted id, the keys parseQuery validates and the day or night tone; nothing from the request reaches a file path.
 * Any other spelling of a card's url is redirected to its one canonical url, so extra params can't dodge the CDN cache.
 */
import { readFile } from "node:fs/promises"
import path from "node:path"
import { ImageResponse } from "next/og"
import { cardContent } from "@/lib/curve/card/content"
import { CARD_SIZE, CardImage, MONO, SANS } from "@/lib/curve/card/layout"
import { cardTheme } from "@/lib/curve/card/theme"
import { loadSnapshot } from "@/lib/curve/load"
import type { QueryParams } from "@/lib/curve/query"
import { cardImagePath, isShareId, parseSkyTone, type SkyTone } from "@/lib/curve/share"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const CACHE = "public, s-maxage=86400, stale-while-revalidate=86400"
const KEYS = ["asof", "vs", "preset", "cut", "blk"] as const
const ASSETS = path.join(process.cwd(), "assets")
const UNAVAILABLE = "Something went wrong on my end. Try again in a minute."

// Fixed paths only: the tone picks one of these two, never a name from the request.
const SKY_FILES: Readonly<Record<SkyTone, string>> = { day: "og/sky-day.jpg", night: "og/sky-night.jpg" }

type Assets = { sans: Buffer; mono: Buffer; sky: Readonly<Record<SkyTone, string>> }

const notFound = () => new Response(null, { status: 404 })
const unavailable = () =>
  new Response(UNAVAILABLE, { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } })
// Not cached: a url without asof points at the latest day, which moves.
const redirect = (location: string) => new Response(null, { status: 308, headers: { Location: location, "Cache-Control": "no-store" } })

function queryParams(url: URL): QueryParams {
  return Object.fromEntries(
    KEYS.flatMap((key) => {
      const value = url.searchParams.get(key)
      return value === null ? [] : [[key, value]]
    }),
  )
}

const jpeg = (data: Buffer) => `data:image/jpeg;base64,${data.toString("base64")}`

async function readAssets(): Promise<Assets> {
  const [sans, mono, day, night] = await Promise.all([
    readFile(path.join(ASSETS, "fonts/InstrumentSans-Medium.ttf")),
    readFile(path.join(ASSETS, "fonts/GeistMono-Medium.ttf")),
    readFile(path.join(ASSETS, SKY_FILES.day)),
    readFile(path.join(ASSETS, SKY_FILES.night)),
  ])
  return { sans, mono, sky: { day: jpeg(day), night: jpeg(night) } }
}

// Read once per server instance. A failed read is dropped so the next request tries again.
let assetsOnce: Promise<Assets> | null = null
function assets(): Promise<Assets> {
  assetsOnce ??= readAssets().catch((error: unknown) => {
    assetsOnce = null
    throw error
  })
  return assetsOnce
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url)
  const id = url.searchParams.get("id")
  if (!isShareId(id)) return notFound()
  try {
    const loaded = await loadSnapshot(queryParams(url))
    if ("error" in loaded) return unavailable()
    const tone = parseSkyTone(url.searchParams.get("tone"))
    const canonical = cardImagePath(id, loaded.query, tone)
    if (`${url.pathname}${url.search}` !== canonical) return redirect(canonical)
    const content = cardContent(id, loaded)
    if (!content) return notFound()
    const { sans, mono, sky } = await assets()
    const theme = cardTheme(tone)
    return new ImageResponse(<CardImage content={content} sky={sky[theme.sky]} theme={theme} />, {
      ...CARD_SIZE,
      fonts: [
        { name: SANS, data: sans, weight: 500, style: "normal" },
        { name: MONO, data: mono, weight: 500, style: "normal" },
      ],
      // Lower case so it replaces the default that ImageResponse sets under the same key
      headers: { "cache-control": CACHE },
    })
  } catch (error) {
    console.error("Curve card image failed:", error)
    return unavailable()
  }
}
