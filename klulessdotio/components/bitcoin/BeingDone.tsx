import { BEING_DONE } from "@/lib/bitcoin/copy"

export function BeingDone() {
  return (
    <section className="bq-card" id="being-done" aria-labelledby="bq-done-title">
      <h2 id="bq-done-title">What&apos;s being done</h2>
      <div className="bq-done">
        {BEING_DONE.map((item) => (
          <article key={item.name} className={item.status ? "bq-done-item" : "bq-done-item bq-done-you"}>
            <h3>
              {item.name} {item.status ? <span className="bq-small">{item.status}</span> : null}
            </h3>
            <p>{item.text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
