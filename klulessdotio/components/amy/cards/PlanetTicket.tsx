import Link from "next/link"
import type { CSSProperties } from "react"
import "@/app/amy/styles/cards-signs.css"
import { AddToBag } from "../cart/AddToBag"
import { signFacts, type Sign } from "../data/signs"
import { Glyph } from "../guides/Glyph"
import { ArrowIcon } from "../icons"

/** Planet ticket: a wide ivory ticket with the sign's glow square and two punched notches (Guide page "The other fire signs"). */
export function PlanetTicket({ sign }: { sign: Sign }) {
  const glow = { "--glow": `url(${sign.glow})` } as CSSProperties
  return (
    <article className="planet-ticket">
      <div className="planet-ticket-art" style={glow}>
        <Glyph sign={sign} size={52} strokeWidth={7} />
      </div>
      <div className="planet-ticket-name">
        <h3>{sign.name}</h3>
        <p className="planet-ticket-facts">{signFacts(sign)}</p>
      </div>
      <div className="planet-ticket-buy">
        <p className="sign-price-ink">${sign.price}</p>
        <div className="sign-window-buy">
          <AddToBag productKey={`guide:${sign.id}`} size="sm" tone="ink" />
          <Link href={sign.href} className="amy-btn sign-get-ink" aria-label={`Get the ${sign.name} guide`}>
            Get guide
            <ArrowIcon size={14} />
          </Link>
        </div>
      </div>
    </article>
  )
}
