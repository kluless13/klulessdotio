import { CHAMPAGNE } from "@/lib/indexes/content"

type Point = (typeof CHAMPAGNE)[number]

const SCALE = 350

/** Shipments in millions of bottles, one bar per year a source gives a figure. Each year links to its source. */
export function ChampagneBars({ points }: { points: readonly Point[] }) {
  return (
    <figure className="ix-bottles">
      <ol>
        {points.map((p) => (
          <li key={p.year} className={p.bottles === null ? "ix-bottle ix-bottle-empty" : "ix-bottle"}>
            <span className="ix-bottle-value curve-num">{p.bottles === null ? "" : p.bottles.toFixed(1)}</span>
            <span className="ix-bottle-track" aria-hidden="true">
              <span style={{ height: `${((p.bottles ?? 0) / SCALE) * 100}%` }} />
            </span>
            <a className="ix-bottle-year curve-num" href={p.source.url} target="_blank" rel="noopener noreferrer" aria-label={`${p.year}, source: ${p.source.label}`}>
              {p.year}
            </a>
            <span className="ix-bottle-note">{p.note ?? ""}</span>
          </li>
        ))}
      </ol>
      <figcaption className="ix-chart-note">
        Millions of bottles shipped, as reported by Decanter and the Comit&eacute; Champagne. Years with no published total are left out; 2020 shows only the change. Each year links to its source.
      </figcaption>
    </figure>
  )
}
