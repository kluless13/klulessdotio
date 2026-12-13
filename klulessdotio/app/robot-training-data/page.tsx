import { RecordCard } from "@/components/robots/RecordCard"
import { RobotMap } from "@/components/robots/RobotMap"
import { ToneShell } from "@/components/ToneShell"
import { JsonLd } from "@/components/writing/JsonLd"
import { DATA, byCountry, citeOf, unplaced } from "@/lib/robots/data"
import { FAQ, ROBOTS_PITCH, ROBOTS_TITLE, ROBOTS_URL, SUBSTACK_URL } from "@/lib/robots/content"
import { pageMetadata } from "@/lib/writing/seo"

export const metadata = pageMetadata("/robot-training-data", ROBOTS_TITLE, ROBOTS_PITCH)

const groups = byCountry(DATA.records)
const offMap = unplaced(DATA.records)
const placeCount = Object.keys(DATA.places).length

const dataset = {
  "@context": "https://schema.org",
  "@type": "Dataset",
  name: ROBOTS_TITLE,
  description: ROBOTS_PITCH,
  url: ROBOTS_URL,
  creator: { "@type": "Person", name: "Angad Maniyambath", url: "https://1tx.dev/about" },
  dateModified: DATA.reviewed,
  keywords: ["robot training data", "robotics data collection", "teleoperation", "egocentric video", "automation and labour"],
  spatialCoverage: groups.map((g) => g.name),
}

const faqPage = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
}

export default function RobotTrainingDataPage() {
  return (
    <ToneShell className="robots">
      <JsonLd data={dataset} />
      <JsonLd data={faqPage} />
      <main className="rb-main">
        <header className="rb-page-head">
          <div>
            <h1>Who gets paid to teach a robot?</h1>
            <p>{ROBOTS_PITCH}</p>
            {SUBSTACK_URL ? (
              <p className="rb-essay">
                <a href={SUBSTACK_URL}>Read the essay this map comes from</a>
              </p>
            ) : null}
          </div>
          <div className="rb-stats">
            <div>
              <strong className="rb-num">{DATA.records.length}</strong>
              <span>records</span>
            </div>
            <div>
              <strong className="rb-num">{groups.length}</strong>
              <span>countries</span>
            </div>
            <div>
              <strong className="rb-num">{placeCount}</strong>
              <span>places</span>
            </div>
          </div>
        </header>

        <RobotMap />

        <section className="rb-section" aria-labelledby="rb-readout">
          <h2 id="rb-readout">What the robot training data market shows</h2>
          <div className="rb-findings">
            {DATA.readout.map((f) => (
              <article key={f.finding} className="rb-card">
                <h3>{f.finding}</h3>
                <p>{f.supports}</p>
                <p className="rb-record-unknown">
                  <span>Not shown: </span>
                  {f.notShown}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="rb-section" aria-labelledby="rb-rights">
          <h2 id="rb-rights">Pay and reuse rights</h2>
          <p className="rb-section-lead">Contract terms and pay notes that sit behind several records. They have no single place, so they aren&apos;t on the map.</p>
          <ul className="rb-rights">
            {DATA.rights.map((r) => (
              <li key={r.id} className="rb-record">
                <h3 className="rb-record-title">{r.title}</h3>
                <p>{r.documents}</p>
                <p className="rb-record-unknown">
                  <span>Not shown: </span>
                  {r.unknown}
                </p>
                <p className="rb-record-sources">
                  {r.sources.map((s) => (
                    <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer">
                      {s.label}
                    </a>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rb-section" aria-labelledby="rb-index">
          <h2 id="rb-index">Robot training data companies and buyers, by country</h2>
          <p className="rb-section-lead">A record that crosses a border shows up under both countries.</p>
          <div className="rb-index">
            {groups.map((g) => (
              <details key={g.iso} className="rb-country-group">
                <summary>
                  {g.name} <span className="rb-num">{g.records.length}</span>
                </summary>
                <div className="rb-country-records">
                  {g.records.map((r) => (
                    <RecordCard key={`${g.iso}-${r.id}`} record={r} />
                  ))}
                </div>
              </details>
            ))}
            {offMap.length ? (
              <details className="rb-country-group">
                <summary>
                  Not on the map <span className="rb-num">{offMap.length}</span>
                </summary>
                <div className="rb-country-records">
                  {offMap.map((r) => (
                    <RecordCard key={r.id} record={r} />
                  ))}
                </div>
              </details>
            ) : null}
          </div>
        </section>

        <section className="rb-section" aria-labelledby="rb-faq">
          <h2 id="rb-faq">Common questions</h2>
          <div className="rb-faq">
            {FAQ.map((f) => (
              <article key={f.q} className="rb-card">
                <h3>{f.q}</h3>
                <p>{f.a}</p>
                <p className="rb-record-sources rb-faq-cites">
                  {f.cites.map((id) => {
                    const c = citeOf(id)
                    return c ? (
                      <a key={id} href={c.source.url} target="_blank" rel="noopener noreferrer">
                        {c.title}
                      </a>
                    ) : null
                  })}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="rb-section rb-method" aria-labelledby="rb-method">
          <h2 id="rb-method">How to read this</h2>
          <p>
            These are research records, not a count of buyers, contracts or jobs. A supplier, a buyer, a hardware vendor and whoever runs the robot can all be different
            companies, and a company that shows up in several records isn&apos;t several customers.
          </p>
          <p>
            Each record carries one of five evidence stages: an offer or target, a signed deal or award, accepted output, a system in operation, or worker outcomes.
            The stage is about the record, not the company.
          </p>
          <p>
            Pins sit where the source puts the work. When it doesn&apos;t say, the pin goes on the company&apos;s head office and the record says so. Sources were
            checked up to 13 December 2026.
          </p>
        </section>
      </main>
    </ToneShell>
  )
}
