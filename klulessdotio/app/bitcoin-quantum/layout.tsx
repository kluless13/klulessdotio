import { GeistMono } from "geist/font/mono"
import type { ReactNode } from "react"
import "../writing/writing.css"
import "./bitcoin.css"
import "./sections.css"
import "./figures.css"
import "./controls.css"

/** The bitcoin page shares the writing pages' chrome. Numbers and hashes use Geist Mono, loaded for this route only. */
export default function BitcoinLayout({ children }: { children: ReactNode }) {
  return <div className={GeistMono.variable}>{children}</div>
}
