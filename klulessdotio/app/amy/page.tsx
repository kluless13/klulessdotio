import Link from "next/link"
import { PageShell } from "@/components/amy/PageShell"
import { AmyPanel } from "@/components/amy/cards/AmyPanel"
import { ReadingCard } from "@/components/amy/cards/ReadingCard"
import { SignCard } from "@/components/amy/cards/SignCard"
import { HomeHero } from "@/components/amy/home/HomeHero"
import { ReportFeature } from "@/components/amy/home/ReportFeature"
import { SectionHead } from "@/components/amy/home/SectionHead"
import { SwipeRail } from "@/components/amy/home/SwipeRail"
import { READINGS } from "@/components/amy/data/readings"
import { SIGNS } from "@/components/amy/data/signs"
import { BASE } from "@/components/amy/data/site"
import { ArrowIcon } from "@/components/amy/icons"
import "./styles/home.css"

const HOME_READINGS = READINGS.filter((reading) => reading.id !== "2027")
const HOME_SIGNS = SIGNS.slice(0, 4)

export default function AmyHome() {
  return (
    <PageShell>
      <HomeHero />

      <section className="amy-wrap home-section home-readings" aria-labelledby="home-readings">
        <SectionHead id="home-readings" title="Readings" href={`${BASE}/readings`} cta="All readings">
          Send your birth details, get a reading written for your chart by email.
        </SectionHead>
        <ReportFeature />
        <SwipeRail
          label="Readings"
          className="home-rail-readings"
          foot={
            <Link href={`${BASE}/readings`} className="home-rail-more">
              All readings
              <ArrowIcon size={14} />
            </Link>
          }
        >
          {HOME_READINGS.map((reading) => (
            <ReadingCard key={reading.id} reading={reading} />
          ))}
        </SwipeRail>
      </section>

      <section className="amy-wrap home-section home-guides" aria-labelledby="home-guides">
        <SectionHead id="home-guides" title="A guide for every sign" href={`${BASE}/guides`} cta="See all 12 guides">
          Amy&apos;s guide to your sun sign, $25 each. Start here if you are new to your chart.
        </SectionHead>
        <SwipeRail label="Sign guides" className="home-rail-signs">
          {HOME_SIGNS.map((sign) => (
            <SignCard key={sign.id} sign={sign} />
          ))}
        </SwipeRail>
        <Link href={`${BASE}/guides`} className="amy-btn amy-btn-ivory amy-btn-block home-see-all">
          See all 12 guides
        </Link>
      </section>

      <div className="amy-wrap home-meet">
        <AmyPanel variant="home" />
      </div>
    </PageShell>
  )
}
