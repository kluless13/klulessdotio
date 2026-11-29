export type TradeNote = { lead: string; text: string }

const NOTES: Record<string, TradeNote> = {
  Rich: { lead: "Trade it: a butterfly.", text: "The 5Y looks rich against the wings. Sell the 5Y, buy the 2Y and 10Y." },
  Cheap: { lead: "Trade it: a butterfly.", text: "The 5Y looks cheap against the wings. Buy the 5Y, sell the 2Y and 10Y." },
  Usual: { lead: "No trade here.", text: "The 5Y sits within its usual range against the 2Y and 10Y." },
}

/** One sentence on the butterfly, chosen by the belly signal's label. Null for a label it doesn't know. */
export function tradeNote(label: string): TradeNote | null {
  return NOTES[label] ?? null
}
