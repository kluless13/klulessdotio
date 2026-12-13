import { base58CheckDecode } from "./base58"
import { decodeSegwit } from "./bech32"
import { looksSecret } from "./guard"

export type Network = "mainnet" | "testnet"

export type Verdict =
  | { kind: "empty" }
  | { kind: "secret" }
  | { kind: "invalid" }
  | { kind: "hidden"; type: "P2PKH" | "P2WPKH"; network: Network }
  | { kind: "depends"; type: "P2SH" | "P2WSH"; network: Network }
  | { kind: "exposed"; type: "P2TR"; network: Network }
  | { kind: "future"; version: number; network: Network }

/** The longest real address is a 90-character bech32 string; anything far past that isn't one. */
const MAX_LENGTH = 200
/** How much of a long paste the secret guard reads: enough for any written-out seed, and linear time. */
const GUARD_LENGTH = 2000

const BASE58_VERSIONS: Record<number, Verdict> = {
  0x00: { kind: "hidden", type: "P2PKH", network: "mainnet" },
  0x05: { kind: "depends", type: "P2SH", network: "mainnet" },
  0x6f: { kind: "hidden", type: "P2PKH", network: "testnet" },
  0xc4: { kind: "depends", type: "P2SH", network: "testnet" },
}

function fromBase58(s: string): Verdict | null {
  const decoded = base58CheckDecode(s)
  if (!decoded || decoded.payload.length !== 20) return null
  return BASE58_VERSIONS[decoded.version] ?? null
}

function fromSegwit(s: string): Verdict | null {
  const decoded = decodeSegwit(s)
  if (!decoded) return null
  const network: Network = decoded.hrp === "bc" ? "mainnet" : "testnet"
  const size = decoded.program.length
  if (decoded.version === 0) {
    return size === 20 ? { kind: "hidden", type: "P2WPKH", network } : { kind: "depends", type: "P2WSH", network }
  }
  if (decoded.version === 1 && size === 32) return { kind: "exposed", type: "P2TR", network }
  return { kind: "future", version: decoded.version, network }
}

/**
 * What an address says about its public key. The private-key guard runs first, before any decoding,
 * and nothing here touches the network or keeps the input.
 */
export function checkAddress(input: string): Verdict {
  const s = input.trim()
  if (s === "") return { kind: "empty" }
  // The guard runs before the length cap, since a written-out 24-word seed is longer than any address.
  if (looksSecret(s.slice(0, GUARD_LENGTH))) return { kind: "secret" }
  if (s.length > MAX_LENGTH) return { kind: "invalid" }
  return fromBase58(s) ?? fromSegwit(s) ?? { kind: "invalid" }
}
