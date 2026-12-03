import type { IndexDef } from "@/lib/indexes/catalogue"

const SECTIONS = [
  { key: "measures", title: "What it measures" },
  { key: "origin", title: "Where it came from" },
  { key: "right", title: "What it got right", mark: "right" },
  { key: "wrong", title: "What it got wrong", mark: "wrong" },
] as const

// Lead indexes answer this in their own card, beside our count. Everything else answers it here, in other people's words.
const EARLY = { key: "early", title: "How early it called it" } as const

/** The questions every index answers. A grid on desktop, folding sections on phones. */
export function StoryCard({ def }: { def: IndexDef }) {
  const sections = def.tier === "lead" ? SECTIONS : [...SECTIONS, EARLY]
  return (
    <section className="ix-card ix-story" aria-label={`About the ${def.name.toLowerCase()} index`}>
      {sections.map((s) => (
        <details key={s.key} className="ix-story-part" open>
          <summary>
            {"mark" in s ? <span className={`ix-mark ix-mark-${s.mark}`} aria-hidden="true" /> : null}
            <h3>{s.title}</h3>
          </summary>
          <p>{def[s.key]}</p>
        </details>
      ))}
    </section>
  )
}
