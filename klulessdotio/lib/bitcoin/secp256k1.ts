/**
 * Bitcoin's real curve, secp256k1, in BigInt. Used once at build time to show the worked example for key 1.
 * It is plain affine maths with no side-channel protection, so it must never touch a real key.
 * BigInt values go through BigInt() because the project's TypeScript target predates bigint literals.
 */

type Affine = { readonly x: bigint; readonly y: bigint }
type Point = Affine | null

const ZERO = BigInt(0)
const ONE = BigInt(1)
const TWO = BigInt(2)
const THREE = BigInt(3)

export const SECP = {
  /** 2^256 − 2^32 − 977 */
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  G: {
    x: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
    y: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8"),
  },
} as const

const mod = (a: bigint) => ((a % SECP.p) + SECP.p) % SECP.p

function powMod(base: bigint, exp: bigint): bigint {
  let result = ONE
  let b = mod(base)
  let e = exp
  while (e > ZERO) {
    if (e % TWO === ONE) result = mod(result * b)
    b = mod(b * b)
    e /= TWO
  }
  return result
}

const inverse = (a: bigint) => powMod(a, SECP.p - TWO)

function add(P: Point, Q: Point): Point {
  if (P === null) return Q
  if (Q === null) return P
  if (P.x === Q.x && mod(P.y + Q.y) === ZERO) return null
  const slope = P.x === Q.x ? mod(THREE * P.x * P.x * inverse(TWO * P.y)) : mod((Q.y - P.y) * inverse(Q.x - P.x))
  const x = mod(slope * slope - P.x - Q.x)
  return { x, y: mod(slope * (P.x - x) - P.y) }
}

export function secpMultiply(k: bigint): Affine {
  if (k < ONE || k >= SECP.n) throw new Error("Scalar out of range")
  let result: Point = null
  for (const bit of k.toString(2)) {
    result = add(result, result)
    if (bit === "1") result = add(result, SECP.G)
  }
  if (result === null) throw new Error("Unexpected point at infinity")
  return result
}

/** 33 bytes: 02 or 03 for an even or odd y, then x. */
export function compressedPubkey(k: bigint): Uint8Array {
  const { x, y } = secpMultiply(k)
  const hex = x.toString(16).padStart(64, "0")
  const bytes = Uint8Array.from({ length: 32 }, (_, i) => parseInt(hex.slice(i * 2, i * 2 + 2), 16))
  return new Uint8Array([y % TWO === ZERO ? 2 : 3, ...bytes])
}
