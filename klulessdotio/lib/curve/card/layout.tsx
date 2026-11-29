import type { CardContent } from "./types"
import { CardVisual, INK, TONES } from "./visuals"

/** The share PNG's size: 16:9 at 1200 wide. */
export const CARD_SIZE = { width: 1200, height: 675 } as const
export const SANS = "Instrument Sans"
export const MONO = "Geist Mono"

const SOFT = "#101A2EB3"
const FAINT = "#101A2E99"
const MUTED = "#101A2E8C"
// The value shrinks for longer headlines such as "~3 hikes" so it never crowds the read.
const valueSize = (value: string) => (value.length <= 6 ? 96 : value.length <= 8 ? 80 : 64)

function Head({ content }: { content: CardContent }) {
  const color = TONES[content.tone]
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: color }} />
        <div style={{ fontSize: 20, lineHeight: "24px", color: INK }}>{content.title}</div>
        {content.chip ? (
          <div style={{ display: "flex", padding: "4px 11px", borderRadius: 7, border: `1px solid ${color}59`, backgroundColor: `${color}1F`, fontSize: 15, lineHeight: "18px", color: INK }}>
            {content.chip}
          </div>
        ) : null}
      </div>
      <div style={{ fontFamily: MONO, fontSize: 16, lineHeight: "20px", color: FAINT }}>{content.date}</div>
    </div>
  )
}

function Headline({ content }: { content: CardContent }) {
  const size = valueSize(content.value)
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 40 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, flexShrink: 0 }}>
        <div style={{ fontFamily: MONO, fontSize: size, lineHeight: `${size + 4}px`, letterSpacing: "-0.03em", color: INK }}>{content.value}</div>
        {content.caption ? <div style={{ fontSize: 22, lineHeight: "28px", color: SOFT }}>{content.caption}</div> : null}
      </div>
      {content.read ? (
        <div style={{ display: "flex", flex: 1, paddingBottom: 6, fontSize: 22, lineHeight: "31px", color: INK, maxHeight: 130, overflow: "hidden" }}>{content.read}</div>
      ) : null}
    </div>
  )
}

function Footer({ content }: { content: CardContent }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24, paddingTop: 14, borderTop: "1px solid #101A2E14" }}>
      <div style={{ fontSize: 16, lineHeight: "20px", color: INK, flexShrink: 0 }}>{content.footer}</div>
      {content.note ? <div style={{ fontSize: 14, lineHeight: "18px", color: MUTED, textAlign: "right" }}>{content.note}</div> : null}
    </div>
  )
}

/** One share card, matched to the Paper board "Share PNG / long end signal": a frosted card on the sky with the headline, a read, a chart and the source. */
export function CardImage({ content, sky }: { content: CardContent; sky: string }) {
  const { width, height } = CARD_SIZE
  return (
    <div style={{ display: "flex", position: "relative", width, height, padding: 40, fontFamily: SANS, backgroundColor: "#8FB6E3" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={sky} alt="" width={width} height={height} style={{ position: "absolute", top: 0, left: 0, objectFit: "cover" }} />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          flex: 1,
          padding: "36px 40px 30px",
          borderRadius: 28,
          border: "1px solid #FFFFFF",
          backgroundColor: "#FFFFFFD9",
          boxShadow: "0 12px 30px #141E3C14",
        }}
      >
        <Head content={content} />
        <Headline content={content} />
        <div style={{ display: "flex", flexShrink: 0 }}>
          <CardVisual visual={content.visual} tone={content.tone} />
        </div>
        <Footer content={content} />
      </div>
    </div>
  )
}
