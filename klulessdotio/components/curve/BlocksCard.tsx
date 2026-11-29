"use client"

import { motion, useReducedMotion } from "framer-motion"
import { useRef, useState, type ReactNode } from "react"
import { spotAt, yearPercentile } from "@/lib/curve/blockView"
import { fmtDay } from "@/lib/curve/copy/format"
import { blocks, type Block } from "@/lib/curve/math"
import type { Preset } from "@/lib/curve/query"
import { chipCuts, presetCuts, sameYears, withCut } from "@/lib/curve/tenor"
import type { CurveSnapshot } from "@/lib/curve/types"
import { GROW } from "@/lib/motion"
import { ADD_CUT_ID, AddCut } from "./AddCut"
import { BlockDetail } from "./BlockDetail"
import { BlockList, YearlySummary } from "./BlockSide"
import { BlocksChart } from "./BlocksChart"
import { CutsRow } from "./CutsRow"
import { useReturnFocus } from "./useReturnFocus"

type Props = {
  snapshot: CurveSnapshot
  preset: Preset
  cuts: readonly number[]
  onChange: (next: { preset: Preset; cuts: number[] }) => void
  /** The share menu, placed bottom right of the card. Task 12 fills it. */
  share?: ReactNode
}

const DEFAULT_BLOCK = "5Y5Y"
const DEFAULT_YEAR = 5
const MAX_LABELLED = 8

// The clicked block, else 5Y5Y, else whichever block spans year 5.
function resolve(list: readonly Block[], selected: string | null): Block | undefined {
  return (
    list.find((b) => b.name === selected) ??
    list.find((b) => b.name === DEFAULT_BLOCK) ??
    list.find((b) => b.from <= DEFAULT_YEAR && DEFAULT_YEAR < b.to) ??
    list[0]
  )
}

const highest = (list: readonly Block[]) => (list.length > 0 ? list.reduce((a, b) => (b.rate > a.rate ? b : a)) : undefined)

/** Everything the card draws for a preset and cuts: the blocks now and then, the spot curve and the block in focus. */
function useBlocks(snapshot: CurveSnapshot, preset: Preset, cuts: readonly number[], selected: string | null, hovered: string | null) {
  const plan = presetCuts(preset, cuts)
  const now = blocks(snapshot.curve, plan.cuts, plan.smooth)
  const then = blocks(snapshot.curveThen, plan.cuts, plan.smooth)
  const detailed = preset === "classic" || preset === "custom"
  const chosen = detailed ? resolve(now, selected) : undefined
  const resting = detailed ? chosen?.name : preset === "yearly" ? highest(now)?.name : selected
  return {
    plan,
    now,
    then,
    detailed,
    chosen,
    spot: spotAt(snapshot.curve, plan.smooth),
    percentile: chosen ? yearPercentile(snapshot.history.curves, plan.cuts, plan.smooth, chosen) : null,
    emphasis: hovered ?? resting ?? null,
    // Only a real selection is announced as pressed; hover and keyboard focus are visual only.
    pressed: detailed ? (chosen?.name ?? null) : selected,
    motionKey: `${preset}:${plan.cuts.join(",")}`,
  }
}

function Legend({ compareLabel }: { compareLabel: string }) {
  return (
    <ul className="curve-legend" aria-label="Legend">
      <li>
        <span className="curve-legend-line" aria-hidden="true" />
        Spot yield
      </li>
      <li>
        <span className="curve-legend-block" aria-hidden="true" />
        Forward block
      </li>
      <li>
        <span className="curve-legend-dash" aria-hidden="true" />
        <span className="curve-num">{compareLabel}</span>
      </li>
    </ul>
  )
}

function CardHead({ compareLabel }: { compareLabel: string }) {
  return (
    <div className="curve-card-head">
      <div>
        <h2 id="curve-blocks-title">Blocks</h2>
        <p>Each block is a forward rate. Chained together, they make the curve.</p>
      </div>
      <Legend compareLabel={compareLabel} />
    </div>
  )
}

