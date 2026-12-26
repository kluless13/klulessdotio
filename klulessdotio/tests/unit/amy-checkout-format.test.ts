import { describe, expect, it } from "vitest"
import { formatBirthDate, formatBirthTime, formatBorn } from "@/components/amy/checkout/format"

describe("birth details summary", () => {
  it("writes the date the way Paper does", () => {
    expect(formatBirthDate("1996-04-14")).toBe("14 April 1996")
    expect(formatBirthDate("14/04/1996")).toBe("14/04/1996")
    expect(formatBirthDate("1996-13-01")).toBe("1996-13-01")
  })

  it("writes the time with am and pm", () => {
    expect(formatBirthTime("06:40")).toBe("06:40 am")
    expect(formatBirthTime("00:15")).toBe("12:15 am")
    expect(formatBirthTime("13:05")).toBe("01:05 pm")
    expect(formatBirthTime("noon")).toBe("noon")
  })

  it("says when the time isn't known", () => {
    expect(formatBorn("1996-04-14", "06:40")).toBe("14 April 1996, 06:40 am")
    expect(formatBorn("1996-04-14", "")).toBe("14 April 1996, time not known")
  })
})
