import type { CurveCopy } from "@/lib/curve/copy"
import type { CurveSnapshot } from "@/lib/curve/types"
import type { ShareFor } from "../ShareCard"
import { InsideTenYear } from "./InsideTenYear"
import { SteepenerWatch } from "./SteepenerWatch"

type Props = { snapshot: CurveSnapshot; copy: CurveCopy; shareFor?: ShareFor }

/** The long end section's cards below its signal strip, in the spec's order. */
export function LongEnd({ snapshot, copy, shareFor }: Props) {
  return (
    <>
      <InsideTenYear snapshot={snapshot} />
      <SteepenerWatch snapshot={snapshot} copy={copy} share={shareFor?.("steepener")} />
    </>
  )
}
