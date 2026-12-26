import { describe, expect, it } from "vitest"
import {
  addDays,
  addMonths,
  clampToToday,
  daysInMonth,
  formatLong,
  formatSpoken,
  leadingBlanks,
  monthGrid,
  moveIndex,
  parseIso,
  startingPoint,
  toIso,
  todayYmd,
  yearRange,
  YEARS_BACK,
} from "@/components/amy/checkout/calendar"

const TODAY = { year: 2026, month: 11, day: 26 }

describe("birth date values", () => {
  it("reads and writes the ISO string the form keeps", () => {
    expect(parseIso("1996-04-14")).toEqual({ year: 1996, month: 3, day: 14 })
    expect(toIso({ year: 1996, month: 3, day: 14 })).toBe("1996-04-14")
    expect(toIso({ year: 2000, month: 0, day: 5 })).toBe("2000-01-05")
  })

  it("refuses dates that don't exist", () => {
    expect(parseIso("1996-02-30")).toBeNull()
    expect(parseIso("1996-13-01")).toBeNull()
    expect(parseIso("14/04/1996")).toBeNull()
    expect(parseIso("")).toBeNull()
    expect(parseIso("2000-02-29")).toEqual({ year: 2000, month: 1, day: 29 })
    expect(parseIso("1900-02-29")).toBeNull()
  })

  it("shows the chosen date in words, and nothing when empty", () => {
    expect(formatLong("1996-04-14")).toBe("14 April 1996")
    expect(formatLong("")).toBe("")
    expect(formatSpoken({ year: 1996, month: 3, day: 14 })).toBe("Sunday, 14 April 1996")
  })

  it("takes today from the clock", () => {
    expect(todayYmd(new Date(2026, 11, 26, 9))).toEqual(TODAY)
  })
})

describe("the month grid", () => {
  it("starts weeks on Monday with blanks before the 1st", () => {
    // 1 April 1996 was a Monday; 1 December 2026 is a Tuesday; 1 September 2024 was a Sunday
    expect(leadingBlanks(1996, 3)).toBe(0)
    expect(leadingBlanks(2026, 11)).toBe(1)
    expect(leadingBlanks(2024, 8)).toBe(6)
  })

  it("lays out every day in rows of seven", () => {
    const weeks = monthGrid(2024, 8)
    expect(weeks.every((week) => week.length === 7)).toBe(true)
    expect(weeks[0]).toEqual([null, null, null, null, null, null, 1])
    expect(weeks.flat().filter((d) => d !== null)).toHaveLength(30)
    expect(weeks.at(-1)?.at(-1)).toBeNull()
  })

  it("needs no trailing blanks when the month ends on a Sunday", () => {
    // February 2021: starts Monday, 28 days, four full weeks
    expect(monthGrid(2021, 1)).toHaveLength(4)
    expect(monthGrid(2021, 1).flat()).not.toContain(null)
  })

  it("knows month lengths, leap years included", () => {
    expect(daysInMonth(2024, 1)).toBe(29)
    expect(daysInMonth(2023, 1)).toBe(28)
    expect(daysInMonth(1996, 3)).toBe(30)
  })
})

describe("moving around", () => {
  it("steps days across months and years", () => {
    expect(addDays({ year: 1996, month: 0, day: 1 }, -1)).toEqual({ year: 1995, month: 11, day: 31 })
    expect(addDays({ year: 1996, month: 1, day: 28 }, 7)).toEqual({ year: 1996, month: 2, day: 6 })
  })

  it("steps months, keeping the day where it can", () => {
    expect(addMonths({ year: 1996, month: 2, day: 31 }, -1)).toEqual({ year: 1996, month: 1, day: 29 })
    expect(addMonths({ year: 1996, month: 0, day: 15 }, -1)).toEqual({ year: 1995, month: 11, day: 15 })
    expect(addMonths({ year: 1996, month: 11, day: 15 }, 12)).toEqual({ year: 1997, month: 11, day: 15 })
  })

  it("never goes past today", () => {
    expect(clampToToday({ year: 2027, month: 0, day: 3 }, TODAY)).toEqual(TODAY)
    expect(clampToToday({ year: 2026, month: 11, day: 27 }, TODAY)).toEqual(TODAY)
    expect(clampToToday({ year: 1996, month: 3, day: 14 }, TODAY)).toEqual({ year: 1996, month: 3, day: 14 })
  })

  it("offers about a hundred years, newest first", () => {
    const years = yearRange(TODAY)
    expect(years[0]).toBe(2026)
    expect(years).toHaveLength(YEARS_BACK + 1)
    expect(years.at(-1)).toBeLessThanOrEqual(1926)
  })

  it("opens on the chosen date, or thirty years back when empty", () => {
    expect(startingPoint("1996-04-14", TODAY)).toEqual({ year: 1996, month: 3, day: 14 })
    expect(startingPoint("", TODAY)).toEqual({ year: 1996, month: 0, day: 1 })
  })

  it("moves through a grid with the arrow keys and stays inside it", () => {
    expect(moveIndex(5, "ArrowRight", 4, 12)).toBe(6)
    expect(moveIndex(5, "ArrowDown", 4, 12)).toBe(9)
    expect(moveIndex(1, "ArrowUp", 4, 12)).toBe(0)
    expect(moveIndex(11, "ArrowRight", 4, 12)).toBe(11)
    expect(moveIndex(5, "Home", 4, 12)).toBe(0)
    expect(moveIndex(5, "End", 4, 12)).toBe(11)
    expect(moveIndex(5, "Tab", 4, 12)).toBe(5)
  })
})
