import type { ReactNode } from "react"
import "../writing/writing.css"
import "./curve.css"

/** The curve page's own styles. The top bar and footer share the writing pages' chrome. */
export default function CurveLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
