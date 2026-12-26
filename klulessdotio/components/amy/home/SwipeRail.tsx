"use client"

import { Children, useEffect, useRef, useState, type ReactNode } from "react"

/**
 * A row of cards. On wide screens it is a plain grid; on phones it scrolls sideways with snap points,
 * and the dots underneath show which card is in view. The dots are decoration for sighted users only.
 */
export function SwipeRail({
  children,
  label,
  className = "",
  foot,
}: {
  children: ReactNode
  label: string
  className?: string
  foot?: ReactNode
}) {
  const list = useRef<HTMLUListElement>(null)
  const count = Children.count(children)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const el = list.current
    if (!el) return
    const items = Array.from(el.children) as HTMLElement[]
    const seen = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.6)
        if (visible.length === 0) return
        const index = items.indexOf(visible[0].target as HTMLElement)
        if (index >= 0) setActive(index)
      },
      { root: el, threshold: [0.6] },
    )
    items.forEach((item) => seen.observe(item))
    return () => seen.disconnect()
  }, [count])

  return (
    <div className={`home-rail ${className}`}>
      <ul ref={list} className="home-rail-list" aria-label={label}>
        {Children.map(children, (child) => (
          <li>{child}</li>
        ))}
      </ul>
      <div className="home-rail-foot">
        <span className="home-rail-dots" aria-hidden="true">
          {Array.from({ length: count }, (_, i) => (
            <span key={i} className={i === active ? "is-on" : undefined} />
          ))}
        </span>
        {foot}
      </div>
    </div>
  )
}
