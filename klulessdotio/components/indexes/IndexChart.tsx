"use client"

import { motion, useReducedMotion } from "framer-motion"
import { linear } from "@/components/curve/charts/scale"
import { pathFromPoints } from "@/components/curve/charts/LinePath"
import { runs, shareAxis, tickLabel, yScale } from "@/lib/indexes/chartScale"
import { monthLabel } from "@/lib/indexes/headline"
import { FAILED_LINE } from "@/lib/indexes/failed"
import type { PanelData } from "@/lib/indexes/load"
import { addMonths, monthsBetween } from "@/lib/indexes/months"
import type { Range } from "@/lib/indexes/range"
import type { Recession } from "@/lib/indexes/recessions"
import type { Point } from "@/lib/indexes/types"
import { CURVE_DRAW, FADE } from "@/lib/motion"

type Props = {
  panels: readonly PanelData[]
  recessions: readonly Recession[]
  range: Range
  label: string
  /** The month the headline counts from: circled when it's in range. */
  peak?: string | null
  /** A dashed reference line, like the Sahm rule's 0.50 trigger. */
  threshold?: number
}

const W = 820
const H = 280
const TWO_SCALE_LEFT = 44
const QUARTER = 3

const inRange = (series: readonly Point[], range: Range) => series.filter((p) => p.month >= range.from && p.month <= range.to)

function yearStep(range: Range): number {
  const months = monthsBetween(range.from, range.to)
  return months < 48 ? 1 : months < 120 ? 2 : 4
}

/** One path per source. Each unbroken stretch is its own subpath, so gaps in the data stay gaps. */
function Line({ parts, className }: { parts: readonly (readonly (readonly [number, number])[])[]; className: string }) {
  const reduced = useReducedMotion()
  return (
    <motion.path
      className={`ix-line ${className}`}
      d={parts.map(pathFromPoints).join("")}
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
      initial={reduced ? false : { pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ pathLength: CURVE_DRAW, opacity: FADE }}
    />
  )
}

/** Swatches for each line, the failure line for any source that didn't answer, and the recession key. */
export function Legend({ panels, recessions }: { panels: readonly PanelData[]; recessions: boolean }) {
  return (
    <ul className="ix-legend">
      {panels.map((p) => (
        <li key={p.panel.label} className={p.failed ? "ix-legend-failed" : undefined}>
          <span className={`ix-swatch ix-swatch-${p.panel.color}`} aria-hidden="true" />
          <span>{p.panel.label}</span>
          {p.failed ? <span className="ix-failed">{FAILED_LINE}</span> : null}
        </li>
      ))}
      {recessions ? (
        <li>
          <span className="ix-swatch ix-swatch-recession" aria-hidden="true" />
          <span>Recession</span>
        </li>
      ) : null}
    </ul>
  )
}

