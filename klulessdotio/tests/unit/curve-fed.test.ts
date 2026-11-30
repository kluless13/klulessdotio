import { describe, expect, it } from "vitest"
import { readFileSync } from "node:fs"
import path from "node:path"
import { episodes, fedMoves } from "@/lib/curve/fed"
import { parseFomcCalendar } from "@/lib/curve/fomc"
import { parseFredCsv } from "@/lib/curve/fred"

const root = path.join(process.cwd(), "tests/fixtures/curve")
const upper = parseFredCsv(readFileSync(path.join(root, "fred/DFEDTARU.csv"), "utf8"))
const meetings = parseFomcCalendar(readFileSync(path.join(root, "fomccalendars.html"), "utf8"))

describe("fedMoves", () => {
  const moves = fedMoves(upper, meetings, "2015-01-01")

  it("snaps moves to the FOMC decision day", () => {
    expect(moves).toContainEqual({ day: "2026-09-16", bp: 25 })
    expect(moves).toContainEqual({ day: "2024-09-18", bp: -50 })
  })

  it("keeps the effective day when no meeting is within 3 days", () => {
    const s = new Map([["2020-01-01", 1.75], ["2020-01-02", 1.75], ["2020-01-10", 1.5]])
    expect(fedMoves(s, ["2020-01-05"], "2020-01-01")).toEqual([{ day: "2020-01-10", bp: -25 }])
    expect(fedMoves(s, ["2020-01-07"], "2020-01-01")).toEqual([{ day: "2020-01-07", bp: -25 }])
  })

  it("ignores changes before since", () => {
    expect(moves.every((m) => m.day >= "2015-01-01")).toBe(true)
    expect(fedMoves(upper, meetings, "2026-10-01")).toEqual([])
  })
})

describe("episodes", () => {
  it("labels the first move of each cycle, newest first", () => {
    const list = episodes(fedMoves(upper, meetings, "2015-01-01"))
    expect(list[0]).toEqual({ day: "2026-09-16", label: "First hike, Sep 2026" })
    expect(list[1]).toEqual({ day: "2024-09-18", label: "First cut, Sep 2024" })
    expect(list.map((e) => e.day)).toEqual([...list.map((e) => e.day)].sort().reverse())
  })

  it("is empty without moves", () => expect(episodes([])).toEqual([]))
})
