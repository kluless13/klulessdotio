import type { ReactNode } from "react"

/** The working behind a figure, closed by default. A plain <details>, so crawlers read it and it opens with no script. */
export function Fold({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <details className="bq-fold">
      <summary>{title ? `Show the maths: ${title}` : "Show the maths"}</summary>
      <div className="bq-fold-body">{children}</div>
    </details>
  )
}
