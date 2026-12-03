import type { Point, Series } from "./types"

const toIndex = (month: string) => Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1
const fromIndex = (i: number) => `${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`

export const addMonths = (month: string, n: number): string => fromIndex(toIndex(month) + n)

/** Months from `a` to `b`: positive when `b` is later. */
export const monthsBetween = (a: string, b: string): number => toIndex(b) - toIndex(a)

/** Centred 3-month mean. A month is kept only when both calendar neighbours exist, so gaps are never averaged across. */
export function smooth3(series: Series): Series {
  const byMonth = new Map(series.map((p) => [p.month, p.value]))
  return series.flatMap(({ month, value }): Point[] => {
    const before = byMonth.get(addMonths(month, -1))
    const after = byMonth.get(addMonths(month, 1))
    return before === undefined || after === undefined ? [] : [{ month, value: (before + value + after) / 3 }]
  })
}

/** `num` as a percentage of `den`, for the months both have. */
export function ratio(num: Series, den: Series): Series {
  const bottom = new Map(den.map((p) => [p.month, p.value]))
  return num.flatMap(({ month, value }): Point[] => {
    const d = bottom.get(month)
    return d ? [{ month, value: (value / d) * 100 }] : []
  })
}
