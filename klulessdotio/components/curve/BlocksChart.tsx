"use client"

import { motion, useReducedMotion } from "framer-motion"
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react"
import { tooltipText } from "@/lib/curve/blockView"
import type { Block } from "@/lib/curve/math"
import type { Curve } from "@/lib/curve/types"
import { BAR_STAGGER, CURVE_DRAW, FADE } from "@/lib/motion"
import { Axis } from "./charts/Axis"
import { LinePath } from "./charts/LinePath"
import { Marker } from "./charts/Marker"
import { Tooltip } from "./charts/Tooltip"
import { useWidth } from "./charts/fitFrame"
import { chartFrame, H, PLOT, W, Y_LABEL_X, type ChartFrame } from "./blocksFrame"

export type BlocksChartProps = {
  now: readonly Block[]
  then: readonly Block[]
  curve: Curve
  curveThen: Curve
  spot: (t: number) => number
  /** Drawn stronger: the hovered or focused block, else the resting one. Visual only. */
  emphasis: string | null
  /** The block that is actually selected, announced as pressed. */
  pressed: string | null
  /** Which blocks carry a name and rate above them. */
  labels: "all" | "top" | "none"
  dots: boolean
  /** A dashed guide at a cut being previewed. */
  guide: number | null
  motionKey: string
  onSelect: (name: string) => void
  onHover: (name: string | null) => void
}

const TIP_HALF = 100
// The tooltip is about 82px tall and sits 10px above its point; nearer the top than this it would be cut off.
const TIP_ROOM = 110

type View = { left: number; right: number }

/**
 * Centre a tooltip of half-width `half` on x, but never past either edge of a box `width` wide,
 * nor of the part of it on screen (`view`) when the chart scrolls sideways on a phone.
 */
export function clampTip(x: number, width: number, half: number, view: View = { left: 0, right: width }): number {
  const lo = Math.max(0, view.left)
  const hi = Math.min(width, view.right)
  const inView = hi - lo <= half * 2 ? (lo + hi) / 2 : Math.min(Math.max(x, lo + half), hi - half)
  return width <= half * 2 ? width / 2 : Math.min(Math.max(inView, half), width - half)
}

/** Above its point, or below it when the point is too near the top of the chart for the tooltip to fit. */
export const tipPlace = (y: number): "above" | "below" => (y < TIP_ROOM ? "below" : "above")

/** The part of the chart box on screen, in the box's own pixels. All of it unless the chart scrolls inside its card. */
function onScreen(box: HTMLElement): View {
  const inner = box.getBoundingClientRect()
  const outer = (box.parentElement ?? box).getBoundingClientRect()
  return { left: outer.left - inner.left, right: outer.right - inner.left }
}

function blockPath(x0: number, x1: number, top: number): string {
  const r = Math.max(0, Math.min(4, (x1 - x0) / 2, PLOT.bottom - top))
  return `M${x0},${PLOT.bottom}V${top + r}Q${x0},${top} ${x0 + r},${top}H${x1 - r}Q${x1},${top} ${x1},${top + r}V${PLOT.bottom}Z`
}

type BlockProps = { block: Block; then?: Block; index: number; f: ChartFrame; strong: boolean; pressed: boolean; label: boolean; k: number } & Pick<
  BlocksChartProps,
  "onSelect" | "onHover"
>

function BlockShape({ block, then, index, f, strong, pressed, label, k, onSelect, onHover }: BlockProps) {
  const reduced = useReducedMotion()
  const x0 = f.x(block.from) + 1
  const x1 = f.x(block.to) - 1
  const top = f.y(block.rate)
  const rate = `${block.rate.toFixed(2)}%`
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return
    e.preventDefault()
    onSelect(block.name)
  }
  return (
    <g
      data-block={block.name}
      className={`curve-block curve-block--${block.segment}${strong ? " is-strong" : ""}`}
      role="button"
      tabIndex={0}
      aria-label={`${block.name}, ${rate}`}
      aria-pressed={pressed}
      onClick={() => onSelect(block.name)}
      onKeyDown={onKey}
      onMouseEnter={() => onHover(block.name)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(block.name)}
      onBlur={() => onHover(null)}
    >
      <motion.g
        style={{ originY: 1 }}
        initial={reduced ? false : { scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ ...CURVE_DRAW, delay: index * BAR_STAGGER }}
      >
        <path className="curve-block-fill" d={blockPath(x0, x1, top)} />
        <line className="curve-block-top" x1={x0} x2={x1} y1={top} y2={top} />
      </motion.g>
      {then && <line className="curve-block-then" x1={x0 + 2} x2={x1 - 2} y1={f.y(then.rate)} y2={f.y(then.rate)} />}
      {label && (
        <motion.g initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ ...FADE, delay: 0.3 }}>
          <text className="curve-block-name" x={(x0 + x1) / 2} y={top - 24 * k} textAnchor="middle">
            {block.name}
          </text>
          <text className="curve-block-rate" x={(x0 + x1) / 2} y={top - 9 * k} textAnchor="middle">
            {rate}
          </text>
        </motion.g>
      )}
    </g>
  )
}

