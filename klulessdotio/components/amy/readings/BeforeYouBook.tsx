import { AMY_EMAIL } from "../data/site"

const QUESTIONS = [
  { q: "How long until I get my reading?", a: "Amy confirms the delivery time. Placeholder until she does." },
  { q: "I don't know my birth time. Can I still book?", a: "Answer from Amy." },
  {
    q: "Which reading should I start with?",
    a: "The birth chart reading covers everything else. Pick love, tarot or questions when you have one thing on your mind.",
  },
] as const

/** "Before you book": the questions people ask, with Amy's email for anything else. Answers wait on Amy. */
export function BeforeYouBook() {
  return (
    <section className="amy-wrap rd-section rd-faq" aria-labelledby="before-you-book">
      <div className="rd-faq-intro">
        <h2 id="before-you-book" className="rd-h2">
          Before you book
        </h2>
        <p>
          Anything else, write to Amy at <a href={`mailto:${AMY_EMAIL}`}>{AMY_EMAIL}</a>.
        </p>
      </div>
      <ul className="rd-faq-list">
        {QUESTIONS.map(({ q, a }) => (
          <li key={q} className="rd-faq-item">
            <h3>{q}</h3>
            <p>{a}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
