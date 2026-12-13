/** Modular arithmetic over small whole numbers: the clock and the toy curve. */

/** a mod m, always in [0, m), even for negative a. */
export function mod(a: number, m: number): number {
  return ((a % m) + m) % m
}

/** b^e mod m by repeated squaring. */
export function modPow(b: number, e: number, m: number): number {
  let result = 1
  let base = mod(b, m)
  let exp = e
  while (exp > 0) {
    if (exp & 1) result = mod(result * base, m)
    base = mod(base * base, m)
    exp >>= 1
  }
  return result
}

/** The number that multiplies a to 1, mod a prime p. Zero has none. */
export function modInverse(a: number, p: number): number {
  const r = mod(a, p)
  if (r === 0) throw new Error("Zero has no inverse")
  return modPow(r, p - 2, p)
}
