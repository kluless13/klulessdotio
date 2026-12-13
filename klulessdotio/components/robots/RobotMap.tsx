"use client"

import { useMemo, useState } from "react"
import world from "@/lib/robots/world.json"
import {
  COUNTRY_NAMES,
  DATA,
  STAGES,
  arcsOf,
  countriesOf,
  filterByStage,
  placeCounts,
  recordsAtPlace,
  recordsInCountry,
  type StageKey,
} from "@/lib/robots/data"
import { MapCanvas, type Country, type Selection } from "./MapCanvas"
import { RecordCard } from "./RecordCard"

const ALL = new Set<StageKey>(STAGES.map((s) => s.key))
const PLACED = DATA.records.filter((r) => r.from.length || r.to.length)

/** Filters, the map and the panel that lists what sits under a pin or country. */
export function RobotMap() {
  const [stages, setStages] = useState<ReadonlySet<StageKey>>(ALL)
  const [selection, setSelection] = useState<Selection>(null)

  const shown = useMemo(() => filterByStage(PLACED, stages), [stages])
  const pins = useMemo(() => placeCounts(shown), [shown])
  const arcs = useMemo(() => arcsOf(shown).map((key) => ({ key, d: DATA.arcs[key] })).filter((a) => a.d), [shown])
  const active = useMemo(() => new Set(shown.flatMap((r) => countriesOf(r))), [shown])
  const stageCounts = useMemo(() => new Map(STAGES.map((s) => [s.key, PLACED.filter((r) => r.stage === s.key).length])), [])

  const listed = selection ? (selection.kind === "place" ? recordsAtPlace(shown, selection.key) : recordsInCountry(shown, selection.iso)) : []
  const heading = selection ? (selection.kind === "place" ? DATA.places[selection.key].label : COUNTRY_NAMES[selection.iso] ?? selection.iso) : null

  const toggle = (key: StageKey) =>
    setStages((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next.size ? next : ALL
    })

  return (
    <section className="rb-explorer" aria-labelledby="rb-map-title">
      <h2 id="rb-map-title" className="rb-visually-hidden">
        Map
      </h2>
      <div className="rb-filters" role="group" aria-label="Show evidence stages">
        <button type="button" className="rb-chip" aria-pressed={stages.size === ALL.size} onClick={() => setStages(ALL)}>
          All <span className="rb-num">{PLACED.length}</span>
        </button>
        {STAGES.map((s) => (
          <button
            key={s.key}
            type="button"
            className="rb-chip"
            aria-pressed={stages.size !== ALL.size && stages.has(s.key)}
            onClick={() => (stages.size === ALL.size ? setStages(new Set([s.key])) : toggle(s.key))}
            title={s.note}
          >
            {s.label} <span className="rb-num">{stageCounts.get(s.key)}</span>
          </button>
        ))}
      </div>
      <div className="rb-stage">
        <MapCanvas
          width={world.width}
          height={world.height}
          sphere={world.sphere}
          countries={world.countries as Country[]}
          places={DATA.places}
          pins={pins}
          arcs={arcs}
          active={active}
          selection={selection}
          onSelect={setSelection}
        />
        <aside className="rb-panel" aria-live="polite">
          {selection && heading ? (
            <>
              <div className="rb-panel-head">
                <h2>{heading}</h2>
                <button type="button" className="rb-panel-close" onClick={() => setSelection(null)}>
                  Close
                </button>
              </div>
              <p className="rb-panel-count">
                {listed.length} {listed.length === 1 ? "record" : "records"}
              </p>
              <ul className="rb-panel-list">
                {listed.map((r) => (
                  <RecordCard key={r.id} record={r} as="li" />
                ))}
              </ul>
            </>
          ) : (
            <div className="rb-panel-intro">
              <h2>Pick a place</h2>
              <p>Each pin is a city or country named in a record. Lines run from the people or company supplying the work to whoever takes it.</p>
              <p>Most pins sit on a head office because the source never says where the work happened. Each record says which.</p>
              <ul className="rb-top-places">
                {pins.slice(0, 8).map(({ key, count }) => (
                  <li key={key}>
                    <button type="button" onClick={() => setSelection({ kind: "place", key })}>
                      {DATA.places[key].label} <span className="rb-num">{count}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </section>
  )
}
