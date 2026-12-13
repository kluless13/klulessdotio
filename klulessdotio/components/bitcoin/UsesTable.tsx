import { USES } from "@/lib/bitcoin/copy"

/** The gentle correction: what Bitcoin actually uses, and the two places encryption does appear. */
export function UsesTable() {
  return (
    <section className="bq-card bq-split" id="signatures-not-encryption" aria-labelledby="bq-uses-title">
      <div className="bq-text">
        <h2 id="bq-uses-title">It&apos;s signatures, not encryption</h2>
        <p>
          People search for &ldquo;Bitcoin encryption&rdquo;, but nothing on the blockchain is encrypted. Every
          transaction is public. What keeps coins safe is a signature only the owner can make, and hashes that make the
          record tamper-proof.
        </p>
        <p className="bq-soft">Encryption does show up in two side places: your wallet file and the links between nodes.</p>
      </div>
      <div className="bq-wide">
        <table className="bq-table">
          <thead>
            <tr>
              <th scope="col">Tool</th>
              <th scope="col">What Bitcoin uses</th>
              <th scope="col">Job</th>
            </tr>
          </thead>
          <tbody>
            {USES.map((row) => (
              <tr key={row.tool}>
                <th scope="row">{row.tool}</th>
                <td className="bq-num">{row.what}</td>
                <td>{row.job}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
