/**
 * The share PNG for one folk index: GET /api/indexes/card?id=<slug>[&hour=&weather=].
 * Built from the same loader as the page, so the numbers match it. Reads only an allowlisted id and the sky's hour and weather.
 * Any other spelling of a card's url is redirected to its one canonical url, so extra params can't dodge the CDN cache.
 */
import { ImageResponse } from "next/og"
import { assets } from "@/lib/curve/card/assets"
import { CARD_SIZE, CardImage, MONO, SANS } from "@/lib/curve/card/layout"
import { cardScene, cardSkyLayers, cardSkyView, parseCardSky } from "@/lib/curve/card/sky"
import { cardTheme } from "@/lib/curve/card/theme"
import { cardPath, indexCard, isCardSlug } from "@/lib/indexes/card"
import { loadIndex } from "@/lib/indexes/load"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 30

const CACHE = "public, s-maxage=86400, stale-while-revalidate=86400"
const UNAVAILABLE = "Something went wrong on my end. Try again in a minute."

const notFound = () => new Response(null, { status: 404 })
const unavailable = () =>
  new Response(UNAVAILABLE, { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } })
const redirect = (location: string) => new Response(null, { status: 308, headers: { Location: location, "Cache-Control": "no-store" } })

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url)
  const id = url.searchParams.get("id")
  if (!isCardSlug(id)) return notFound()
  const sky = parseCardSky(url.searchParams.get("hour"), url.searchParams.get("weather"))
  const canonical = cardPath(id, sky)
  if (`${url.pathname}${url.search}` !== canonical) return redirect(canonical)
  try {
    const view = await loadIndex(id)
    const today = new Date().toISOString().slice(0, 10)
    const content = view ? indexCard(view, today) : null
    if (!content) return unavailable()
    const { sans, mono, scenes } = await assets()
    const skyView = cardSkyView(sky, today)
    const theme = cardTheme(skyView.light ? "day" : "night")
    return new ImageResponse(<CardImage content={content} scene={scenes[cardScene(sky, skyView)]} sky={cardSkyLayers(skyView)} theme={theme} />, {
      ...CARD_SIZE,
      fonts: [
        { name: SANS, data: sans, weight: 500, style: "normal" },
        { name: MONO, data: mono, weight: 500, style: "normal" },
      ],
      // Lower case so it replaces the default that ImageResponse sets under the same key
      headers: { "cache-control": CACHE },
    })
  } catch (error) {
    console.error("Folk index card image failed:", error)
    return unavailable()
  }
}
