"use client"

import { useEffect, useMemo, useState } from "react"
import { multiplyTrace } from "@/lib/bitcoin/toy-curve"
import { CurveFigure } from "./CurveFigure"
import { useHopPlayer } from "./useHopPlayer"
import { useReducedMotion } from "./useReducedMotion"

const MAX_K = 78

const clampK = (n: number) => (Number.isFinite(n) ? Math.min(MAX_K, Math.max(1, Math.round(n))) : 1)

/** A different whole number from 2 to 78. */
function randomKey(current: number): number {
  const pick = 2 + Math.floor(Math.random() * (MAX_K - 1))
  return pick === current ? (pick === MAX_K ? 2 : pick + 1) : pick
}

/** Private key × G = public key: pick k, then step or play the double-and-add hops around the curve. */
export function KeyStepper({ initialK = 29 }: { initialK?: number }) {
  const [k, setK] = useState(initialK)
  const reduced = useReducedMotion()
  const trace = useMemo(() => multiplyTrace(k), [k])
  const player = useHopPlayer(trace.length, { reduced })
  const { reset } = player

  useEffect(() => reset(), [k, reset])

  const current = trace[Math.min(player.shown, trace.length) - 1]
  const status = current.point ? `${current.k}G = (${current.point.x}, ${current.point.y})` : `${current.k}G`
  const atEnd = player.shown >= trace.length

  return (
    <div className="bq-stepper">
      <CurveFigure size={480} hops={trace} shown={player.shown} reduced={reduced} />
      <p className="bq-sr" role="status" aria-live="polite">
        {`Hop ${player.shown} of ${trace.length}: ${status}`}
      </p>
      <div className="bq-controls">
        <div className="bq-pill">
          <label htmlFor="bq-k" className="bq-small">
            private key k
          </label>
          <input
            id="bq-k"
            type="number"
            min={1}
            max={MAX_K}
            value={k}
            aria-label="Private key k"
            className="bq-num bq-k-input"
            onChange={(e) => setK(clampK(Number(e.target.value)))}
          />
          <button type="button" className="bq-round" aria-label="Decrease k" onClick={() => setK((v) => clampK(v - 1))}>
            −
          </button>
          <button type="button" className="bq-round" aria-label="Increase k" onClick={() => setK((v) => clampK(v + 1))}>
            +
          </button>
        </div>
        <button type="button" className="bq-button" onClick={player.step} disabled={atEnd}>
          Step
        </button>
        {reduced ? null : (
          <button type="button" className="bq-button bq-button-main" onClick={player.playing ? player.pause : player.play}>
            {player.playing ? "Pause" : "Play"}
          </button>
        )}
        <button type="button" className="bq-button bq-button-quiet" onClick={() => setK((v) => randomKey(v))}>
          Random key
        </button>
      </div>
      <dl className="bq-counters">
        <div>
          <dt className="bq-num bq-secret" data-testid="hops-forward">
            {trace.length - 1}
          </dt>
          <dd>hops forward</dd>
        </div>
        <div>
          <dt className="bq-num" data-testid="guesses-back">{`up to ${k}`}</dt>
          <dd>guesses backwards</dd>
        </div>
      </dl>
    </div>
  )
}
