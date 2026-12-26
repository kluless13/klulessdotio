/**
 * Birth place search over the bundled list: city prefix first, then the start of any word in the name,
 * then anywhere in it. Accents, case and apostrophes don't matter, so "sao" finds São Paulo and "xian" finds Xi'an.
 */

import { PLACES, type Place } from "../data/places"

export const MAX_SUGGESTIONS = 6
export const MIN_QUERY = 2

export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’.]/g, "")
    .replace(/[^a-z0-9,]+/g, " ")
    .trim()
}

/** "London, United Kingdom", or just "Singapore" when the city is the country */
export function placeLabel(place: Place): string {
  return place.city === place.country ? place.city : `${place.city}, ${place.country}`
}

/** The muted second line: "England, United Kingdom" */
export function placeArea(place: Place): string {
  return [place.region, place.country].filter((part, i, parts) => part && part !== place.city && parts.indexOf(part) === i).join(", ")
}

const fixed = (n: number) => Math.abs(n).toFixed(2)

/** "51.51° N · 0.13° W" */
export function formatCoords(lat: number, lng: number): string {
  return `${fixed(lat)}° ${lat < 0 ? "S" : "N"} · ${fixed(lng)}° ${lng < 0 ? "W" : "E"}`
}

/** 0 is the best match; null when it doesn't match at all */
function rankName(name: string, query: string): number | null {
  if (name.startsWith(query)) return 0
  if (name.split(" ").some((word, i) => i > 0 && word.startsWith(query))) return 1
  return name.includes(query) ? 2 : null
}

function rankPlace(place: Place, query: string): number | null {
  // "london, united" or "paris, fr": the city, then the area after the comma
  if (query.includes(",")) {
    const [cityPart, ...rest] = query.split(",").map((part) => part.trim())
    const area = rest.join(" ").trim()
    const cityOk = normalize(place.city).startsWith(cityPart)
    const areaOk =
      !area ||
      normalize(`${place.region} ${place.country}`)
        .split(" ")
        .some((word) => word.startsWith(area.split(" ")[0]))
    return cityOk && areaOk ? 0 : null
  }
  const ranks = [place.city, ...place.aliases].map((name) => rankName(normalize(name), query)).filter((r): r is number => r !== null)
  return ranks.length ? Math.min(...ranks) : null
}

/** Up to six places for what's typed (from two letters), best first, bigger cities first on a tie */
export function searchPlaces(typed: string, places: readonly Place[] = PLACES, limit = MAX_SUGGESTIONS): Place[] {
  const query = normalize(typed)
  if (query.replace(/[ ,]/g, "").length < MIN_QUERY) return []
  return places
    .map((place, order) => ({ place, order, rank: rankPlace(place, query) }))
    .filter((hit): hit is { place: Place; order: number; rank: number } => hit.rank !== null)
    .sort((a, b) => a.rank - b.rank || b.place.pop - a.place.pop || a.order - b.order)
    .slice(0, limit)
    .map((hit) => hit.place)
}

/** The place a field's text names exactly ("London, United Kingdom"), so its coordinates can show under it */
export function findPlace(label: string, places: readonly Place[] = PLACES): Place | null {
  const wanted = normalize(label)
  if (!wanted) return null
  return places.find((place) => normalize(placeLabel(place)) === wanted) ?? null
}
