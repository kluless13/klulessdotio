import type { Flag } from "./Field"
import type { Gap, GapId, SectionState } from "./rules"

/**
 * What a field shows under it. Missing details go amber once their section needs you;
 * wrong things go rose. Card fields only turn amber after someone has tried to pay.
 */
export function flagFor(
  id: GapId,
  gaps: readonly Gap[],
  opts: { sectionState: SectionState; attempted: boolean; showInvalid?: boolean },
): Flag {
  const gap = gaps.find((g) => g.id === id)
  if (!gap) return null
  if (gap.kind === "invalid") return opts.showInvalid === false && !opts.attempted ? null : { tone: "rose", text: gap.reason }
  if (gap.section === "card") return opts.attempted ? { tone: "amber", text: gap.reason } : null
  return opts.sectionState === "needs" ? { tone: "amber", text: gap.reason } : null
}
