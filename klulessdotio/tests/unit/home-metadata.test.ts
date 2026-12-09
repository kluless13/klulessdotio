import { describe, expect, it } from "vitest"
import { metadata } from "@/app/page"

const EXPECTED = "Angad Maniyambath: Head of AI at Truflation, writing on AI"

describe("home page metadata", () => {
  it("has a title between 50 and 60 characters, as Bing recommends", () => {
    expect(metadata.title).toBe(EXPECTED)
    expect(EXPECTED.length).toBeGreaterThanOrEqual(50)
    expect(EXPECTED.length).toBeLessThanOrEqual(60)
  })

  it("uses the same title for sharing cards and keeps the canonical", () => {
    expect(metadata.openGraph?.title).toBe(EXPECTED)
    expect(metadata.twitter?.title).toBe(EXPECTED)
    expect(metadata.alternates?.canonical).toBe("https://1tx.dev")
    expect(metadata.openGraph).toMatchObject({ url: "https://1tx.dev", siteName: "1tx.dev", type: "website" })
  })
})
