import type { CurveCopy } from "@/lib/curve/copy"
import type { CurveSnapshot } from "@/lib/curve/types"
import { InsideTenYear } from "./InsideTenYear"
import { SteepenerWatch } from "./SteepenerWatch"

type Props = { snapshot: CurveSnapshot; copy: CurveCopy }

/** The long end section's cards below its signal strip, in the spec's order. */
export function LongEnd({ snapshot, copy }: Props) {
  return (
    <>
      <InsideTenYear snapshot={snapshot} />
      <SteepenerWatch snapshot={snapshot} copy={copy} />
    </>
  )
}
