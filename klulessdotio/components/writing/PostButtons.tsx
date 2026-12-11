"use client"

import { FitStage } from "@/components/library/FitStage"
import { tileFit } from "@/components/library/Tile"
import { EXHIBIT_FONTS } from "@/lib/library/fonts"
import { itemPath } from "@/lib/library/history"
import type { EmbedButton } from "@/lib/writing/embeds"

// A button on its own sits larger than one in a row, as the Library's sheet does with its hero.
const SOLO_SCALE = 1.8
const ROW_SCALE = 1.2

/** Library buttons inside a post, live: hover them, press them, flip the switches. Each name opens its Library page. */
export function PostButtons({ buttons }: { buttons: readonly EmbedButton[] }) {
  const scale = buttons.length === 1 ? SOLO_SCALE : ROW_SCALE
  return (
    <figure className="post-buttons" data-count={buttons.length} style={EXHIBIT_FONTS} aria-label="Live buttons from the Library">
      {buttons.map((button) => (
        <div key={button.slug} className="post-button" role="group" aria-label={button.name}>
          <FitStage className="post-button-stage" slug={button.slug} state="live" cap={scale * tileFit(button.slug)} fill />
          <a className="post-button-name" href={itemPath(button.slug)}>
            {button.name}
          </a>
        </div>
      ))}
    </figure>
  )
}
