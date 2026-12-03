import type { IndexDef } from "@/lib/indexes/catalogue"
import type { Headline } from "@/lib/indexes/headline"

/** Title, one-line hook, and the big number: the live headline, or a sourced figure for indexes without live data. */
export function IndexHeader({ def, headline }: { def: IndexDef; headline: Headline }) {
  const big = headline ?? def.figure ?? null
  return (
    <div className="ix-head">
      <div className="ix-head-text">
        <h2>{def.name}</h2>
        <p className={def.tier === "story" ? "ix-hook ix-hook-story" : "ix-hook"}>{def.hook}</p>
      </div>
      {big ? (
        <div className="ix-head-figure">
          <span className="ix-head-value curve-num">{big.value}</span>
          <span className="ix-head-caption">{big.caption}</span>
        </div>
      ) : null}
    </div>
  )
}
