import Link from "next/link"
import { SignWindow } from "../cards/SignWindow"
import { BASE } from "../data/site"
import { findSign, type Sign } from "../data/signs"

const FIRST_SIGNS = ["aries", "taurus", "gemini", "cancer"]

const signs = (ids: readonly string[]): Sign[] => ids.map(findSign).filter((s): s is Sign => s !== undefined)

/** Four sign guides under a heading, with a link to all twelve. Used under the readings. */
export function RelatedGuides({
  id,
  title,
  intro,
  ids = FIRST_SIGNS,
}: {
  id: string
  title: string
  intro: string
  ids?: readonly string[]
}) {
  return (
    <section className="amy-wrap rd-section" aria-labelledby={id}>
      <div className="rd-head">
        <div className="rd-head-text">
          <h2 id={id} className="rd-h2">
            {title}
          </h2>
          <p>{intro}</p>
        </div>
        <Link href={`${BASE}/guides`} className="rd-more">
          All 12 guides →
        </Link>
      </div>
      <ul className="rd-row rd-row-signs">
        {signs(ids).map((sign) => (
          <li key={sign.id}>
            <SignWindow sign={sign} />
          </li>
        ))}
      </ul>
    </section>
  )
}
