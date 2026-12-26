import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PageShell } from "@/components/amy/PageShell"
import { getGuidePage } from "@/components/amy/data/guide-pages"
import { SIGNS, findSign } from "@/components/amy/data/signs"
import { GuideHero } from "@/components/amy/guides/GuideHero"
import { GuideInside } from "@/components/amy/guides/GuideInside"
import { GuideRelated } from "@/components/amy/guides/GuideRelated"
import "../../styles/guides.css"

type Params = { params: { sign: string } }

export const dynamicParams = false

export function generateStaticParams(): { sign: string }[] {
  return SIGNS.map((s) => ({ sign: s.id }))
}

export function generateMetadata({ params }: Params): Metadata {
  const sign = findSign(params.sign)
  const page = getGuidePage(params.sign)
  if (!sign || !page) return {}
  return {
    title: { absolute: `${sign.name} guide: Amy Demure` },
    description: page.intro,
  }
}

export default function GuidePage({ params }: Params) {
  const sign = findSign(params.sign)
  const page = getGuidePage(params.sign)
  if (!sign || !page) notFound()
  return (
    <PageShell>
      <GuideHero sign={sign} page={page} />
      <GuideInside page={page} />
      <GuideRelated sign={sign} page={page} />
    </PageShell>
  )
}
