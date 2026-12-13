/**
 * Spots input that is probably a private key or a seed phrase, so the checker can refuse it
 * before decoding anything. False alarms (a 64-character transaction id, a long sentence) are the safe side to err on.
 */

const B58 = "[1-9A-HJ-NP-Za-km-z]"
/** Wallet import format: 5… (51 chars) or K…/L… (52) on mainnet, 9…/c… on testnet. */
const WIF = new RegExp(`^[5KL9c]${B58}{50,51}$`)
/** BIP38 password-encrypted key: 6P… , 58 chars. Still not something to paste around. */
const BIP38 = new RegExp(`^6P${B58}{56}$`)
/** Casascius-style mini private keys: S… , 22 or 30 chars. */
const MINI = new RegExp(`^S(${B58}{21}|${B58}{29})$`)
/** A raw 32-byte key in hex, any case, spaces allowed between groups. */
const HEX_KEY = /^(0x)?[0-9a-f]{64}$/i
/** Extended private keys: xprv, yprv, zprv, tprv, uprv, vprv. */
const EXTENDED = new RegExp(`^[xyztuv]prv${B58}{100,}$`)
/** Electrum prefixes a key with its script type, as in "p2wpkh:K…". */
const SCRIPT_PREFIX = /^[a-z0-9-]+:\s*/i

/** BIP39 words are 3 to 8 letters. */
const SEED_WORD = /^[a-z]{3,8}$/
/** List numbering people write in front of words: "1." "2)" "3:" . */
const NUMBERING = /^\d+[.):]?/
const MIN_SEED_WORDS = 12
const SEED_SHARE = 0.8

/** Lowercased tokens with list numbering stripped; split on spaces, newlines, commas and semicolons. */
function seedTokens(input: string): string[] {
  return input
    .toLowerCase()
    .split(/[\s,;]+/)
    .map((token) => token.replace(NUMBERING, ""))
    .filter(Boolean)
}

function looksLikeSeed(input: string): boolean {
  const tokens = seedTokens(input)
  const words = tokens.filter((t) => SEED_WORD.test(t)).length
  return words >= MIN_SEED_WORDS && words / tokens.length >= SEED_SHARE
}

function looksLikeKey(input: string): boolean {
  const s = input.replace(SCRIPT_PREFIX, "")
  const compact = s.replace(/\s+/g, "")
  return WIF.test(s) || BIP38.test(s) || MINI.test(s) || EXTENDED.test(s) || HEX_KEY.test(compact)
}

export function looksSecret(input: string): boolean {
  const s = input.trim()
  return looksLikeKey(s) || looksLikeSeed(s)
}
