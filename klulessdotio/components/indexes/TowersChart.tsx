import { linear } from "@/components/curve/charts/scale"
import { TOWERS } from "@/lib/indexes/content"
import type { Recession } from "@/lib/indexes/recessions"

type Tower = (typeof TOWERS)[number]

const W = 870
const LABEL = 150
const ROW = 24
const TOP = 8
const AXIS = 28
const FROM = 1885
const TO = 2030

/** YYYY-MM or YYYY as a fractional year. */
const year = (date: string) => Number(date.slice(0, 4)) + (date.length > 4 ? (Number(date.slice(5, 7)) - 1) / 12 : 0)

/** Each record tower from announcement to opening, over NBER recessions. The ring marks the business-cycle peak it's paired with. */
export function TowersChart({ towers, recessions }: { towers: readonly Tower[]; recessions: readonly Recession[] }) {
  const H = TOP + towers.length * ROW + AXIS
  const x = linear([FROM, TO], [LABEL, W - 10])
  const bottom = TOP + towers.length * ROW
  const ticks = Array.from({ length: Math.floor((TO - 1890) / 20) + 1 }, (_, i) => 1890 + i * 20)
  return (
    <figure className="ix-towers">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Record skyscrapers from announcement to opening, against US recessions">
        {recessions.map((r) => (
          <rect key={r.start} className="ix-recession" x={x(year(r.start))} y={TOP} width={Math.max(1.5, x(year(r.trough) + 1 / 12) - x(year(r.start)))} height={bottom - TOP} />
        ))}
        {ticks.map((t) => (
          <g key={t}>
            <line className="curve-grid" x1={x(t)} x2={x(t)} y1={TOP} y2={bottom} />
            <text className="curve-axis-text" x={x(t)} y={bottom + 18} textAnchor="middle">
              {t}
            </text>
          </g>
        ))}
        {towers.map((t, i) => {
          const cy = TOP + i * ROW + ROW / 2
          const x1 = x(year(t.announced))
          const x2 = Math.max(x1 + 4, x(year(t.opened)))
          return (
            <g key={t.name} className={t.pending ? "ix-tower ix-tower-pending" : "ix-tower"}>
              <text className="ix-tower-name" x={0} y={cy + 4}>
                {t.name}
              </text>
              <rect className="ix-tower-bar" x={x1} y={cy - 4} width={x2 - x1} height={8} rx={4} />
              {t.peak ? <circle className="ix-tower-peak" cx={x(year(t.peak))} cy={cy} r={3.5} /> : null}
            </g>
          )
        })}
      </svg>
      <figcaption className="ix-towers-key">
        <span>
          <span className="ix-swatch ix-swatch-a" aria-hidden="true" /> announced to opened
        </span>
        <span>
          <span className="ix-tower-ring" aria-hidden="true" /> the business-cycle peak it&apos;s paired with
        </span>
        <span>
          <span className="ix-swatch ix-swatch-pending" aria-hidden="true" /> Jeddah Tower, still being built
        </span>
        <span>
          <span className="ix-swatch-recession" aria-hidden="true" /> recession
        </span>
      </figcaption>
      <p className="ix-chart-note">
        Dates from{" "}
        <a href={towers[0].source.url} target="_blank" rel="noopener noreferrer">
          {towers[0].source.label}
        </a>
        ; Jeddah from{" "}
        <a href={towers[towers.length - 1].source.url} target="_blank" rel="noopener noreferrer">
          {towers[towers.length - 1].source.label}
        </a>
        .
      </p>
    </figure>
  )
}
