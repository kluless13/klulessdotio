import type { CardTheme } from "./theme"
import type { CardContent } from "./types"
import { CardVisual } from "./visuals"

/** The share PNG's size: 16:9 at 1200 wide. */
export const CARD_SIZE = { width: 1200, height: 675 } as const
export const SANS = "Instrument Sans"
export const MONO = "Geist Mono"

// The value shrinks for longer headlines such as "~3 hikes" so it never crowds the read.
const valueSize = (value: string) => (value.length <= 6 ? 96 : value.length <= 8 ? 80 : 64)

type Part = { content: CardContent; theme: CardTheme }

function Head({ content, theme }: Part) {
  const color = theme.seg[content.tone]
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: color }} />
        <div style={{ fontSize: 20, lineHeight: "24px", color: theme.ink }}>{content.title}</div>
        {content.chip ? (
          <div style={{ display: "flex", padding: "4px 11px", borderRadius: 7, border: `1px solid ${color}59`, backgroundColor: `${color}1F`, fontSize: 15, lineHeight: "18px", color: theme.ink }}>
            {content.chip}
          </div>
        ) : null}
      </div>
      <div style={{ fontFamily: MONO, fontSize: 16, lineHeight: "20px", color: theme.faint }}>{content.date}</div>
    </div>
  )
}

function Headline({ content, theme }: Part) {
  const size = valueSize(content.value)
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 40 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, flexShrink: 0 }}>
        <div style={{ fontFamily: MONO, fontSize: size, lineHeight: `${size + 4}px`, letterSpacing: "-0.03em", color: theme.ink }}>{content.value}</div>
        {content.caption ? <div style={{ fontSize: 22, lineHeight: "28px", color: theme.soft }}>{content.caption}</div> : null}
      </div>
      {content.read ? (
        <div style={{ display: "flex", flex: 1, paddingBottom: 6, fontSize: 22, lineHeight: "31px", color: theme.ink, maxHeight: 130, overflow: "hidden" }}>{content.read}</div>
      ) : null}
    </div>
  )
}

function Footer({ content, theme }: Part) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24, paddingTop: 14, borderTop: `1px solid ${theme.rule}` }}>
      <div style={{ fontSize: 16, lineHeight: "20px", color: theme.ink, flexShrink: 0 }}>{content.footer}</div>
      {content.note ? <div style={{ fontSize: 14, lineHeight: "18px", color: theme.muted, textAlign: "right" }}>{content.note}</div> : null}
    </div>
  )
}

const cardStyle = (theme: CardTheme) =>
  ({
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    flex: 1,
    padding: "36px 40px 30px",
    borderRadius: 28,
    border: `1px solid ${theme.border}`,
    backgroundColor: theme.card,
    ...(theme.cardTint ? { backgroundImage: `linear-gradient(180deg, ${theme.cardTint}, ${theme.cardTint})` } : {}),
    boxShadow: theme.shadow,
  }) as const

/**
 * One share card, matched to the Paper board "Share PNG / long end signal": a frosted card on the sky with the headline, a read,
 * a chart and the source. The layout is the same by day and by night; the theme sets the sky and every colour.
 */
export function CardImage({ content, sky, theme }: { content: CardContent; sky: string; theme: CardTheme }) {
  const { width, height } = CARD_SIZE
  return (
    <div style={{ display: "flex", position: "relative", width, height, padding: 40, fontFamily: SANS, backgroundColor: theme.backdrop }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={sky} alt="" width={width} height={height} style={{ position: "absolute", top: 0, left: 0, objectFit: "cover" }} />
      <div style={cardStyle(theme)}>
        <Head content={content} theme={theme} />
        <Headline content={content} theme={theme} />
        <div style={{ display: "flex", flexShrink: 0 }}>
          <CardVisual visual={content.visual} tone={content.tone} theme={theme} />
        </div>
        <Footer content={content} theme={theme} />
      </div>
    </div>
  )
}
