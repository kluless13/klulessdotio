import type { Metadata } from "next"
import { PageShell } from "@/components/amy/PageShell"
import { SignCard } from "@/components/amy/cards/SignCard"
import { SIGNS } from "@/components/amy/data/signs"
import { ReadingList } from "@/components/amy/guides/ReadingList"
import "../styles/guides.css"

export const metadata: Metadata = {
  title: { absolute: "Guides: Amy Demure" },
  description: "Amy's sun sign guides, one for each of the twelve signs, $25 each.",
}

export default function GuidesPage() {
  return (
    <PageShell>
      <div className="amy-wrap guides-title">
        <h1 className="amy-title">Guides</h1>
      </div>
      <section className="amy-wrap" aria-labelledby="guides-title">
        <h2 id="guides-title" className="amy-sr">
          All twelve signs
        </h2>
        <ul className="guides-grid">
          {SIGNS.map((sign) => (
            <li key={sign.id}>
              <SignCard sign={sign} />
            </li>
          ))}
        </ul>
      </section>
      <ReadingList id="go-deeper" title="Go deeper with a reading" readings={["birth-chart", "love", "tarot"]}>
        A guide covers your sun sign. A reading covers your whole chart, written for you.
      </ReadingList>
    </PageShell>
  )
}
