import { PlanetTicket } from "../cards/PlanetTicket"
import { ReadingTicket } from "../cards/ReadingTicket"
import type { GuidePage } from "../data/guide-pages"
import { findReading } from "../data/readings"
import { otherSignsOfElement, type Sign } from "../data/signs"

/** The other two signs of the same element, and the reading that pairs with this guide. */
export function GuideRelated({ sign, page }: { sign: Sign; page: GuidePage }) {
  const pairs = findReading(page.pairsWith)
  return (
    <section className="amy-wrap guide-related" aria-label="More to read">
      <div className="guide-related-group guide-related-same">
        <h2 className="guide-related-title">The other {sign.element.toLowerCase()} signs</h2>
        <ul className="guide-related-tickets">
          {otherSignsOfElement(sign).map((other) => (
            <li key={other.id}>
              <PlanetTicket sign={other} />
            </li>
          ))}
        </ul>
      </div>
      {pairs ? (
        <div className="guide-related-group guide-related-pairs">
          <h2 className="guide-related-title">Pairs well with</h2>
          <ReadingTicket reading={pairs} variant="compact" />
        </div>
      ) : null}
    </section>
  )
}
