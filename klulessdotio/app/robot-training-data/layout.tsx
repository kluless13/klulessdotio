import { GeistMono } from "geist/font/mono"
import type { ReactNode } from "react"
import "../writing/writing.css"
import "./robots.css"

/** The robot data map shares the writing pages' chrome. Counts use Geist Mono, loaded for this route only. */
export default function RobotsLayout({ children }: { children: ReactNode }) {
  return <div className={GeistMono.variable}>{children}</div>
}
