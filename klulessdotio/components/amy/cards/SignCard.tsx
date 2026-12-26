import Link from "next/link"
import type { CSSProperties } from "react"
import "@/app/amy/styles/cards-signs.css"
import { AddToBag } from "../cart/AddToBag"
import { signFacts, type Sign } from "../data/signs"
import { Glyph } from "../guides/Glyph"
import { ArrowIcon } from "../icons"

/** Full glow sign card (Home and Guides grid): the sign's glow fills the card, bag button before "Get guide". */
export function SignCard({ sign }: { sign: Sign }) {
  const glow = { "--glow": `url(${sign.glow})` } as CSSProperties
  return (
    <article className="sign-card" style={glow}>
      <div className="sign-card-top">
        <Glyph sign={sign} size={64} />
        <p className="sign-card-price">${sign.price}</p>
      </div>
      <div className="sign-card-body">
        <div className="sign-card-name">
          <h3>{sign.name}</h3>
          <p className="sign-card-facts">{signFacts(sign)}</p>
        </div>
        <div className="sign-card-actions">
          <AddToBag productKey={`guide:${sign.id}`} size="md" />
          <Link href={sign.href} className="amy-btn amy-btn-ivory sign-card-get" aria-label={`Get the ${sign.name} guide`}>
            Get guide
            <ArrowIcon stroke={sign.accent} />
          </Link>
        </div>
      </div>
    </article>
  )
}
