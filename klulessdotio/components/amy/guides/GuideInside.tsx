import type { GuidePage } from "../data/guide-pages"

/** "What's inside the guide": three sample chapters and Paper's note that they are samples. */
export function GuideInside({ page }: { page: GuidePage }) {
  return (
    <section className="amy-wrap guide-inside" aria-labelledby="guide-inside">
      <h2 id="guide-inside" className="guide-section-title">
        What&apos;s inside the guide
      </h2>
      <ul className="guide-chapters">
        {page.chapters.map((chapter) => (
          <li key={chapter.title} className="guide-chapter">
            <h3>{chapter.title}</h3>
            <p>{chapter.body}</p>
          </li>
        ))}
      </ul>
      <p className="guide-inside-note">Sample chapters until Amy confirms the guide&apos;s format and contents.</p>
    </section>
  )
}
