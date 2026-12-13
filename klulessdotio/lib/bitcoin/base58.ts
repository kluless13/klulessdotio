import { sha256 } from "./sha256"

/** Bitcoin's Base58 alphabet: no 0, O, I or l, so the address can't be misread. */
const ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"

/** Big-endian base conversion over byte arrays, so no BigInt is needed. */
function convert(digits: readonly number[], from: number, to: number): number[] {
  const out: number[] = []
  for (const digit of digits) {
    let carry = digit
    for (let i = 0; i < out.length; i++) {
      carry += out[i] * from
      out[i] = carry % to
      carry = Math.floor(carry / to)
    }
    while (carry > 0) {
      out.push(carry % to)
      carry = Math.floor(carry / to)
    }
  }
  return out.reverse()
}

const leadingCount = <T>(items: ArrayLike<T>, value: T) => {
  let n = 0
  while (n < items.length && items[n] === value) n++
  return n
}

export function base58Decode(s: string): Uint8Array | null {
  const digits = Array.from(s, (ch) => ALPHABET.indexOf(ch))
  if (digits.some((d) => d < 0)) return null
  const zeros = leadingCount(s, "1")
  return new Uint8Array([...new Array<number>(zeros).fill(0), ...convert(digits.slice(zeros), 58, 256)])
}

export function base58Encode(bytes: Uint8Array): string {
  const zeros = leadingCount(bytes, 0)
  const digits = convert(Array.from(bytes.subarray(zeros)), 256, 58)
  return "1".repeat(zeros) + digits.map((d) => ALPHABET[d]).join("")
}

const checksum = (data: Uint8Array) => sha256(sha256(data)).subarray(0, 4)

/** A version byte, a payload, and four checksum bytes from a double SHA-256. Null on any mismatch. */
export function base58CheckDecode(s: string): { version: number; payload: Uint8Array } | null {
  const bytes = base58Decode(s)
  if (!bytes || bytes.length < 5) return null
  const body = bytes.subarray(0, bytes.length - 4)
  const expected = checksum(body)
  const actual = bytes.subarray(bytes.length - 4)
  if (expected.some((b, i) => b !== actual[i])) return null
  return { version: body[0], payload: body.slice(1) }
}

export function base58CheckEncode(version: number, payload: Uint8Array): string {
  const body = new Uint8Array([version, ...payload])
  return base58Encode(new Uint8Array([...body, ...checksum(body)]))
}