/** One index over the picked range: recession shading, a line per source and right-hand ticks. A second source in other units gets its own left-hand scale. */
export function IndexChart({ panels, recessions, range, label, peak, threshold }: Props) {
  const live = panels.filter((p) => !p.failed)
  const shown = live.map((p) => ({ ...p, points: inRange(p.series, range) }))
  const hasRecessions = recessions.length > 0
  if (shown.every((p) => p.points.length === 0)) {
    return (
      <div className="ix-chart">
        <Legend panels={panels} recessions={false} />
        <p className="ix-chart-empty">{FAILED_LINE}</p>
      </div>
    )
  }

  const a = shown.find((p) => p.panel.color === "a") ?? shown[0]
  const b = shown.find((p) => p !== a)
  const aValues = [...a.points.map((p) => p.value), ...(threshold === undefined ? [] : [threshold])]
  const bValues = b ? b.points.map((p) => p.value) : []
  const together = !b || shareAxis(aValues, bValues)
  const left = together ? 0 : TWO_SCALE_LEFT
  const span = Math.max(1, monthsBetween(range.from, range.to))
  const x = (month: string) => left + (monthsBetween(range.from, month) / span) * (W - left)
  const scaleA = yScale(together ? [...aValues, ...bValues] : aValues)
  const scaleB = together ? scaleA : yScale(bValues)
  const yA = linear(scaleA.domain, [H, 0])
  const yB = linear(scaleB.domain, [H, 0])
  const yFor = (p: (typeof shown)[number]) => (p === a || together ? yA : yB)

  const step = yearStep(range)
  const years: string[] = []
  for (let y = Number(range.from.slice(0, 4)); y <= Number(range.to.slice(0, 4)); y += 1) {
    const m = `${y}-01`
    if (y % step === 0 && m >= range.from && m <= range.to) years.push(m)
  }
  const recs = recessions.filter((r) => r.trough >= range.from && r.start <= range.to)
  const peakPoint = peak && peak >= range.from && peak <= range.to ? a.points.find((p) => p.month === peak) : undefined
  const latest = a.points[a.points.length - 1]
  // The svg reads as one image, so the two circled points are described here.
  const description = [
    `${label}, ${monthLabel(range.from)} to ${monthLabel(range.to)}.`,
    latest ? `Latest reading, ${monthLabel(latest.month)}: ${tickLabel(latest.value)}.` : "",
    peakPoint ? `Circled: ${monthLabel(peakPoint.month)}, the month the headline counts from.` : "",
  ]

  return (
    <div className="ix-chart">
      <Legend panels={panels} recessions={hasRecessions} />
      <svg viewBox="0 0 870 310" width="100%" role="img" aria-label={description.filter(Boolean).join(" ")}>
        {recs.map((r) => {
          const x1 = x(r.start < range.from ? range.from : r.start)
          const end = addMonths(r.trough, 1)
          const x2 = x(end > range.to ? range.to : end)
          return <rect key={r.start} className="ix-recession" x={x1} y={0} width={Math.max(2, x2 - x1)} height={H} />
        })}
        <g aria-hidden="true">
          {scaleA.ticks.map((t) => (
            <g key={t}>
              <line className="curve-grid" x1={left} x2={W} y1={yA(t)} y2={yA(t)} />
              <text className="curve-axis-text" x={830} y={yA(t) + 4}>
                {tickLabel(t)}
              </text>
            </g>
          ))}
          {together ? null : (
            <g className="ix-ticks-b">
              {scaleB.ticks.map((t) => (
                <text key={t} className="curve-axis-text" x={left - 6} y={yB(t) + 4} textAnchor="end">
                  {tickLabel(t)}
                </text>
              ))}
            </g>
          )}
          <line className="ix-baseline" x1={left} x2={W} y1={H} y2={H} />
          {years.map((m) => (
            <text key={m} className="curve-axis-text" x={x(m)} y={302} textAnchor="middle">
              {m.slice(0, 4)}
            </text>
          ))}
          {threshold === undefined ? null : <line className="ix-threshold" x1={left} x2={W} y1={yA(threshold)} y2={yA(threshold)} />}
        </g>
        {shown
          .filter((p) => p.points.length > 0)
          // The main line draws last, on top.
          .sort((p, q) => (p === a ? 1 : q === a ? -1 : 0))
          .map((p) => {
            const y = yFor(p)
            const parts = runs(p.points, p.panel.quarterly ? QUARTER : 1).map((run) => run.map((pt) => [x(pt.month), y(pt.value)] as const))
            return <Line key={p.panel.label} className={`ix-line-${p.panel.color}`} parts={parts} />
          })}
        {peakPoint ? <circle className="ix-peak" cx={x(peakPoint.month)} cy={yA(peakPoint.value)} r={4} /> : null}
        {latest ? <circle className="ix-latest" cx={x(latest.month)} cy={yA(latest.value)} r={4.5} /> : null}
      </svg>
    </div>
  )
}
