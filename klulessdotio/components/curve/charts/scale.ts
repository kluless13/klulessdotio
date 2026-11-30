export type Range = readonly [number, number]
export type Point = readonly [number, number]

/** Maps a value in `domain` to the matching spot in `range`. A flat domain lands on the range start. */
export function linear(domain: Range, range: Range): (value: number) => number {
  const span = domain[1] - domain[0]
  if (span === 0) return () => range[0]
  return (value) => range[0] + ((value - domain[0]) / span) * (range[1] - range[0])
}

/** Maps years to x with a square root, so the short end of the curve gets room. */
export function sqrtYears(maxYears: number, range: Range): (years: number) => number {
  return (years) => range[0] + Math.sqrt(Math.max(0, years) / maxYears) * (range[1] - range[0])
}

function decimalsOf(step: number): number {
  for (let places = 0; places < 10; places += 1) {
    if (Math.abs(Math.round(step * 10 ** places) - step * 10 ** places) < 1e-9) return places
  }
  return 10
}

/**
 * A domain that covers every finite value, with the ends snapped out to the step.
 * One value, or all equal, gets a step of room on each side. Nothing finite gives [0, step].
 */
export function niceDomain(values: readonly number[], step: number): [number, number] {
  const size = Number.isFinite(step) && step > 0 ? step : 1
  const finite = values.filter(Number.isFinite)
  if (finite.length === 0) return [0, size]
  const places = decimalsOf(size)
  const round = (n: number) => Number(n.toFixed(places))
  const min = Math.min(...finite)
  const max = Math.max(...finite)
  const low = Math.floor(min / size + 1e-9) * size
  const high = Math.ceil(max / size - 1e-9) * size
  if (min === max) return [round(low - size), round(high + size)]
  return [round(low), round(high)]
}
