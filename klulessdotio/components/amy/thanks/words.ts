/** Words for the thank-you page, kept pure so they can be tested */

function phrase(key: string, partnerName: string): string | null {
  switch (key) {
    case "reading:birth-chart":
      return "your birth chart reading"
    case "reading:2027":
      return "your 2027 report"
    case "reading:love":
      return partnerName ? `the love reading for you and ${partnerName}` : "your love reading"
    case "reading:questions":
      return "the answers to your questions"
    case "reading:tarot":
      return "your tarot reading"
    default:
      return null
  }
}

function joinList(parts: readonly string[]): string {
  if (parts.length <= 1) return parts.join("")
  if (parts.length === 2) return `${parts[0]} and ${parts[1]}`
  return `${parts.slice(0, -1).join(", ")}, and ${parts[parts.length - 1]}`
}

/** "Amy reads and writes each chart herself: your birth chart reading, your 2027 report, and ..." */
export function readingsSentence(keys: readonly string[], partnerName: string): string {
  const parts = keys.map((key) => phrase(key, partnerName.trim())).filter((p): p is string => p !== null)
  return parts.length ? `Amy reads and writes each chart herself: ${joinList(parts)}.` : ""
}
