import Link from "next/link"
import type { CSSProperties } from "react"
import "@/app/amy/styles/cards-signs.css"
import { AddToBag } from "../cart/AddToBag"
import { signFacts, type Sign } from "../data/signs"
import { Glyph } from "../guides/Glyph"
import { ArrowIcon } from "../icons"

/** Glow window: an ivory compact sign card with the sign's glow in a window at the top (Readings, Reading pages). Bag before "Get guide"; on phones they stack. */
export function SignWindow({ sign }: { sign: Sign }) {
  const glow = { "--glow": `url(${sign.glow})` } as CSSProperties
  return (
    <article className="sign-window">
      <div className="sign-window-art" style={glow}>
        <Glyph sign={sign} size={64} />
      </div>
      <div className="sign-window-name">
        <h3>{sign.name}</h3>
        <p className="sign-window-facts">{signFacts(sign)}</p>
      </div>
      <div className="sign-window-foot">
        <p className="sign-price-ink">${sign.price}</p>
        <div className="sign-window-buy">
          <AddToBag productKey={`guide:${sign.id}`} size="sm" tone="ink" />
          <Link href={sign.href} className="amy-btn sign-get-ink" aria-label={`Get the ${sign.name} guide`}>
            Get guide
            <span className="sign-window-price"> · ${sign.price}</span>
            <ArrowIcon size={14} />
          </Link>
        </div>
      </div>
    </article>
  )
}
