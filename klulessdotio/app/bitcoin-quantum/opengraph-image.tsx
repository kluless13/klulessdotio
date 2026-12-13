import { readFile } from "node:fs/promises"
import path from "node:path"
import { ImageResponse } from "next/og"
import { polarXY } from "@/lib/bitcoin/polar"
import { TOY, toyPoints } from "@/lib/bitcoin/toy-curve"

export const runtime = "nodejs"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"
export const alt = "Can quantum computers break Bitcoin? The toy curve y² = x³ + 7 drawn as dots around a circle."

const INK = "#101A2E"
const SOFT = "rgba(16,26,46,0.6)"
const DOT = "rgba(16,26,46,0.55)"
const G_BLUE = "#2F6FDB"
const FONT = "Instrument Sans"
const FIGURE = 460
const R_IN = FIGURE * 0.24
const R_OUT = FIGURE * 0.44

const dataUri = (mime: string, bytes: Buffer): string => `data:${mime};base64,${bytes.toString("base64")}`

function Dot({ cx, cy, r, color }: { cx: number; cy: number; r: number; color: string }) {
  return <div style={{ position: "absolute", left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: r, background: color }} />
}

/** The share card: the day sky, the question, and the 78 curve points laid out the way the page draws them. */
export default async function Image() {
  const [font, sky] = await Promise.all([
    readFile(path.join(process.cwd(), "assets/fonts/InstrumentSans-Medium.ttf")),
    readFile(path.join(process.cwd(), "assets/og/sky-day.jpg")),
  ])
  const g = polarXY(TOY.G, FIGURE, R_IN, R_OUT)

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: 1200, height: 630, position: "relative", fontFamily: FONT }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={dataUri("image/jpeg", sky)} alt="" width={1200} height={630} style={{ position: "absolute", top: 0, left: 0 }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: 1200, height: 630, padding: 64 }}>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 560, height: 502 }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 60, lineHeight: "66px", letterSpacing: "-0.025em", color: INK }}>Can quantum computers break Bitcoin?</div>
              <div style={{ fontSize: 26, lineHeight: "36px", color: SOFT, marginTop: 22 }}>
                How the keys work, drawn on a circle, and what a quantum computer would break.
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 20, lineHeight: "28px", color: INK }}>Angad Maniyambath</div>
              <div style={{ fontSize: 20, lineHeight: "28px", color: SOFT }}>1tx.dev/bitcoin-quantum</div>
            </div>
          </div>
          <div style={{ display: "flex", position: "relative", width: FIGURE, height: FIGURE }}>
            <div
              style={{
                position: "absolute",
                left: FIGURE / 2 - R_OUT,
                top: FIGURE / 2 - R_OUT,
                width: R_OUT * 2,
                height: R_OUT * 2,
                borderRadius: R_OUT,
                border: "1.5px solid rgba(16,26,46,0.14)",
              }}
            />
            {toyPoints().map((pt) => {
              const { cx, cy } = polarXY(pt, FIGURE, R_IN, R_OUT)
              return <Dot key={`${pt.x}-${pt.y}`} cx={cx} cy={cy} r={4} color={DOT} />
            })}
            <Dot cx={g.cx} cy={g.cy} r={8} color={G_BLUE} />
            <div
              style={{
                position: "absolute",
                left: 0,
                top: FIGURE / 2 - 18,
                width: FIGURE,
                display: "flex",
                justifyContent: "center",
                fontSize: 28,
                color: INK,
              }}
            >
              y² = x³ + 7
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: FONT, data: font, weight: 500, style: "normal" }] },
  )
}
