import { describe, expect, it } from "vitest"
import { CLASSICAL_STEPS_DIGITS, P_DIGITS, addressChain } from "@/lib/bitcoin/chain"
import { SECP, compressedPubkey, secpMultiply } from "@/lib/bitcoin/secp256k1"
import { toHex } from "@/lib/bitcoin/sha256"

describe("secp256k1 at build time", () => {
  it("derives the known chain for private key 1", () => {
    expect(addressChain(BigInt(1))).toEqual({
      pubkey: "0279be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798",
      sha256: "0f715baf5d4c2ed329785cef29e562f73488c8a2bb9dbc5700b361d54b9b0554",
      ripemd160: "751e76e8199196d454941c45d1b3a323f1433bd6",
      p2pkh: "1BgGZ9tcN4rm9KBzDn7KprQz87SZ26SAMH",
      p2wpkh: "bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4",
    })
  })

  it("(n-1)G is -G, so it shares G's x", () => {
    expect(secpMultiply(SECP.n - BigInt(1)).x).toBe(SECP.G.x)
    expect(secpMultiply(SECP.n - BigInt(1)).y).toBe(SECP.p - SECP.G.y)
  })

  it("knows 2G", () => {
    expect(toHex(compressedPubkey(BigInt(2)))).toBe("02c6047f9441ed7d6d3045406e95c07cd85c778e4b8cef3ca7abac09b95c709ee5")
  })

  it("states p's size and the classical attack size", () => {
    expect(P_DIGITS).toHaveLength(78)
    expect(P_DIGITS).toBe("115792089237316195423570985008687907853269984665640564039457584007908834671663")
    expect("340282366920938463463374607431768211456").toHaveLength(CLASSICAL_STEPS_DIGITS)
  })
})
