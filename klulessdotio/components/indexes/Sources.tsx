import type { IndexDef } from "@/lib/indexes/catalogue"
import { OUR_METHOD, SHARE_METHOD } from "@/lib/indexes/content"

/** Every source, linked. Lead indexes add a line on how we count. */
export function Sources({ def }: { def: IndexDef }) {
  return (
    <section className="ix-sources" aria-labelledby="ix-sources-title">
      <h2 id="ix-sources-title">Sources</h2>
      <ul>
        {def.sources.map((s) => (
          <li key={s.url + s.label}>
            <a href={s.url} target="_blank" rel="noopener noreferrer">
              {s.label}
            </a>
          </li>
        ))}
        {def.tier === "lead" ? <li className="ix-sources-method">{def.leadMode === "share-rose" ? SHARE_METHOD : OUR_METHOD}</li> : null}
      </ul>
    </section>
  )
}
