import type { Chain } from "@/lib/bitcoin/chain"

type Step = { name: string; value: string; note: string }

/** Public key to SHA-256 to RIPEMD-160 to the two address formats, for private key 1, computed at build time. */
export function AddressChain({ chain }: { chain: Chain }) {
  const steps: Step[] = [
    { name: "Public key", value: chain.pubkey, note: "1 × G, 33 bytes" },
    { name: "SHA-256", value: chain.sha256, note: "32 bytes" },
    { name: "RIPEMD-160", value: chain.ripemd160, note: "20 bytes, the fingerprint" },
  ]
  return (
    <section className="bq-card" id="address" aria-labelledby="bq-address-title">
      <div className="bq-split bq-split-flat">
        <h2 id="bq-address-title" className="bq-text">
          From public key to address
        </h2>
        <p className="bq-wide">
          Most addresses don&apos;t show your public key. They show a fingerprint of it, made by two hash functions,
          SHA-256 then RIPEMD-160. Taproot is the exception: its address is the key itself. This example is private key
          1, a key everyone knows, so bots empty it within seconds.
        </p>
      </div>
      <ol className="bq-chain">
        {steps.map((step) => (
          <li key={step.name} className="bq-chain-step">
            <span className="bq-chain-name">{step.name}</span>
            <code className="bq-num">{step.value}</code>
            <span className="bq-small">{step.note}</span>
          </li>
        ))}
        <li className="bq-chain-step bq-chain-end">
          <code className="bq-num">{chain.p2pkh}</code>
          <span className="bq-small">Legacy, Base58Check</span>
          <code className="bq-num">{chain.p2wpkh}</code>
          <span className="bq-small">SegWit, bech32</span>
        </li>
      </ol>
    </section>
  )
}
