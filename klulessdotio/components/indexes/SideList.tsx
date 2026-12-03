import Link from "next/link"
import { INDEXES, type IndexDef, type Tier } from "@/lib/indexes/catalogue"
import { ScrollToCurrent } from "./ScrollToCurrent"

type Props = { current: string | null; notes: Record<string, string> }

const GROUPS: { tier: Tier; heading: string; aside?: string }[] = [
  { tier: "yardstick", heading: "The yardstick" },
  { tier: "lead", heading: "Real data, our lead times", aside: "called" },
  { tier: "data", heading: "Real data" },
  { tier: "story", heading: "Stories and superstitions" },
]

export const hrefFor = (slug: string) => (slug === "sahm" ? "/indexes" : `/indexes/${slug}`)

function Row({ def, current, note }: { def: IndexDef; current: boolean; note?: string }) {
  return (
    <li>
      <Link href={hrefFor(def.slug)} className="ix-row" aria-current={current ? "page" : undefined} data-tier={def.tier}>
        <span className="ix-row-name">
          {def.name}
          {def.tier === "yardstick" ? <span className="ix-row-sub">{def.hook}</span> : null}
        </span>
        {note ? <span className={def.tier === "lead" || def.tier === "yardstick" ? "ix-row-note curve-num" : "ix-row-note"}>{note}</span> : null}
      </Link>
    </li>
  )
}

/** Every index, grouped by how real its evidence is. Under 760px wide it becomes a row of chips you can swipe. */
export function SideList({ current, notes }: Props) {
  return (
    <nav className="ix-list" aria-label="Folk indexes">
      {GROUPS.map(({ tier, heading, aside }) => (
        <div key={tier} className="ix-list-group" data-tier={tier}>
          <p className="ix-list-head">
            <span className="ix-list-heading">{heading}</span>
            {aside ? <span className="ix-list-aside">{aside}</span> : null}
          </p>
          <ul>
            {INDEXES.filter((def) => def.tier === tier).map((def) => (
              <Row key={def.slug} def={def} current={current === def.slug} note={notes[def.slug]} />
            ))}
          </ul>
        </div>
      ))}
      <ScrollToCurrent current={current} />
    </nav>
  )
}
