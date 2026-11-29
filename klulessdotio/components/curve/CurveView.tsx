"use client"

import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import type { CurveCopy } from "@/lib/curve/copy"
import { toQuery, type CurveQuery, type Fe } from "@/lib/curve/query"
import type { CurveSnapshot } from "@/lib/curve/types"
import { CurveMove } from "./CurveMove"
import { MethodFooter } from "./MethodFooter"
import { Timeframes } from "./Timeframes"
import type { Timeframe } from "@/lib/curve/timeframes"
import { AnyForward } from "./AnyForward"
import { BlocksCard } from "./BlocksCard"
import { RichCheap } from "./belly/RichCheap"
import { FrontEnd } from "./front/FrontEnd"
import { Header } from "./Header"
import { LongEnd } from "./long/LongEnd"
import { Section } from "./Section"
import { SegmentSwitcher } from "./SegmentSwitcher"
import { SignalStrip } from "./SignalStrip"
import { readFor, segmentInfo, signalFor } from "@/lib/curve/segments"
import { canShare } from "@/lib/curve/card/content"
import { cardImagePath, SHARE_IDS, shareFileName, shareLink, type ShareId } from "@/lib/curve/share"
import { ShareCard } from "./ShareCard"

type Props = { snapshot: CurveSnapshot; copy: CurveCopy; query: CurveQuery; timeframes?: readonly Timeframe[] }

const PATH = "/curve"

/** The page link for a view. `latest` is always passed so a past as-of day is never dropped. */
export function curveHref(state: CurveQuery, latest: string): string {
  const qs = toQuery(state, latest)
  return qs ? `${PATH}?${qs}` : PATH
}

/**
 * The client root. Dates go through the router so the server rebuilds the snapshot;
 * cuts, preset, segment and the 2Y chart range stay on the client and only rewrite the URL, like CategoryFilter.
 */
export function CurveView({ snapshot, copy, query, timeframes = [] }: Props) {
  const router = useRouter()
  const [state, setState] = useState(query)
  useEffect(() => setState(query), [query])

  const navigate = (next: Partial<Pick<CurveQuery, "asof" | "vs">>) =>
    router.push(curveHref({ ...state, ...next }, snapshot.latest), { scroll: false })
  const replace = (next: Partial<Pick<CurveQuery, "preset" | "cuts" | "seg" | "fe" | "blk">>) => {
    const updated = { ...state, ...next }
    setState(updated)
    window.history.replaceState(window.history.state, "", `${curveHref(updated, snapshot.latest)}${window.location.hash}`)
  }

  const info = segmentInfo(state.seg)
  // A card whose headline is missing has no PNG (the route answers 404), so it gets no menu. Same check as the route.
  const shareable = useMemo(
    () => new Set(SHARE_IDS.filter((id) => canShare(id, { snapshot, copy, query: state }))),
    [snapshot, copy, state],
  )
  const shareFor = (id: ShareId) =>
    shareable.has(id) ? (
      <ShareCard
        image={(tone) => cardImagePath(id, state, tone)}
        file={(tone) => shareFileName(id, state.asof, tone)}
        link={shareLink(id, state)}
      />
    ) : null

  return (
    <main className="curve-main">
      <Header snapshot={snapshot} caption={copy.compareCaption} asof={state.asof} vs={state.vs} onNavigate={navigate} />
      <div className="curve-sections">
        <BlocksCard
          snapshot={snapshot}
          preset={state.preset}
          cuts={state.cuts}
          onChange={replace}
          selected={state.blk ?? null}
          onSelect={(blk) => replace({ blk })}
          share={shareFor("blocks")}
        />
        <AnyForward curve={snapshot.curve} />
        <SegmentSwitcher snapshot={snapshot} seg={state.seg} onSelect={(seg) => replace({ seg })} />
        <Section id={state.seg}>
          <SignalStrip info={info} signal={signalFor(snapshot, state.seg)} read={readFor(copy, state.seg)} asof={snapshot.asof} share={shareFor(state.seg)} />
          {state.seg === "front" ? <FrontEnd snapshot={snapshot} copy={copy} fe={state.fe} onFe={(fe: Fe) => replace({ fe })} shareFor={shareFor} /> : null}
          {state.seg === "belly" ? <RichCheap snapshot={snapshot} /> : null}
          {state.seg === "long" ? <LongEnd snapshot={snapshot} copy={copy} shareFor={shareFor} /> : null}
        </Section>
        <CurveMove snapshot={snapshot} copy={copy} share={shareFor("move")} />
        <Timeframes timeframes={timeframes} now={snapshot.curve} asof={snapshot.asof} vs={state.vs} onPick={(vs) => navigate({ vs })} />
      </div>
      <MethodFooter latest={snapshot.latest} billsNote={copy.billsMethod} />
    </main>
  )
}
