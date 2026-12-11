import { PostButtons } from "@/components/writing/PostButtons"
import type { PostSegment } from "@/lib/writing/markdown"

/**
 * The post's text, with any live Library buttons rendered as components between the HTML around them.
 * The pieces of HTML take no box of their own, so the body's spacing runs through them unchanged.
 */
export function PostBody({ segments }: { segments: readonly PostSegment[] }) {
  if (segments.every((segment) => segment.kind === "html")) {
    const html = segments.map((segment) => (segment.kind === "html" ? segment.html : "")).join("")
    return <div className="post-body" dangerouslySetInnerHTML={{ __html: html }} />
  }
  return (
    <div className="post-body">
      {segments.map((segment, i) =>
        segment.kind === "html" ? (
          <div key={i} className="post-chunk" dangerouslySetInnerHTML={{ __html: segment.html }} />
        ) : (
          <PostButtons key={i} buttons={segment.buttons} />
        ),
      )}
    </div>
  )
}
