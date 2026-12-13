import { EXPOSED_ROWS, type ExposedRow } from "@/lib/bitcoin/copy"

/** The range chart runs from 0 to 10 million BTC. */
const SCALE_M = 10

function valueLabel(row: ExposedRow): string {
  if (row.share) return row.share
  if (row.highM !== null) return `${row.lowM} to ${row.highM}`
  return `${row.lowM}${row.plus ? "+" : ""}`
}

/** Where the bar sits: a range, an open-ended floor running off the end, or a dot for a single estimate. */
function barStyle(row: ExposedRow): { left: string; width?: string } | null {
  if (row.lowM === null) return null
  const left = `${(row.lowM / SCALE_M) * 100}%`
  if (row.highM !== null) return { left, width: `${((row.highM - row.lowM) / SCALE_M) * 100}%` }
  if (row.plus) return { left, width: `${((SCALE_M - row.lowM) / SCALE_M) * 100}%` }
  return { left }
}

const TYPES = [
  {
    title: "Key on show from day one",
    text: "Pay-to-public-key (most of Satoshi's coins), bare multisig, and Taproot bc1p… addresses.",
    tone: "a",
  },
  {
    title: "Key shown after first spend",
    text: "Any reused address: once you've spent from it, coins left there are exposed.",
    tone: "a",
  },
  {
    title: "Key hidden until spent",
    text: "1…, 3… and bc1q… addresses you've never spent from. A spend shows the key for about 10 minutes; Google puts a fast attacker's odds just under 41%.",
    tone: "right",
  },
] as const

export function ExposedCard() {
  return (
    <section className="bq-card bq-split" id="exposed" aria-labelledby="bq-exposed-title">
      <div className="bq-text">
        <h2 id="bq-exposed-title">Which coins are exposed</h2>
        <p>Shor needs a public key to work on. So the question is which coins already show theirs.</p>
        {TYPES.map((type) => (
          <div key={type.title} className={`bq-type bq-type-${type.tone}`}>
            <h3>{type.title}</h3>
            <p>{type.text}</p>
          </div>
        ))}
      </div>
      <figure className="bq-wide bq-range" aria-labelledby="bq-range-title">
        <h3 id="bq-range-title">How much bitcoin, by who&apos;s counting</h3>
        <p className="bq-small">Estimates differ on what counts as exposed. Million BTC, out of about 20M mined.</p>
        {EXPOSED_ROWS.map((row) => {
          const bar = barStyle(row)
          return (
            <div key={row.label} className="bq-range-row">
              <span className="bq-range-label">
                {row.label}
                {row.note ? <span className="bq-small">{row.note}</span> : null}
              </span>
              <span className="bq-range-track">{bar ? <span className={bar.width ? "bq-range-bar" : "bq-range-dot"} style={bar} /> : null}</span>
              <span className="bq-num bq-range-value">{valueLabel(row)}</span>
            </div>
          )
        })}
        <figcaption className="bq-small">
          Satoshi-era coins alone are 0.6M to 1.1M BTC, mostly pay-to-public-key, and haven&apos;t moved in over a
          decade.
        </figcaption>
      </figure>
    </section>
  )
}
