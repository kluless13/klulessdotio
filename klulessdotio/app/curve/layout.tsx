import { GeistMono } from "geist/font/mono"
import type { ReactNode } from "react"
import "../writing/writing.css"
import "./curve.css"
import "./header.css"
import "./blocks.css"
import "./panels.css"
import "./controls.css"
import "./segments.css"
import "./front.css"
import "./front-twoy.css"
import "./front-funding.css"
import "./front-phone.css"
import "./belly.css"
import "./long.css"
import "./move.css"
import "./share.css"

/** The curve page's own styles. The top bar and footer share the writing pages' chrome. Numbers use Geist Mono, loaded for this route only. */
export default function CurveLayout({ children }: { children: ReactNode }) {
  return <div className={GeistMono.variable}>{children}</div>
}
