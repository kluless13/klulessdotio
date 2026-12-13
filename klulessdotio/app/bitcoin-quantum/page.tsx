import { AddressChain } from "@/components/bitcoin/AddressChain"
import { BeingDone } from "@/components/bitcoin/BeingDone"
import { CheckerSection } from "@/components/bitcoin/CheckerSection"
import { ClockSection } from "@/components/bitcoin/ClockSection"
import { CurveSection, KeySection } from "@/components/bitcoin/CurveSections"
import { ExposedCard } from "@/components/bitcoin/ExposedCard"
import { Hero } from "@/components/bitcoin/Hero"
import { NewsBox } from "@/components/bitcoin/NewsBox"
import { QuantumCards } from "@/components/bitcoin/QuantumCards"
import { Sources } from "@/components/bitcoin/Sources"
import { UsesTable } from "@/components/bitcoin/UsesTable"
import { ToneShell } from "@/components/ToneShell"
import { JsonLd } from "@/components/writing/JsonLd"
import { addressChain } from "@/lib/bitcoin/chain"
import { bitcoinMetadata, breadcrumbs, faqJsonLd, techArticleJsonLd } from "@/lib/bitcoin/seo"

export const metadata = bitcoinMetadata()

/** Worked out once at build time: the public key, hashes and addresses for private key 1. */
const KEY_ONE = addressChain(BigInt(1))

export default function BitcoinQuantumPage() {
  return (
    <ToneShell className="bitcoin">
      <JsonLd data={techArticleJsonLd()} />
      <JsonLd data={faqJsonLd()} />
      <JsonLd data={breadcrumbs()} />
      <main className="bq-main">
        <Hero />
        <div className="bq-body">
          <NewsBox />
          <UsesTable />
          <ClockSection />
          <CurveSection />
          <KeySection />
          <AddressChain chain={KEY_ONE} />
          <QuantumCards />
          <ExposedCard />
          <CheckerSection />
          <BeingDone />
          <Sources />
        </div>
      </main>
    </ToneShell>
  )
}
