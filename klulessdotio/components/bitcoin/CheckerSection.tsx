import { AddressChecker } from "./AddressChecker"

/** The in-browser address check. The checker itself is the only client code in this section. */
export function CheckerSection() {
  return (
    <section className="bq-card bq-split bq-center" id="check-an-address" aria-labelledby="bq-check-title">
      <div className="bq-text">
        <h2 id="bq-check-title">Check an address</h2>
        <p>
          Paste a Bitcoin address to see whether its public key is on show. It&apos;s checked in your browser. Nothing is
          sent or saved.
        </p>
        <p className="bq-warn">Never paste a private key or seed words, here or anywhere.</p>
      </div>
      <div className="bq-wide">
        <AddressChecker />
      </div>
    </section>
  )
}
