import { QUBIT_ROWS } from "@/lib/bitcoin/copy"

const TOP = Math.log10(Math.max(...QUBIT_ROWS.map((r) => r.physical)))
/** Bar length on a log scale, as a percentage of the longest. */
const barWidth = (physical: number) => (Math.log10(physical) / TOP) * 100

/** Shor and Grover, then the qubit estimates against today's best chip. */
export function QuantumCards() {
  return (
    <section className="bq-card" id="quantum" aria-labelledby="bq-quantum-title">
      <h2 id="bq-quantum-title">What a quantum computer would break</h2>
      <div className="bq-pair">
        <article className="bq-tile">
          <h3>
            Shor&apos;s algorithm <span className="bq-tag bq-tag-a">Breaks signatures</span>
          </h3>
          <p>
            Runs the curve backwards: given a public key, it finds the private key. That&apos;s the 2^128 wall from
            above, gone. It needs a large, error-corrected machine that doesn&apos;t exist yet.
          </p>
        </article>
        <article className="bq-tile">
          <h3>
            Grover&apos;s algorithm <span className="bq-tag bq-tag-right">Dents hashes</span>
          </h3>
          <p>
            Speeds up guessing, but only to the square root: SHA-256 drops from 2^256 to about 2^128 work. It splits
            badly across machines, so mining and hashed addresses stay out of its reach.
          </p>
        </article>
      </div>
      <figure className="bq-bars" aria-labelledby="bq-qubits-title">
        <h3 id="bq-qubits-title">Qubits needed to break one key, against the best machines</h3>
        {QUBIT_ROWS.map((row) => (
          <div key={row.label} className="bq-bar-row">
            <span className={row.highlight ? "bq-bar-label bq-strong" : "bq-bar-label"}>{row.label}</span>
            <span className="bq-bar-track">
              <span
                className={`bq-bar ${row.today ? "bq-bar-today" : row.highlight ? "bq-bar-key" : ""}`}
                data-qubits={row.physical}
                style={{ width: `${barWidth(row.physical).toFixed(2)}%` }}
              />
            </span>
            <span className="bq-num bq-bar-value">{row.display}</span>
          </div>
        ))}
        <figcaption className="bq-small">
          Physical qubits, log scale. Estimates need error-corrected qubits that today&apos;s chips can&apos;t yet run at
          this size. Quantinuum&apos;s Helios has 98 qubits, and IBM aims for 200 error-corrected qubits by 2029. The
          largest key broken on real quantum hardware so far is 15 bits; Bitcoin&apos;s are 256. Experts surveyed by
          the Global Risk Institute put the chance of a machine that can do this at 28 to 49% within 10 years.
        </figcaption>
      </figure>
    </section>
  )
}
