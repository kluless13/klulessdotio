import { GeistMono } from "geist/font/mono"
import type { ReactNode } from "react"
import "../writing/writing.css"
import "./indexes.css"
import "./visuals.css"
import "./share.css"

/** The folk indexes pages share the writing pages' chrome. Numbers use Geist Mono, loaded for these routes only. */
export default function IndexesLayout({ children }: { children: ReactNode }) {
  return <div className={GeistMono.variable}>{children}</div>
}
