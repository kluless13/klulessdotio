import { describe, expect, it } from "vitest"
import { EMPTY_BOOKING, toBirthIso, validateBooking, type BookingInput } from "@/components/amy/readings/validate"

const TODAY = new Date(2026, 11, 26)

const filled: BookingInput = {
  ...EMPTY_BOOKING,
  name: "Maya Laurent",
  email: "maya@example.com",
  birthDate: "1996-04-14",
  birthTime: "06:40",
  birthPlace: "London, United Kingdom",
}

const check = (patch: Partial<BookingInput>) => validateBooking({ ...filled, ...patch }, TODAY)

describe("Amy's reading booking form", () => {
  it("accepts a fully filled form and tidies the details for checkout, keeping the date as ISO", () => {
    const result = check({ name: "  Maya Laurent ", birthPlace: " London, United Kingdom " })
    expect(result.ok).toBe(true)
    expect(result.errors).toEqual({})
    expect(result.details).toEqual({
      name: "Maya Laurent",
      birthDate: "1996-04-14",
      birthTime: "06:40",
      timeUnknown: false,
      birthPlace: "London, United Kingdom",
    })
  })

  it("asks for every required field when the form is empty", () => {
    const result = validateBooking(EMPTY_BOOKING, TODAY)
    expect(result.ok).toBe(false)
    expect(result.details).toBeUndefined()
    expect(Object.keys(result.errors).sort()).toEqual(["birthDate", "birthPlace", "birthTime", "name"])
  })

  it("treats blank spaces as empty", () => {
    const result = check({ name: "   ", birthPlace: "\t" })
    expect(result.errors.name).toBeDefined()
    expect(result.errors.birthPlace).toBeDefined()
  })

  it("lets someone book without a birth time when they tick that they don't know it", () => {
    const result = check({ birthTime: "", timeUnknown: true })
    expect(result.ok).toBe(true)
    expect(result.details?.timeUnknown).toBe(true)
    expect(result.details?.birthTime).toBe("")
  })

  it("drops a typed time when the box is ticked", () => {
    expect(check({ birthTime: "nonsense", timeUnknown: true }).details?.birthTime).toBe("")
  })

  it("takes the calendar's ISO date as it is", () => {
    expect(check({ birthDate: "2000-01-01" }).details?.birthDate).toBe("2000-01-01")
    expect(check({ birthDate: " 1996-04-14 " }).details?.birthDate).toBe("1996-04-14")
  })

  it("still accepts an older typed day, month and year, and hands checkout ISO", () => {
    ;["14/04/1996", "14 / 04 / 1996", "14-4-1996", "14.04.1996"].forEach((birthDate) => {
      expect(check({ birthDate }).details?.birthDate, birthDate).toBe("1996-04-14")
    })
    expect(check({ birthDate: "1-1-2000" }).details?.birthDate).toBe("2000-01-01")
  })

  it("rejects dates that aren't real or haven't happened", () => {
    ;[
      "31/02/1996",
      "14/13/1996",
      "1996-02-30",
      "1996-13-01",
      "April 14",
      "14/04/96",
      "01/01/1850",
      "1850-01-01",
      "27/12/2026",
      "2026-12-27",
    ].forEach((birthDate) => {
      expect(check({ birthDate }).errors.birthDate, birthDate).toBeDefined()
    })
    expect(check({ birthDate: "26/12/2026" }).ok).toBe(true)
    expect(check({ birthDate: "2026-12-26" }).ok).toBe(true)
  })

  it("turns saved birth dates into the picker's ISO value, or nothing when they can't be read", () => {
    expect(toBirthIso("14 / 04 / 1996")).toBe("1996-04-14")
    expect(toBirthIso("1996-04-14")).toBe("1996-04-14")
    expect(toBirthIso("")).toBe("")
    expect(toBirthIso("someday")).toBe("")
    expect(toBirthIso("31/02/1996")).toBe("")
  })

  it("accepts a time in 24 hour or am/pm form", () => {
    ;["06:40", "6:40", "18.30", "6:40 am", "6:40pm", "6 pm", "00:00", "23:59"].forEach((birthTime) => {
      expect(check({ birthTime }).ok, birthTime).toBe(true)
    })
  })

  it("rejects times that can't be right", () => {
    ;["24:00", "12:60", "13:00 pm", "0 am", "soon", "640"].forEach((birthTime) => {
      expect(check({ birthTime }).errors.birthTime, birthTime).toBeDefined()
    })
  })

  it("leaves the email optional but checks it when given", () => {
    expect(check({ email: "" }).ok).toBe(true)
    expect(check({ email: "maya@" }).errors.email).toBeDefined()
    expect(check({ email: "maya@example" }).errors.email).toBeDefined()
  })

  it("writes errors as short plain sentences", () => {
    const { errors } = validateBooking(EMPTY_BOOKING, TODAY)
    Object.values(errors).forEach((message) => {
      expect(message).toMatch(/^[A-Z].*\.$/)
      expect(message).not.toMatch(/—/)
    })
  })
})
