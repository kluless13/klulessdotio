import type { CSSProperties } from "react"
import type { GuidePage } from "../data/guide-pages"
import { rulerLine, type Sign } from "../data/signs"
import { Glyph } from "./Glyph"
import { GuideBuy } from "./GuideBuy"

/** Hero C: the sign's own glow as a centred panel, with Amy's one-line intro above the buttons. */
export function GuideHero({ sign, page }: { sign: Sign; page: GuidePage }) {
  const look = {
    "--hero-image": `url(${page.heroImage ?? sign.glow})`,
    "--hero-shade": page.heroShade ?? "radial-gradient(ellipse 45% 50% at 50% 50%, #14101c47 0%, #14101c00 100%)",
  } as CSSProperties
  return (
    <section className="amy-wrap guide-hero" aria-labelledby="guide-title">
      <div className="guide-hero-panel" style={look}>
        <Glyph sign={sign} size={88} strokeWidth={5.5} heroArt />
        <h1 id="guide-title" className="guide-hero-name">
          {sign.name}
        </h1>
        <p className="guide-hero-facts">{rulerLine(sign)}</p>
        <p className="guide-hero-intro">{page.intro}</p>
        <GuideBuy sign={sign} />
      </div>
    </section>
  )
}
