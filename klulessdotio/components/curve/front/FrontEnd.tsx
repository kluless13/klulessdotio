import type { CurveCopy } from "@/lib/curve/copy"
import type { Fe } from "@/lib/curve/query"
import type { CurveSnapshot } from "@/lib/curve/types"
import { BillsVsSofr } from "./BillsVsSofr"
import { Expectations } from "./Expectations"
import { Stir } from "./Stir"
import { TwoYearVsFed } from "./TwoYearVsFed"

type Props = { snapshot: CurveSnapshot; copy: CurveCopy; fe: Fe; onFe: (fe: Fe) => void }

/** The front end section's cards below its signal strip, in the spec's order. */
export function FrontEnd({ snapshot, copy, fe, onFe }: Props) {
  return (
    <>
      <Expectations snapshot={snapshot} copy={copy} />
      <TwoYearVsFed snapshot={snapshot} copy={copy} fe={fe} onFe={onFe} />
      <BillsVsSofr snapshot={snapshot} copy={copy} />
      <Stir snapshot={snapshot} />
    </>
  )
}
