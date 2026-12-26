"use client"

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react"
import type { Place } from "../data/places"
import { fieldClasses, type FieldSkin } from "./DateField"
import type { Flag } from "./Field"
import { findPlace, formatCoords, MIN_QUERY, normalize, placeArea, placeLabel, searchPlaces } from "./places"
import { useOutsidePress, usePresence } from "./usePopover"
import "@/app/amy/styles/checkout-pickers.css"

type PlaceFieldProps = {
  id: string
  label: string
  value: string
  onValue: (value: string) => void
  flag?: Flag
  pulse?: boolean
  size?: "md" | "sm"
  className?: string
  placeholder?: string
  /** Draws the field in another form's own style (the reading page's booking ticket); checkout leaves it out */
  skin?: FieldSkin
}

function PinIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" className="amy-place-pin">
      <path
        d="M12 21s-6.5 -5.6 -6.5 -11a6.5 6.5 0 0 1 13 0c0 5.4 -6.5 11 -6.5 11z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="10" r="2.3" fill="none" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  )
}

/** Brightens the part of the city name that matches what was typed */
function Highlight({ text, query }: { text: string; query: string }) {
  const folded = normalize(text)
  const at = query ? folded.indexOf(query) : -1
  // Only highlight when folding kept the length, so indexes line up with the original letters
  if (at < 0 || folded.length !== text.length) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      <mark className="amy-place-mark">{text.slice(at, at + query.length)}</mark>
      {text.slice(at + query.length)}
    </>
  )
}

/** Birth place with suggestions from Amy's list of cities, each with its coordinates. Any place can still be typed. */
export function PlaceField({
  id,
  label,
  value,
  onValue,
  flag = null,
  pulse = false,
  size = "sm",
  className = "",
  placeholder = "Town or city",
  skin,
}: PlaceFieldProps) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const wrapRef = useRef<HTMLDivElement>(null)
  const listId = `${id}-places`
  const noteId = `${id}-note`
  const hintId = `${id}-coords`
  const classes = fieldClasses(skin, size, flag)

  const matches = useMemo(() => searchPlaces(value), [value])
  const chosen = useMemo(() => findPlace(value), [value])
  const showList = open && matches.length > 0 && !(chosen && matches.length === 1)
  const { mounted, closing } = usePresence(showList)
  const query = normalize(value).split(",")[0].trim()
  const unknown = !chosen && normalize(value).length > MIN_QUERY && matches.length === 0
  // While the list fades out, keep showing the rows it had rather than jumping to the new ones
  const lastRows = useRef<Place[]>([])
  useEffect(() => {
    if (showList) lastRows.current = matches
  }, [showList, matches])
  const rows = showList ? matches : lastRows.current

  useOutsidePress(wrapRef, open, () => setOpen(false))

  const choose = (place: Place) => {
    onValue(placeLabel(place))
    setOpen(false)
    setActive(-1)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      if (!showList) return setOpen(true)
      const delta = event.key === "ArrowDown" ? 1 : -1
      setActive((i) => (i + delta + matches.length) % matches.length)
      return
    }
    // Enter takes the highlighted place, or the top one when none is highlighted yet
    if (event.key === "Enter" && showList && matches.length > 0) {
      event.preventDefault()
      choose(matches[active >= 0 ? active : 0])
      return
    }
    if (event.key === "Escape" && showList) {
      event.preventDefault()
      setOpen(false)
      setActive(-1)
    }
  }

  const describedBy = [flag?.text ? noteId : "", chosen && !flag?.text ? hintId : ""].filter(Boolean).join(" ") || undefined
  const listLive = mounted && rows.length > 0

  return (
    <div className={`${classes.field} ${className}`}>
      <label htmlFor={id} className={classes.label}>
        {label}
      </label>
      <div className="amy-pick" ref={wrapRef}>
        <input
          id={id}
          className={`${classes.input}${pulse ? " is-pulse" : ""}`}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showList}
          aria-controls={listId}
          aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
          aria-invalid={flag ? true : undefined}
          aria-describedby={describedBy}
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          value={value}
          onChange={(event) => {
            onValue(event.target.value)
            setOpen(true)
            setActive(-1)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
        />
        <ul
          id={listId}
          role="listbox"
          aria-label={`${label} suggestions`}
          className={`amy-pop amy-places${closing ? " is-closing" : ""}`}
          hidden={!listLive}
          onMouseDown={(event) => event.preventDefault()}
        >
          {listLive &&
            rows.map((place, i) => (
              <li
                key={`${place.city}-${place.country}`}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                className={`amy-place${i === active ? " is-active" : ""}`}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(place)}
              >
                <span className="amy-place-text">
                  <span className="amy-place-city">
                    <Highlight text={place.city} query={query} />
                  </span>
                  <span className="amy-place-area">{placeArea(place) || place.country}</span>
                </span>
                <span className="amy-place-coords">{formatCoords(place.lat, place.lng)}</span>
              </li>
            ))}
        </ul>
      </div>
      {flag?.text ? (
        <p id={noteId} className={classes.note}>
          {flag.text}
        </p>
      ) : chosen ? (
        <p id={hintId} className="amy-place-hint">
          <PinIcon />
          {formatCoords(chosen.lat, chosen.lng)}
        </p>
      ) : unknown ? (
        <p className="amy-place-hint">Not on the list? Type it in full and Amy will look it up.</p>
      ) : null}
    </div>
  )
}