/** Adding and removing cuts. Any edit turns the preset to Custom; a new cut starts from Classic unless Custom is already on. */
function useCutEdits(preset: Preset, cuts: readonly number[], onChange: Props["onChange"]) {
  const [adding, setAdding] = useState(false)
  const [guide, setGuide] = useState<number | null>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  useReturnFocus(adding, toggleRef)
  const base = chipCuts(preset === "custom" ? "custom" : "classic", cuts)
  const close = () => {
    setAdding(false)
    setGuide(null)
  }
  return {
    adding,
    toggleRef,
    guide,
    base,
    setGuide,
    close,
    toggle: () => (adding ? close() : setAdding(true)),
    add: (years: number) => {
      onChange({ preset: "custom", cuts: withCut(base, years) })
      close()
    },
    remove: (cut: number) => onChange({ preset: "custom", cuts: chipCuts(preset, cuts).filter((c) => !sameYears(c, cut)) }),
  }
}

/** Eases a side panel open each time its content changes. */
function Reveal({ id, children }: { id: string; children: ReactNode }) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      key={id}
      className="curve-side"
      initial={reduced ? false : { opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={GROW}
    >
      {children}
    </motion.div>
  )
}

type SideProps = { view: ReturnType<typeof useBlocks>; preset: Preset; compareLabel: string; addCut: ReactNode }

/** Beside the chart: the add-a-cut picker while it is open, else the list, the yearly summary or the chosen block. */
function SidePanel({ view, preset, compareLabel, addCut }: SideProps) {
  const chosen = view.chosen
  if (addCut) return <Reveal id="add">{addCut}</Reveal>
  if (preset === "tenor")
    return (
      <Reveal id="list">
        <BlockList blocks={view.now} emphasis={view.emphasis} />
      </Reveal>
    )
  if (preset === "yearly")
    return (
      <Reveal id="yearly">
        <YearlySummary blocks={view.now} />
      </Reveal>
    )
  if (!chosen) return null
  return (
    <Reveal id={`detail-${chosen.name}`}>
      <BlockDetail
        block={chosen}
        then={view.then.find((b) => sameYears(b.from, chosen.from))}
        spot={view.spot}
        compareLabel={compareLabel}
        percentile={view.percentile}
      />
    </Reveal>
  )
}

/** The curve as a chain of forward blocks, with the chosen block's detail and the cuts that make the chain. */
export function BlocksCard({ snapshot, preset, cuts, onChange, share }: Props) {
  const [selected, setSelected] = useState<string | null>(null)
  const [hovered, setHovered] = useState<string | null>(null)
  const view = useBlocks(snapshot, preset, cuts, selected, hovered)
  const compareLabel = fmtDay(snapshot.compare, snapshot.asof)
  const edit = useCutEdits(preset, cuts, onChange)
  return (
    <section className="curve-card curve-blocks" aria-labelledby="curve-blocks-title">
      <CardHead compareLabel={compareLabel} />
      <div className="curve-blocks-body">
        <BlocksChart
          now={view.now}
          then={view.then}
          curve={snapshot.curve}
          curveThen={snapshot.curveThen}
          spot={view.spot}
          emphasis={view.emphasis}
          pressed={view.pressed}
          labels={preset === "yearly" ? "top" : view.now.length <= MAX_LABELLED ? "all" : "none"}
          dots={preset !== "yearly"}
          guide={edit.adding ? edit.guide : null}
          motionKey={view.motionKey}
          onSelect={setSelected}
          onHover={setHovered}
        />
        <SidePanel
          view={view}
          preset={preset}
          compareLabel={compareLabel}
          addCut={edit.adding ? <AddCut curve={snapshot.curve} base={edit.base} onAdd={edit.add} onClose={edit.close} onPreview={edit.setGuide} /> : null}
        />
      </div>
      <CutsRow
        preset={preset}
        chips={view.detailed ? chipCuts(preset, cuts) : []}
        adding={edit.adding}
        addRef={edit.toggleRef}
        addId={ADD_CUT_ID}
        showCustom={preset === "custom" || cuts.length > 0}
        onToggleAdd={edit.toggle}
        onRemove={edit.remove}
        onPreset={(p) => onChange({ preset: p, cuts: [...cuts] })}
        share={share}
      />
    </section>
  )
}
