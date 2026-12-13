"use client"

import { ArrowRight } from "lucide-react"
import { useState } from "react"

type Tool = { name: string; href: string; text: string }

const TOOLS: readonly Tool[] = [
  { name: "Curve blocks", href: "/curve", text: "The US yield curve in three blocks, live from FRED." },
  { name: "Folk indexes", href: "/indexes", text: "Odd recession signals, checked against real data." },
  { name: "Can quantum break Bitcoin?", href: "/bitcoin-quantum", text: "How Bitcoin's keys work, drawn on a circle, and what a quantum computer would break." },
  {
    name: "Who gets paid to teach a robot?",
    href: "/robot-training-data",
    text: "A sourced map of who records robot training data, and who buys it.",
  },
]

/** Same rows as the projects: the text shows on hover, or on tap on touch screens. These open on this site. */
function ToolRow({ tool }: { tool: Tool }) {
  const [tapped, setTapped] = useState(false)
  const onTap = (event: React.MouseEvent) => {
    if (!(event.target as Element).closest("a")) setTapped((value) => !value)
  }
  return (
    <div className={`row project ${tapped ? "project-open" : ""}`} onClick={onTap}>
      <div className="project-head">
        <a className="project-name" href={tool.href}>
          {tool.name}
        </a>
        <a className="project-arrow" href={tool.href} aria-label={`Open ${tool.name}`}>
          <ArrowRight size={16} aria-hidden="true" />
        </a>
      </div>
      <div className="project-text">
        <p className="row-text">{tool.text}</p>
      </div>
    </div>
  )
}

export function Tools() {
  return (
    <section className="block" aria-labelledby="tools">
      <h2 className="label" id="tools">Tools</h2>
      {TOOLS.map((tool) => (
        <ToolRow key={tool.href} tool={tool} />
      ))}
    </section>
  )
}
