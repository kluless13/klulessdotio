"use client"

/**
 * Birth details someone typed on a reading page, kept in this browser so checkout can start filled in.
 * Nothing is sent anywhere. Written by the reading pages, read by checkout.
 */

export const DETAILS_KEY = "amy-details-v1"

export type BirthDetails = {
  name: string
  birthDate: string
  birthTime: string
  timeUnknown: boolean
  birthPlace: string
}

export const EMPTY_DETAILS: BirthDetails = { name: "", birthDate: "", birthTime: "", timeUnknown: false, birthPlace: "" }

export function readDetails(): BirthDetails {
  try {
    const raw = window.localStorage.getItem(DETAILS_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : null
    if (!parsed || typeof parsed !== "object") return EMPTY_DETAILS
    const p = parsed as Record<string, unknown>
    const str = (k: keyof BirthDetails) => (typeof p[k] === "string" ? (p[k] as string) : "")
    return {
      name: str("name"),
      birthDate: str("birthDate"),
      birthTime: str("birthTime"),
      timeUnknown: p.timeUnknown === true,
      birthPlace: str("birthPlace"),
    }
  } catch {
    return EMPTY_DETAILS
  }
}

export function saveDetails(details: BirthDetails): void {
  try {
    window.localStorage.setItem(DETAILS_KEY, JSON.stringify(details))
  } catch {
    // Storage is blocked: checkout just starts empty
  }
}
