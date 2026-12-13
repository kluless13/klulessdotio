import { createHash } from "node:crypto"
import { base58CheckEncode } from "./base58"
import { encodeSegwit } from "./bech32"
import { SECP, compressedPubkey } from "./secp256k1"
import { sha256, toHex } from "./sha256"

/**
 * Server only (it uses node:crypto): the public key to address chain for the page's worked example,
 * computed when the page is built so the visitor's browser never does it.
 */
export type Chain = { pubkey: string; sha256: string; ripemd160: string; p2pkh: string; p2wpkh: string }

/** secp256k1's prime written out: 78 digits. */
export const P_DIGITS = SECP.p.toString()
/** The best classical attack takes about 2^128 steps, a 39-digit number. */
export const CLASSICAL_STEPS_DIGITS = BigInt("0x1" + "0".repeat(32)).toString().length

export function addressChain(k: bigint): Chain {
  const pubkey = compressedPubkey(k)
  const shaDigest = sha256(pubkey)
  const hash160 = new Uint8Array(createHash("ripemd160").update(shaDigest).digest())
  return {
    pubkey: toHex(pubkey),
    sha256: toHex(shaDigest),
    ripemd160: toHex(hash160),
    p2pkh: base58CheckEncode(0x00, hash160),
    p2wpkh: encodeSegwit("bc", 0, hash160),
  }
}
