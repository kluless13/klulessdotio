import type { Metadata } from "next"
import { PageShell } from "@/components/amy/PageShell"
import { AboutStory } from "@/components/amy/about/AboutStory"
import { AmyPanel } from "@/components/amy/cards/AmyPanel"
import { AMY_EMAIL } from "@/components/amy/data/site"
import { ReadingList } from "@/components/amy/guides/ReadingList"
import "../styles/about.css"

export const metadata: Metadata = {
  title: { absolute: "About Amy: Amy Demure" },
  description:
    "Amy Demure is an astrologer with a statistics degree and 2 million followers, helping people learn about themselves through the cosmos.",
}

export default function AboutPage() {
  return (
    <PageShell>
      <div className="amy-wrap about-intro">
        <AmyPanel variant="about" />
      </div>
      <AboutStory />
      <div className="about-work">
        <ReadingList id="work-with-amy" title="Work with Amy" readings={["birth-chart", "love", "tarot"]}>
          Choose a reading, or write to Amy first at <a href={`mailto:${AMY_EMAIL}`}>{AMY_EMAIL}</a>.
        </ReadingList>
      </div>
    </PageShell>
  )
}
