"use client"

import type { CurveCopy } from "@/lib/curve/copy"
import type { CurveQuery } from "@/lib/curve/query"
import type { CurveSnapshot } from "@/lib/curve/types"

type Props = { snapshot: CurveSnapshot; copy: CurveCopy; query: CurveQuery }

/** Placeholder shell until the real view lands. */
export function CurveView({ snapshot }: Props) {
  return (
    <main className="curve-main">
      <h1>Curve blocks</h1>
      <p>As of {snapshot.asof}</p>
    </main>
  )
}
