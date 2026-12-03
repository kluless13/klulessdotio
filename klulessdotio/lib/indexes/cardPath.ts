import { skyQuery, type CardSky } from "@/lib/curve/card/sky"

/** The one url for a card under a sky: the id, then the sky's hour and weather when they aren't noon and clear. Kept apart from card.ts so the browser's share button doesn't pull in the catalogue. */
export const cardPath = (slug: string, sky: CardSky) => `/api/indexes/card?id=${slug}${skyQuery(sky)}`
