"use client"

import { ShareCard } from "@/components/curve/ShareCard"
import { cardPath } from "@/lib/indexes/cardPath"
import { SITE_URL } from "@/lib/site"

/** Copy the index's card as a PNG, download it, or copy a link to the page. Reuses the curve page's share menu and toasts. */
export function ShareButton({ slug }: { slug: string }) {
  return (
    <ShareCard
      image={(sky) => cardPath(slug, sky)}
      file={() => `1tx-${slug}-index.png`}
      link={`${SITE_URL}/indexes/${slug}`}
      linkHint="Opens this index with the latest data"
    />
  )
}
