"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import type { CurveCopy } from "@/lib/curve/copy"
import { toQuery, type CurveQuery } from "@/lib/curve/query"
import type { CurveSnapshot } from "@/lib/curve/types"
import { AnyForward } from "./AnyForward"
import { BlocksCard } from "./BlocksCard"
import { Header } from "./Header"

type Props = { snapshot: CurveSnapshot; copy: CurveCopy; query: CurveQuery }

const PATH = "/curve"

/** The page link for a view. `latest` is always passed so a past as-of day is never dropped. */
export function curveHref(state: CurveQuery, latest: string): string {
  const qs = toQuery(state, latest)
  return qs ? `${PATH}?${qs}` : PATH
}

/**
 * The client root. Dates go through the router so the server rebuilds the snapshot;
 * cuts and preset stay on the client and only rewrite the URL, like CategoryFilter.
 */
export function CurveView({ snapshot, copy, query }: Props) {
  const router = useRouter()
  const [state, setState] = useState(query)
  useEffect(() => setState(query), [query])

  const navigate = (next: Partial<Pick<CurveQuery, "asof" | "vs">>) =>
    router.push(curveHref({ ...state, ...next }, snapshot.latest), { scroll: false })
  const replace = (next: Pick<CurveQuery, "preset" | "cuts">) => {
    const updated = { ...state, ...next }
    setState(updated)
    window.history.replaceState(window.history.state, "", `${curveHref(updated, snapshot.latest)}${window.location.hash}`)
  }

  return (
    <main className="curve-main">
      <Header snapshot={snapshot} caption={copy.compareCaption} asof={state.asof} vs={state.vs} onNavigate={navigate} />
      <div className="curve-sections">
        <BlocksCard snapshot={snapshot} preset={state.preset} cuts={state.cuts} onChange={replace} />
        <AnyForward curve={snapshot.curve} />
      </div>
    </main>
  )
}
