import { describe, expect, it } from "vitest"
import { readingsSentence } from "@/components/amy/thanks/words"

describe("what Amy is writing", () => {
  it("lists the readings the way Paper does", () => {
    expect(readingsSentence(["reading:birth-chart", "reading:2027", "reading:love", "guide:aries"], "Theo")).toBe(
      "Amy reads and writes each chart herself: your birth chart reading, your 2027 report, and the love reading for you and Theo.",
    )
  })

  it("handles one or two readings, and love without a partner", () => {
    expect(readingsSentence(["reading:tarot"], "")).toBe("Amy reads and writes each chart herself: your tarot reading.")
    expect(readingsSentence(["reading:love", "reading:questions"], "")).toBe(
      "Amy reads and writes each chart herself: your love reading and the answers to your questions.",
    )
  })

  it("says nothing when there are only guides", () => {
    expect(readingsSentence(["guide:leo"], "")).toBe("")
  })
})
