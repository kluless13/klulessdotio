import { HEADLINE_STATS } from "@/lib/bitcoin/copy"

/** The question as people search it, the short answer, and four numbers. */
export function Hero() {
  return (
    <header className="bq-hero" id="short-answer">
      <h1>Can quantum computers break Bitcoin?</h1>
      <p className="bq-lede">
        Not today, and not the way most headlines suggest. A large quantum computer would threaten Bitcoin&apos;s{" "}
        <span className="bq-public">signatures</span>, not its hashing. The coins at risk are the ones whose public key
        already sits on the chain, about a third of all bitcoin.
      </p>
      <dl className="bq-stats">
        {HEADLINE_STATS.map((stat) => (
          <div key={stat.label}>
            <dt className="bq-num">{stat.value}</dt>
            <dd>{stat.label}</dd>
          </div>
        ))}
      </dl>
    </header>
  )
}
