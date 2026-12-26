import Link from "next/link"
import type { ReactNode } from "react"

/** Section heading with a short line under it and an ivory link on the right (hidden on phones, where the link sits under the cards). */
export function SectionHead({
  id,
  title,
  children,
  href,
  cta,
}: {
  id: string
  title: string
  children: ReactNode
  href: string
  cta: string
}) {
  return (
    <div className="home-head">
      <div className="home-head-text">
        <h2 id={id} className="home-head-title">
          {title}
        </h2>
        <p className="amy-note">{children}</p>
      </div>
      <Link href={href} className="amy-btn amy-btn-ivory amy-btn-md home-head-link">
        {cta}
      </Link>
    </div>
  )
}
