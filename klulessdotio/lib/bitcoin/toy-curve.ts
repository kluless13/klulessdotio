import { mod, modInverse } from "./modular"

/**
 * Bitcoin's equation, y² = x³ + 7, over the small prime 67. It has 79 points counting infinity,
 * and 79 is prime, so every point generates the whole group, as on the real curve.
 */
export const TOY = { p: 67, b: 7, G: { x: 2, y: 22 }, order: 79 } as const

export type Affine = { readonly x: number; readonly y: number }
/** null is the point at infinity, the group's zero. */
export type Point = Affine | null
export type Hop = { readonly k: number; readonly point: Point; readonly op: "start" | "double" | "add" }

const { p } = TOY

/** Every point other than infinity, sorted by x then y. */
export function toyPoints(): readonly Affine[] {
  const points: Affine[] = []
  for (let x = 0; x < p; x++) {
    const rhs = mod(x ** 3 + TOY.b, p)
    for (let y = 0; y < p; y++) if (mod(y * y, p) === rhs) points.push({ x, y })
  }
  return points
}

/** The chord-and-tangent rule, with every division done as a modular inverse. */
export function addPoints(P: Point, Q: Point): Point {
  if (P === null) return Q
  if (Q === null) return P
  if (P.x === Q.x && mod(P.y + Q.y, p) === 0) return null
  const slope =
    P.x === Q.x ? mod(3 * P.x * P.x * modInverse(2 * P.y, p), p) : mod((Q.y - P.y) * modInverse(Q.x - P.x, p), p)
  const x = mod(slope * slope - P.x - Q.x, p)
  const y = mod(slope * (P.x - x) - P.y, p)
  return { x, y }
}

/** Double-and-add from G, reading k's bits from the top, with one hop for every doubling and every addition. */
export function multiplyTrace(k: number): readonly Hop[] {
  if (!Number.isInteger(k) || k < 1 || k > TOY.order) throw new Error(`Key must be 1 to ${TOY.order}`)
  const bits = k.toString(2).slice(1)
  return [...bits].reduce<Hop[]>(
    (hops, bit) => {
      const prev = hops[hops.length - 1]
      const doubled: Hop = { k: prev.k * 2, point: addPoints(prev.point, prev.point), op: "double" }
      if (bit === "0") return [...hops, doubled]
      return [...hops, doubled, { k: doubled.k + 1, point: addPoints(doubled.point, TOY.G), op: "add" }]
    },
    [{ k: 1, point: TOY.G, op: "start" }],
  )
}
