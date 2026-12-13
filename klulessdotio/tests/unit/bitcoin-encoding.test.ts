import { describe, expect, it } from "vitest"
import { base58CheckDecode, base58CheckEncode, base58Decode } from "@/lib/bitcoin/base58"
import { decodeSegwit, encodeSegwit } from "@/lib/bitcoin/bech32"
import { fromHex, sha256, toHex } from "@/lib/bitcoin/sha256"

const text = (s: string) => new TextEncoder().encode(s)

describe("sha256", () => {
  it("matches the NIST vectors", () => {
    expect(toHex(sha256(text("")))).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")
    expect(toHex(sha256(text("abc")))).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")
    expect(toHex(sha256(text("abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq")))).toBe(
      "248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1",
    )
  })

  it("hashes a million a's", () => {
    expect(toHex(sha256(new Uint8Array(1_000_000).fill(0x61)))).toBe(
      "cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0",
    )
  })

  it("round-trips hex", () => {
    expect(toHex(fromHex("00ff10"))).toBe("00ff10")
  })
})

describe("base58check", () => {
  it("decodes the key 1 address", () => {
    const decoded = base58CheckDecode("1BgGZ9tcN4rm9KBzDn7KprQz87SZ26SAMH")
    expect(decoded?.version).toBe(0)
    expect(toHex(decoded!.payload)).toBe("751e76e8199196d454941c45d1b3a323f1433bd6")
  })

  it("rejects a changed character and characters outside the alphabet", () => {
    expect(base58CheckDecode("1BgGZ9tcN4rm9KBzDn7KprQz87SZ26SAMx")).toBeNull()
    expect(base58CheckDecode("1BgGZ9tcN4rm9KBzDn7KprQz87SZ26SAM0")).toBeNull()
    expect(base58Decode("0OIl")).toBeNull()
  })

  it("keeps leading zero bytes as leading 1s", () => {
    expect(toHex(base58Decode("11")!)).toBe("0000")
  })

  it("encodes back to the same address", () => {
    expect(base58CheckEncode(0, fromHex("751e76e8199196d454941c45d1b3a323f1433bd6"))).toBe(
      "1BgGZ9tcN4rm9KBzDn7KprQz87SZ26SAMH",
    )
  })
})

// Copied verbatim from BIP350, "Test vectors for v0-v16 native segregated witness addresses".
const VALID: readonly [string, string][] = [
  ["BC1QW508D6QEJXTDG4Y5R3ZARVARY0C5XW7KV8F3T4", "0014751e76e8199196d454941c45d1b3a323f1433bd6"],
  ["tb1qrp33g0q5c5txsp9arysrx4k6zdkfs4nce4xj0gdcccefvpysxf3q0sl5k7", "00201863143c14c5166804bd19203356da136c985678cd4d27a1b8c6329604903262"],
  ["bc1pw508d6qejxtdg4y5r3zarvary0c5xw7kw508d6qejxtdg4y5r3zarvary0c5xw7kt5nd6y", "5128751e76e8199196d454941c45d1b3a323f1433bd6751e76e8199196d454941c45d1b3a323f1433bd6"],
  ["BC1SW50QGDZ25J", "6002751e"],
  ["bc1zw508d6qejxtdg4y5r3zarvaryvaxxpcs", "5210751e76e8199196d454941c45d1b3a323"],
  ["tb1qqqqqp399et2xygdj5xreqhjjvcmzhxw4aywxecjdzew6hylgvsesrxh6hy", "0020000000c4a5cad46221b2a187905e5266362b99d5e91c6ce24d165dab93e86433"],
  ["tb1pqqqqp399et2xygdj5xreqhjjvcmzhxw4aywxecjdzew6hylgvsesf3hn0c", "5120000000c4a5cad46221b2a187905e5266362b99d5e91c6ce24d165dab93e86433"],
  ["bc1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vqzk5jj0", "512079be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"],
]

const INVALID: readonly string[] = [
  "tc1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vq5zuyut",
  "bc1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vqh2y7hd",
  "tb1z0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vqglt7rf",
  "BC1S0XLXVLHEMJA6C4DQV22UAPCTQUPFHLXM9H8Z3K2E72Q4K9HCZ7VQ54WELL",
  "bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kemeawh",
  "tb1q0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vq24jc47",
  "bc1p38j9r5y49hruaue7wxjce0updqjuyyx0kh56v8s25huc6995vvpql3jow4",
  "BC130XLXVLHEMJA6C4DQV22UAPCTQUPFHLXM9H8Z3K2E72Q4K9HCZ7VQ7ZWS8R",
  "bc1pw5dgrnzv",
  "bc1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7v8n0nx0muaewav253zgeav",
  "BC1QR508D6QEJXTDG4Y5R3ZARVARYV98GJ9P",
  "tb1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vq47Zagq",
  "bc1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7v07qwwzcrf",
  "tb1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vpggkg4j",
  "bc1gmk9yu",
]

/** The scriptPubKey a segwit address stands for: OP_n, the push length, then the program. */
const scriptPubKey = (version: number, program: Uint8Array) =>
  toHex(new Uint8Array([version === 0 ? 0 : 0x50 + version, program.length, ...program]))

describe("segwit addresses (BIP173, BIP350)", () => {
  it.each(VALID)("decodes %s", (address, script) => {
    const decoded = decodeSegwit(address)
    expect(decoded).not.toBeNull()
    expect(scriptPubKey(decoded!.version, decoded!.program)).toBe(script)
  })

  it.each(INVALID)("rejects %s", (address) => {
    expect(decodeSegwit(address)).toBeNull()
  })

  it.each(VALID)("encodes %s back to itself", (address) => {
    const { hrp, version, program } = decodeSegwit(address)!
    expect(encodeSegwit(hrp, version, program)).toBe(address.toLowerCase())
  })

  it("rejects anything longer than 90 characters", () => {
    expect(decodeSegwit(`bc1q${"q".repeat(100)}`)).toBeNull()
  })
})
