import type { CSSProperties } from "react"
import { findReading } from "../data/readings"
import { SIGNS } from "../data/signs"
import "@/app/amy/styles/cart.css"

/** Art sizes inside the glow, from the Paper thumbs (birth 86%, 2027 88%, love 90%) */
const ART_SIZE: Record<string, string> = { "birth-chart": "86%", "2027": "88%", love: "90%" }

/**
 * The small square picture for a reading or guide: a reading's line art over its own glow,
 * or a sign's glow with its glyph. Decorative: the title sits right beside it.
 */
export function ProductThumb({
  productKey,
  size,
  radius = 12,
  artOnly = false,
  className = "",
}: {
  productKey: string
  size: number
  radius?: number
  artOnly?: boolean
  className?: string
}) {
  const [kind, id] = productKey.split(":")
  const box: CSSProperties = { width: size, height: size, borderRadius: radius }

  if (kind === "reading") {
    const reading = findReading(id)
    if (!reading) return null
    // artOnly: just the line art on whatever dark it sits on (the bag's "pairs well" row)
    const style: CSSProperties = artOnly
      ? { ...box, backgroundImage: `url(${reading.art})`, backgroundSize: "92%" }
      : { ...box, backgroundImage: `url(${reading.art}), url(${reading.glow})`, backgroundSize: `${ART_SIZE[id] ?? "88%"}, cover` }
    return <span className={`amy-thumb ${className}`} style={style} aria-hidden="true" />
  }

  const sign = SIGNS.find((s) => s.id === id)
  if (!sign) return null
  const glyphSize = Math.round(size * 0.43)
  return (
    <span
      className={`amy-thumb ${className}`}
      style={{ ...box, backgroundImage: `url(${sign.glow})`, backgroundSize: "cover" }}
      aria-hidden="true"
    >
      {sign.glyph && (
        <svg
          width={glyphSize}
          height={glyphSize}
          viewBox="0 0 100 100"
          fill="none"
          stroke="#FFF8EE"
          strokeWidth={size < 40 ? 9 : 8}
          strokeLinecap="round"
          dangerouslySetInnerHTML={{ __html: sign.glyph }}
        />
      )}
    </span>
  )
}
