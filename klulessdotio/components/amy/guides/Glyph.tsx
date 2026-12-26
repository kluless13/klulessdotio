import type { Sign } from "../data/signs"

type GlyphProps = {
  sign: Sign
  size: number
  /** Paper thickens the line on small glyphs: 6 on cards, 5.5 on the 88px hero, 7 on 52px tickets */
  strokeWidth?: number
  className?: string
  /** The glyph on a guide page's hero: where a clicked card's glyph lands when the page opens */
  heroArt?: boolean
}

/** A sign's glyph in Amy's ivory line. The markup is our own static data from signs.ts, never user input. */
export function Glyph({ sign, size, strokeWidth = 6, className, heroArt = false }: GlyphProps) {
  // Page transitions move the clicked card's glyph into the hero's (see motion/PageTransitions)
  const art = heroArt ? { "data-vt-hero-art": "" } : { "data-vt-art": "" }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
      {...art}
      fill="none"
      stroke="#FFF8EE"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    >
      <g dangerouslySetInnerHTML={{ __html: sign.glyph }} />
    </svg>
  )
}
