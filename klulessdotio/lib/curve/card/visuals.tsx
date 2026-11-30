import { formatNum } from "../num"
import { tenorLabel } from "../tenor"
import type { CardTheme } from "./theme"
import type { Bar, ChainBlock, Tone, Visual } from "./types"

// Satori draws flexbox and a CSS subset only: no grid, and SVG text is not drawn, so every label is an absolutely placed div.

export const VISUAL = { width: 1040, height: 150 } as const
const MONO = "Geist Mono"
const label = (color: string) => ({ fontFamily: MONO, fontSize: 14, lineHeight: "18px", color }) as const
const LAST_YEARS = 30
const MAX_EDGE_LABELS = 10

/** Maps a value in [lo, hi] onto [a, b]; a flat domain lands mid-range. */
const scale = (lo: number, hi: number, a: number, b: number) => (v: number) => (hi === lo ? (a + b) / 2 : a + ((v - lo) / (hi - lo)) * (b - a))

const linePath = (pts: readonly (readonly [number, number])[]) => pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ")

/** The history line with a soft fill and a dot on today, as the Paper share board draws it. */
function Spark({ values, tone, theme }: { values: readonly number[]; tone: Tone; theme: CardTheme }) {
  const { width, height } = VISUAL
  if (values.length < 2) return <div style={{ display: "flex", width, height }} />
  const x = scale(0, values.length - 1, 8, width - 8)
  const y = scale(Math.min(...values), Math.max(...values), height - 8, 8)
  const pts = values.map((v, i) => [x(i), y(v)] as const)
  const line = linePath(pts)
  const [endX, endY] = pts[pts.length - 1]
  const color = theme.seg[tone]
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <path d={`${line} L${endX.toFixed(1)},${height} L${x(0).toFixed(1)},${height} Z`} fill={`${color}1A`} />
      <path d={line} fill="none" stroke={color} strokeWidth={3} strokeLinejoin="round" />
      <circle cx={endX} cy={endY} r={6} fill={color} stroke={theme.halo} strokeWidth={3} />
    </svg>
  )
}

const at = (left: number, top: number, w: number, extra: object = {}) =>
  ({ position: "absolute", left, top, width: w, display: "flex", justifyContent: "center", ...extra }) as const

/** Signed change bars around a zero line, each with its value above or below and its label underneath. */
function Bars({ bars, theme }: { bars: readonly Bar[]; theme: CardTheme }) {
  const { width, height } = VISUAL
  const values = [0, ...bars.map((b) => b.value)]
  const y = scale(Math.min(...values), Math.max(...values), height - 44, 22)
  const zero = y(0)
  const slot = width / Math.max(bars.length, 1)
  const barW = Math.min(slot * 0.56, 120)
  return (
    <div style={{ display: "flex", position: "relative", width, height }}>
      <div style={{ position: "absolute", left: 0, top: zero, width, height: 1, backgroundColor: theme.grid }} />
      {bars.map((b, i) => {
        const top = Math.min(y(b.value), zero)
        const h = Math.max(Math.abs(y(b.value) - zero), 2)
        const left = i * slot
        return (
          <div key={b.label} style={{ display: "flex", position: "absolute", left: 0, top: 0, width, height }}>
            <div style={{ position: "absolute", left: left + (slot - barW) / 2, top, width: barW, height: h, borderRadius: 4, backgroundColor: theme.seg[b.tone] }} />
            <div style={at(left, b.value >= 0 ? top - 20 : top + h + 2, slot, label(theme.ink))}>{formatNum(b.value, "bp").replace(/bp$/, "")}</div>
            <div style={at(left, height - 18, slot, label(theme.label))}>{b.label}</div>
          </div>
        )
      })}
    </div>
  )
}

type ChainProps = { blocks: readonly ChainBlock[]; selected: string; spot: readonly { years: number; rate: number }[]; theme: CardTheme }

/** The chain: each block a bar from its start to its end at its rate, the selected one lit, the spot curve over the top. */
function Chain({ blocks, selected, spot, theme }: ChainProps) {
  const { width, height } = VISUAL
  const x = (years: number) => 8 + Math.sqrt(years / LAST_YEARS) * (width - 16)
  const rates = [...blocks.map((b) => b.rate), ...spot.map((s) => s.rate)]
  const lo = Math.min(...rates) - 0.15
  const y = scale(lo, Math.max(...rates), height - 22, 26)
  const chosen = blocks.find((b) => b.name === selected)
  return (
    <div style={{ display: "flex", position: "relative", width, height }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", left: 0, top: 0 }}>
        {blocks.map((b) => {
          const left = x(b.from)
          const w = Math.max(x(b.to) - left - 2, 1)
          const top = y(b.rate)
          const color = theme.seg[b.tone]
          const on = b.name === selected
          return (
            <g key={b.name}>
              <rect x={left} y={top} width={w} height={height - 22 - top} fill={`${color}${on ? "59" : "24"}`} />
              <rect x={left} y={top - 1.5} width={w} height={3} fill={color} />
            </g>
          )
        })}
        <path d={linePath(spot.map((s) => [x(s.years), y(s.rate)]))} fill="none" stroke={theme.ink} strokeWidth={2.5} strokeLinejoin="round" />
        {spot.map((s) => (
          <circle key={s.years} cx={x(s.years)} cy={y(s.rate)} r={3.5} fill={theme.ink} />
        ))}
      </svg>
      {chosen ? (
        <div style={at(x(chosen.from), y(chosen.rate) - 24, Math.max(x(chosen.to) - x(chosen.from), 90), label(theme.ink))}>
          {`${chosen.name} ${formatNum(chosen.rate, "pct")}`}
        </div>
      ) : null}
      {blocks.length <= MAX_EDGE_LABELS
        ? blocks.map((b) => (
            <div key={b.name} style={at(x(b.to) - 30, height - 18, 60, label(theme.label))}>
              {tenorLabel(b.to)}
            </div>
          ))
        : null}
    </div>
  )
}

/** The card's small chart, whichever kind its content asks for. */
export function CardVisual({ visual, tone, theme }: { visual: Visual; tone: Tone; theme: CardTheme }) {
  if (visual.kind === "spark") return <Spark values={visual.values} tone={tone} theme={theme} />
  if (visual.kind === "bars") return <Bars bars={visual.bars} theme={theme} />
  return <Chain blocks={visual.blocks} selected={visual.selected} spot={visual.spot} theme={theme} />
}
