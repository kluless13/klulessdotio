/** How the tile grows into the sheet and shrinks back. Tiles use it too, through LibraryView. */
export const GROW = { duration: 0.3, ease: [0.2, 0, 0, 1] } as const
export const FADE = { duration: 0.2, ease: "easeOut" } as const
