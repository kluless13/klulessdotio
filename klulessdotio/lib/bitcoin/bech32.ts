/**
 * bech32 (BIP173) and bech32m (BIP350) segwit addresses. Version 0 must use bech32; version 1 and up must use bech32m.
 */

const CHARSET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l"
const GENERATOR = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3]
const BECH32 = 1
const BECH32M = 0x2bc830a3
const HRPS = ["bc", "tb", "bcrt"] as const

export type Segwit = { hrp: (typeof HRPS)[number]; version: number; program: Uint8Array }

function polymod(values: readonly number[]): number {
  let chk = 1
  for (const v of values) {
    const top = chk >>> 25
    chk = ((chk & 0x1ffffff) << 5) ^ v
    GENERATOR.forEach((g, i) => {
      if ((top >>> i) & 1) chk ^= g
    })
  }
  return chk >>> 0
}

const expandHrp = (hrp: string) => [...[...hrp].map((c) => c.charCodeAt(0) >> 5), 0, ...[...hrp].map((c) => c.charCodeAt(0) & 31)]

/** Regroups bits, e.g. 8-bit bytes into 5-bit words. Null if padding is wrong when not padding. */
function convertBits(data: readonly number[], from: number, to: number, padOut: boolean): number[] | null {
  let acc = 0
  let bits = 0
  const out: number[] = []
  const max = (1 << to) - 1
  for (const value of data) {
    acc = (acc << from) | value
    bits += from
    while (bits >= to) {
      bits -= to
      out.push((acc >> bits) & max)
    }
  }
  if (padOut) {
    if (bits > 0) out.push((acc << (to - bits)) & max)
  } else if (bits >= from || ((acc << (to - bits)) & max) !== 0) {
    return null
  }
  return out
}

/** Splits and verifies a bech32 or bech32m string. Returns which constant matched. */
function decodeRaw(addr: string): { hrp: string; words: number[]; constant: number } | null {
  if (addr.length > 90 || (addr !== addr.toLowerCase() && addr !== addr.toUpperCase())) return null
  const lower = addr.toLowerCase()
  const sep = lower.lastIndexOf("1")
  if (sep < 1 || sep + 7 > lower.length) return null
  const hrp = lower.slice(0, sep)
  const words = [...lower.slice(sep + 1)].map((c) => CHARSET.indexOf(c))
  if (words.some((w) => w < 0)) return null
  const constant = polymod([...expandHrp(hrp), ...words])
  if (constant !== BECH32 && constant !== BECH32M) return null
  return { hrp, words: words.slice(0, -6), constant }
}

export function decodeSegwit(addr: string): Segwit | null {
  const raw = decodeRaw(addr)
  if (!raw || raw.words.length < 1) return null
  const hrp = HRPS.find((h) => h === raw.hrp)
  if (!hrp) return null
  const [version, ...data] = raw.words
  if (version > 16) return null
  if ((version === 0) !== (raw.constant === BECH32)) return null
  const program = convertBits(data, 5, 8, false)
  if (!program || program.length < 2 || program.length > 40) return null
  if (version === 0 && program.length !== 20 && program.length !== 32) return null
  return { hrp, version, program: new Uint8Array(program) }
}

export function encodeSegwit(hrp: string, version: number, program: Uint8Array): string {
  const words = [version, ...(convertBits(Array.from(program), 8, 5, true) ?? [])]
  const constant = version === 0 ? BECH32 : BECH32M
  const mod = polymod([...expandHrp(hrp), ...words, 0, 0, 0, 0, 0, 0]) ^ constant
  const check = Array.from({ length: 6 }, (_, i) => (mod >>> (5 * (5 - i))) & 31)
  return `${hrp}1${[...words, ...check].map((w) => CHARSET[w]).join("")}`
}
