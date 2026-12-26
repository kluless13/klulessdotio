"use client"

import { useEffect, useId, useRef, useState } from "react"
import { ProductThumb } from "../cart/ProductThumb"

/** One reading in "Anything Amy should look at?": Add a note / Edit, written inline and saved in this browser only */
export function NoteRow({
  productKey,
  title,
  note,
  onSave,
}: {
  productKey: string
  title: string
  note: string
  onSave: (text: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(note)
  const fieldId = useId()
  const actionRef = useRef<HTMLButtonElement>(null)
  const wasEditing = useRef(false)

  // Back on the Add / Edit button once the note is saved or cancelled
  useEffect(() => {
    if (wasEditing.current && !editing) actionRef.current?.focus()
    wasEditing.current = editing
  }, [editing])

  if (editing) {
    return (
      <form
        className="amy-note-row is-editing"
        onSubmit={(event) => {
          event.preventDefault()
          onSave(draft)
          setEditing(false)
        }}
      >
        <div className="amy-note-head">
          <ProductThumb productKey={productKey} size={32} radius={8} />
          <label htmlFor={fieldId} className="amy-note-title">
            Note for {title}
          </label>
        </div>
        <textarea
          id={fieldId}
          className="amy-input amy-note-input"
          rows={3}
          value={draft}
          placeholder="Something on your mind, a date coming up, a question"
          onChange={(e) => setDraft(e.target.value)}
          autoFocus
        />
        <div className="amy-note-actions">
          <button
            type="button"
            className="amy-text-btn amy-text-btn-muted"
            onClick={() => {
              setDraft(note)
              setEditing(false)
            }}
          >
            Cancel
          </button>
          <button type="submit" className="amy-btn amy-btn-ivory amy-btn-sm amy-note-save">
            Save note
          </button>
        </div>
      </form>
    )
  }

  return (
    <div className="amy-note-row">
      <ProductThumb productKey={productKey} size={32} radius={8} />
      <div className="amy-note-text">
        <p className="amy-note-title">{title}</p>
        {note && <p className="amy-note-quote">&quot;{note}&quot;</p>}
      </div>
      <button
        ref={actionRef}
        type="button"
        className="amy-text-btn"
        aria-label={note ? `Edit note for ${title}` : `Add a note for ${title}`}
        onClick={() => {
          // Start from the note as saved now: it can load after this row first draws
          setDraft(note)
          setEditing(true)
        }}
      >
        {note ? "Edit" : "Add a note"}
      </button>
    </div>
  )
}