function YGrid({ f }: { f: ChartFrame }) {
  return (
    <g aria-hidden="true">
      {f.ticks.map((v) => (
        <g key={v}>
          <line className="curve-grid" x1={PLOT.left} x2={PLOT.right} y1={f.y(v)} y2={f.y(v)} />
          <text className="curve-axis-text" x={Y_LABEL_X} y={f.y(v)} dominantBaseline="middle">
            {`${v.toFixed(2)}%`}
          </text>
        </g>
      ))}
    </g>
  )
}

type OverlayProps = { f: ChartFrame; top: Block | null; guide: number | null; dots: boolean; k: number }

/** Drawn over the blocks: the yearly peak label, the add-a-cut guide, both spot curves and the tenor axis. */
function Overlay({ f, top, guide, dots, k }: OverlayProps) {
  return (
    <>
      {top && (
        <text className="curve-block-name" x={(f.x(top.from) + f.x(top.to)) / 2} y={f.y(top.rate) - 10 * k} textAnchor="middle">
          {`${top.name} ${top.rate.toFixed(2)}%`}
        </text>
      )}
      {guide !== null && <line className="curve-guide" x1={f.x(guide)} x2={f.x(guide)} y1={PLOT.top} y2={PLOT.bottom} />}
      <LinePath points={f.thenPoints} color="var(--curve-then)" dashed />
      <LinePath points={f.nowPoints} color="var(--curve-ink)" />
      {dots && f.nowPoints.map(([cx, cy]) => <Marker key={cx} cx={cx} cy={cy} r={4} color="var(--curve-ink)" />)}
      <g transform={`translate(0, ${PLOT.bottom + 10})`}>
        <Axis orientation="x" ticks={f.xTicks} length={0} />
      </g>
    </>
  )
}

type TipProps = { block: Block; f: ChartFrame; width: number; view: View; spot: (t: number) => number }

/** The hover tooltip over a block's top edge, kept inside the chart's width and the part of it on screen. */
function BlockTip({ block, f, width, view, spot }: TipProps) {
  const scale = width / W
  const y = f.y(block.rate) * scale
  return (
    <Tooltip x={clampTip(((f.x(block.from) + f.x(block.to)) / 2) * scale, width, TIP_HALF, view)} y={y} place={tipPlace(y)}>
      <span className="curve-tip-head">
        <strong>{block.name}</strong>
        <span className="curve-num">{`${block.rate.toFixed(2)}%`}</span>
      </span>
      <span className="curve-tip-text">{tooltipText(block, spot)}</span>
    </Tooltip>
  )
}

/** The spot curve with its forward blocks underneath, today's solid and the compare day's dashed. */
export function BlocksChart(props: BlocksChartProps) {
  const { now, then, spot, emphasis, pressed, labels, dots, guide, motionKey, onSelect, onHover } = props
  const f = chartFrame(props.curve, props.curveThen, [...now, ...then].map((b) => b.rate))
  const box = useRef<HTMLDivElement>(null)
  // Drawn narrower than its design width (a phone, a midsize window), the chart's text is set larger in viewBox units
  // so it keeps its CSS size on screen. Label room and offsets grow with it.
  const [svgRef, drawn] = useWidth<SVGSVGElement>()
  const k = drawn && drawn < W ? W / drawn : 1
  const [tip, setTip] = useState<{ name: string; width: number; view: View } | null>(null)
  const tipBlock = tip ? now.find((b) => b.name === tip.name) : undefined
  const top = labels === "top" && now.length > 0 ? now.reduce((a, b) => (b.rate > a.rate ? b : a)) : null
  const hover = (name: string | null) => {
    const el = box.current
    setTip(name === null || !el ? null : { name, width: el.clientWidth, view: onScreen(el) })
    onHover(name)
  }
  return (
    <figure className="curve-chart" aria-label="Blocks chart">
      <div className="curve-chart-inner" ref={box}>
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="curve-chart-svg" style={{ "--curve-text-k": k } as CSSProperties}>
          <YGrid f={f} />
          <g key={motionKey}>
            {now.map((b, i) => (
              <BlockShape
                key={b.name}
                block={b}
                then={then[i]}
                index={i}
                f={f}
                strong={b.name === emphasis}
                pressed={b.name === pressed}
                label={labels === "all" && f.x(b.to) - f.x(b.from) >= 40 * k}
                k={k}
                onSelect={onSelect}
                onHover={hover}
              />
            ))}
          </g>
          <Overlay f={f} top={top} guide={guide} dots={dots} k={k} />
        </svg>
        {tip && tipBlock && <BlockTip block={tipBlock} f={f} width={tip.width} view={tip.view} spot={spot} />}
      </div>
    </figure>
  )
}
