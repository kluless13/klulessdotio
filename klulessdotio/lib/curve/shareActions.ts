// Browser-only helpers for the share menu. Each runs from a click handler, never on load.

export type ShareToast = "Image copied" | "Link copied" | "Downloaded"

/** Saves a same-site file through a temporary download link. */
export function downloadFile(href: string, filename: string): ShareToast {
  const link = document.createElement("a")
  link.href = href
  link.download = filename
  link.rel = "noopener"
  document.body.append(link)
  link.click()
  link.remove()
  return "Downloaded"
}

type ClipboardItemCtor = new (items: Record<string, Promise<Blob>>) => ClipboardItem

const clipboardItem = (): ClipboardItemCtor | undefined => {
  const ctor = (globalThis as { ClipboardItem?: unknown }).ClipboardItem
  return typeof ctor === "function" ? (ctor as ClipboardItemCtor) : undefined
}

async function pngBlob(href: string): Promise<Blob> {
  const response = await fetch(href)
  if (!response.ok) throw new Error(`Card image returned ${response.status}`)
  return response.blob()
}

/**
 * Puts the card's PNG on the clipboard. The item gets a Promise, not a Blob, so Safari keeps the click's permission
 * while the image loads. Where image copy is missing or refused, the PNG is downloaded instead, with no error shown.
 */
export async function copyImage(href: string, filename: string): Promise<ShareToast> {
  const Item = clipboardItem()
  const clipboard = typeof navigator === "undefined" ? undefined : navigator.clipboard
  if (!Item || typeof clipboard?.write !== "function") return downloadFile(href, filename)
  try {
    await clipboard.write([new Item({ "image/png": pngBlob(href) })])
    return "Image copied"
  } catch {
    return downloadFile(href, filename)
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
