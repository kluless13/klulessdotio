/** How the tile grows into the sheet and shrinks back. Tiles use it too, through LibraryView. */
export const GROW = { duration: 0.3, ease: [0.2, 0, 0, 1] } as const
export const FADE = { duration: 0.2, ease: "easeOut" } as const

/** The curve page's draw, rise and count-up: an ease-in-out cubic over 0.6s. */
export const CURVE_DRAW = { duration: 0.6, ease: [0.65, 0, 0.35, 1] } as const
/** Delay between neighbouring bars as they rise. */
export const BAR_STAGGER = 0.03
