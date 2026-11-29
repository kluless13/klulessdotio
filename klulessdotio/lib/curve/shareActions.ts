// Browser-only helpers for the share menu. Each runs from a click handler, never on load.

import { isSkyTone, type SkyTone } from "./share"

/**
 * The tone the page is showing around an element, read when the menu is used so the PNG matches what the visitor sees.
 * The nearest data-tone wins (ToneShell sets it from the live sky). Inside the curve page before the sky is ready, the head
 * script's day class on the root decides, as the CSS does: day if present, else night. Anywhere else, and on the server, day.
 */
export function currentTone(el: Element | null | undefined): SkyTone {
  if (!el || typeof document === "undefined") return "day"
  const marked = el.closest("[data-tone]")?.getAttribute("data-tone")
  if (isSkyTone(marked)) return marked
  if (!el.closest(".curve")) return "day"
  return document.documentElement.classList.contains("day") ? "day" : "night"
}

export type ShareToast = "Image copied" | "Link copied" | "Downloaded" | "Image not available"

const REVOKE_MS = 1000

/** Saves a blob through a temporary download link, then frees its object URL. */
function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.rel = "noopener"
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_MS)
}

/** The card's PNG, or a rejection when the route answers anything but 200 (a 404 for a card with no headline, a 503). */
async function pngBlob(href: string): Promise<Blob> {
  const response = await fetch(href)
  if (!response.ok) throw new Error(`Card image returned ${response.status}`)
  return response.blob()
}

/** Saves the PNG once it has loaded. A failed load saves nothing and says the image isn't available. */
async function saveWhenLoaded(blob: Promise<Blob>, filename: string): Promise<ShareToast> {
  try {
    saveBlob(await blob, filename)
    return "Downloaded"
  } catch {
    return "Image not available"
  }
}

/** Downloads the card's PNG after checking the response, so an error page is never saved as an image. */
export const downloadImage = (href: string, filename: string): Promise<ShareToast> => saveWhenLoaded(pngBlob(href), filename)

type ClipboardItemCtor = new (items: Record<string, Promise<Blob>>) => ClipboardItem

const clipboardItem = (): ClipboardItemCtor | undefined => {
  const ctor = (globalThis as { ClipboardItem?: unknown }).ClipboardItem
  return typeof ctor === "function" ? (ctor as ClipboardItemCtor) : undefined
}

/**
 * Puts the card's PNG on the clipboard. The item gets a Promise, not a Blob, so Safari keeps the click's permission
 * while the image loads. Where image copy is missing or refused, the same PNG is downloaded instead, with no error shown.
 */
export async function copyImage(href: string, filename: string): Promise<ShareToast> {
  const Item = clipboardItem()
  const clipboard = typeof navigator === "undefined" ? undefined : navigator.clipboard
  if (!Item || typeof clipboard?.write !== "function") return downloadImage(href, filename)
  const blob = pngBlob(href)
  // Handled below either way; this stops an unhandled rejection when the write fails first.
  blob.catch(() => undefined)
  try {
    await clipboard.write([new Item({ "image/png": blob })])
    return "Image copied"
  } catch {
    return saveWhenLoaded(blob, filename)
  }
}

/** Whether the browser can write text to the clipboard at all; when it can't, the menu shows the link to copy by hand. */
export const canWriteText = (): boolean => typeof navigator !== "undefined" && typeof navigator.clipboard?.writeText === "function"

/** Writes the link; resolves false when the browser refuses, so the caller can show it to copy by hand. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
