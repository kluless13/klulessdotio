"use client"

import { useRef, type KeyboardEvent } from "react"
import { pinRadius, type Place } from "@/lib/robots/data"
import { useViewBox } from "./useViewBox"

export type Country = { id: string | null; name: string; d: string }
export type Selection = { kind: "place"; key: string } | { kind: "country"; iso: string } | null

type Props = {
  width: number
  height: number
  sphere: string
  countries: Country[]
  places: Record<string, Place>
  pins: { key: string; count: number }[]
  arcs: { key: string; d: string }[]
  active: ReadonlySet<string>
  selection: Selection
  onSelect: (s: Selection) => void
}

const pressKeys = (fn: () => void) => (e: KeyboardEvent) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault()
    fn()
  }
}

/** The world, the arcs between places and a pin per place. Pins and lines keep their on-screen size as you zoom. */
export function MapCanvas({ width, height, sphere, countries, places, pins, arcs, active, selection, onSelect }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { view, zoom, zoomBy, focus, reset, wasDrag, handlers } = useViewBox(svgRef, width, height)
  const selectedPlace = selection?.kind === "place" ? selection.key : null
  const selectedCountry = selection?.kind === "country" ? selection.iso : null
  const touching = (arcKey: string) => (selectedPlace ? arcKey.split(">").includes(selectedPlace) : selectedCountry ? arcKey.split(">").some((k) => places[k].country === selectedCountry) : false)

  const pickPlace = (key: string) => {
    if (wasDrag()) return
    onSelect(selectedPlace === key ? null : { kind: "place", key })
    focus(places[key].x, places[key].y, 2.5)
  }
  const pickCountry = (iso: string) => {
    if (wasDrag()) return
    onSelect(selectedCountry === iso ? null : { kind: "country", iso })
  }

  return (
    <div className="rb-map">
      <svg
        ref={svgRef}
        className="rb-map-svg"
        viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
        data-zoomed={zoom > 1.01 ? "" : undefined}
        role="group"
        aria-label="World map of robot training data and labour records. Pins are places; lines run from supplier to buyer."
        {...handlers}
        onClick={() => {
          if (!wasDrag()) onSelect(null)
        }}
      >
        <path d={sphere} className="rb-sphere" />
        <g className="rb-countries">
          {countries.map((c, i) =>
            c.id && active.has(c.id) ? (
              <path
                key={c.id}
                d={c.d}
                className="rb-country rb-country-live"
                data-selected={selectedCountry === c.id ? "" : undefined}
                onClick={(e) => {
                  e.stopPropagation()
                  pickCountry(c.id as string)
                }}
              >
                <title>{c.name}</title>
              </path>
            ) : (
              <path key={c.id ?? `${c.name}-${i}`} d={c.d} className="rb-country" />
            ),
          )}
        </g>
        <g className="rb-arcs" style={{ strokeWidth: 1.4 / zoom }}>
          {arcs.map((a) => (
            <path key={a.key} d={a.d} className="rb-arc" data-on={touching(a.key) ? "" : undefined} markerEnd="url(#rb-arrow)" />
          ))}
        </g>
        <defs>
          <marker id="rb-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse" markerUnits="strokeWidth">
            <path d="M0,1 L9,5 L0,9" className="rb-arrowhead" />
          </marker>
        </defs>
        <g className="rb-pins">
          {pins.map(({ key, count }) => {
            const p = places[key]
            const r = pinRadius(count) / Math.sqrt(zoom)
            const on = selectedPlace === key
            return (
              <g
                key={key}
                className="rb-pin"
                data-selected={on ? "" : undefined}
                data-precision={p.precision}
                transform={`translate(${p.x} ${p.y})`}
                role="button"
                tabIndex={0}
                aria-pressed={on}
                aria-label={`${p.label}: ${count} ${count === 1 ? "record" : "records"}`}
                onClick={(e) => {
                  e.stopPropagation()
                  pickPlace(key)
                }}
                onKeyDown={pressKeys(() => pickPlace(key))}
              >
                <circle r={Math.max(r + 6 / zoom, 10 / zoom)} className="rb-pin-hit" />
                <circle r={r} className="rb-pin-dot" style={{ strokeWidth: 1.5 / zoom }} />
                <title>{`${p.label}: ${count} ${count === 1 ? "record" : "records"}`}</title>
              </g>
            )
          })}
        </g>
        {selectedPlace && places[selectedPlace] ? (
          <text
            className="rb-pin-label"
            x={places[selectedPlace].x}
            y={places[selectedPlace].y - (pinRadius(pins.find((p) => p.key === selectedPlace)?.count ?? 1) + 6) / Math.sqrt(zoom)}
            style={{ fontSize: 13 / zoom, strokeWidth: 3 / zoom }}
          >
            {places[selectedPlace].label}
          </text>
        ) : null}
      </svg>
      <div className="rb-zoom" role="group" aria-label="Zoom">
        <button type="button" onClick={() => zoomBy(1.6)} aria-label="Zoom in" disabled={zoom >= 7.99}>
          +
        </button>
        <button type="button" onClick={() => zoomBy(1 / 1.6)} aria-label="Zoom out" disabled={zoom <= 1.01}>
          −
        </button>
        <button type="button" onClick={reset} aria-label="Show the whole world" disabled={zoom <= 1.01}>
          World
        </button>
      </div>
    </div>
  )
}
