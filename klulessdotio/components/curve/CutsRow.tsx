import type { ReactNode } from "react"
import type { Preset } from "@/lib/curve/query"
import { tenorLabel } from "@/lib/curve/tenor"

type Props = {
  preset: Preset
  /** Cuts shown as chips; empty for presets that cut everywhere. */
  chips: readonly number[]
  adding: boolean
  showCustom: boolean
  onToggleAdd: () => void
  onRemove: (cut: number) => void
  onPreset: (preset: Preset) => void
  /** Slot for the share menu, bottom right of the card. Task 12 fills it. */
  share?: ReactNode
}

const PRESETS: readonly { id: Preset; label: string }[] = [
  { id: "classic", label: "Classic" },
  { id: "tenor", label: "Every tenor" },
  { id: "yearly", label: "Yearly" },
  { id: "custom", label: "Custom" },
]

/** Where the curve is cut: removable chips, the add-a-cut toggle and the preset switch. */
export function CutsRow({ preset, chips, adding, showCustom, onToggleAdd, onRemove, onPreset, share }: Props) {
  const removable = chips.length > 1
  return (
    <div className="curve-cuts">
      <div className="curve-cuts-chips">
        <span className="curve-cuts-label">Cut the curve at</span>
        {chips.map((c) => (
          <span key={c} className="curve-chip curve-num">
            {tenorLabel(c)}
            {removable && (
              <button type="button" aria-label={`Remove ${tenorLabel(c)}`} onClick={() => onRemove(c)}>
                ×
              </button>
            )}
          </span>
        ))}
        <button type="button" className="curve-addcut-toggle" aria-expanded={adding} onClick={onToggleAdd}>
          + Add a cut
        </button>
      </div>
      <div className="curve-cuts-end">
        <div className="curve-segmented" role="group" aria-label="Cuts preset">
          {PRESETS.filter((p) => p.id !== "custom" || showCustom).map((p) => (
            <button key={p.id} type="button" className="curve-segment" aria-pressed={p.id === preset} onClick={() => onPreset(p.id)}>
              {p.label}
            </button>
          ))}
        </div>
        {share && <div className="curve-share-slot">{share}</div>}
      </div>
    </div>
  )
}
