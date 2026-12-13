import { describe, expect, it } from "vitest"
import { checkAddress } from "@/lib/bitcoin/address"
import { looksSecret } from "@/lib/bitcoin/guard"

const SEED = "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about"
const WIF = "5HueCGU8rMjxEXxiPuD5BDku4MkFqeZyd4dZ1jvhTVqvbTLvyTJ"
const HEX_KEY = "0c28fca386c7a227600b2fe50b7cae11ec86d3bf1fbe471be89827e19d72aa1d"

describe("checkAddress", () => {
  it.each([
    ["1BgGZ9tcN4rm9KBzDn7KprQz87SZ26SAMH", { kind: "hidden", type: "P2PKH", network: "mainnet" }],
    ["bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4", { kind: "hidden", type: "P2WPKH", network: "mainnet" }],
    ["3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy", { kind: "depends", type: "P2SH", network: "mainnet" }],
    [
      "bc1qrp33g0q5c5txsp9arysrx4k6zdkfs4nce4xj0gdcccefvpysxf3qccfmv3",
      { kind: "depends", type: "P2WSH", network: "mainnet" },
    ],
    [
      "bc1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vqzk5jj0",
      { kind: "exposed", type: "P2TR", network: "mainnet" },
    ],
    ["tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx", { kind: "hidden", type: "P2WPKH", network: "testnet" }],
    ["mrCDrCybB6J1vRfbwM5hemdJz73FwDBC8r", { kind: "hidden", type: "P2PKH", network: "testnet" }],
    ["BC1SW50QGDZ25J", { kind: "future", version: 16, network: "mainnet" }],
  ])("gives %s its verdict", (input, verdict) => {
    expect(checkAddress(input)).toEqual(verdict)
  })

  it("trims spaces and accepts an all-uppercase bech32 address", () => {
    expect(checkAddress("  BC1QW508D6QEJXTDG4Y5R3ZARVARY0C5XW7KV8F3T4\n")).toEqual({
      kind: "hidden",
      type: "P2WPKH",
      network: "mainnet",
    })
  })

  it("calls mixed case, a typo and plain words invalid", () => {
    expect(checkAddress("bc1qW508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4")).toEqual({ kind: "invalid" })
    expect(checkAddress("1BgGZ9tcN4rm9KBzDn7KprQz87SZ26SAMx")).toEqual({ kind: "invalid" })
    expect(checkAddress("hello world")).toEqual({ kind: "invalid" })
  })

  it("calls blank input empty", () => {
    expect(checkAddress("")).toEqual({ kind: "empty" })
    expect(checkAddress("   ")).toEqual({ kind: "empty" })
  })

  it("rejects very long input quickly", () => {
    const start = performance.now()
    expect(checkAddress("a".repeat(10_000))).toEqual({ kind: "invalid" })
    expect(performance.now() - start).toBeLessThan(50)
  })

  it.each([WIF, HEX_KEY, `0x${HEX_KEY}`, `xprv${"9".repeat(107)}`, SEED, `  ${SEED.replace(/ /g, "\n")}  `])(
    "stops a private key or seed: %s",
    (input) => {
      expect(checkAddress(input)).toEqual({ kind: "secret" })
    },
  )
})

describe("looksSecret", () => {
  it("knows compressed WIF, testnet WIF and other extended private keys", () => {
    expect(looksSecret("KwDiBf89QgGbjEhKnhXJuH7LrciVrZi3qYjgd9M7rFU73sVHnoWn")).toBe(true)
    expect(looksSecret(`tprv${"8".repeat(107)}`)).toBe(true)
    expect(looksSecret(`zprv${"A".repeat(107)}`)).toBe(true)
  })

  it("leaves addresses and short phrases alone", () => {
    expect(looksSecret("1BgGZ9tcN4rm9KBzDn7KprQz87SZ26SAMH")).toBe(false)
    expect(looksSecret("bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4")).toBe(false)
    expect(looksSecret("abandon abandon abandon")).toBe(false)
    expect(looksSecret(`xpub${"9".repeat(107)}`)).toBe(false)
  })
})

describe("looksSecret catches seeds the way people actually write them", () => {
  const words = SEED.split(" ")
  it.each([
    ["first word capitalised", ["Abandon", ...words.slice(1)].join(" ")],
    ["numbered list", words.map((w, i) => `${i + 1}. ${w}`).join(" ")],
    ["numbered without spaces", words.map((w, i) => `${i + 1}.${w}`).join(" ")],
    ["comma separated", words.join(", ")],
    ["all capitals", SEED.toUpperCase()],
    ["one word per line", words.join("\n")],
    ["25 words", `${SEED} zoo`],
    ["24 long words, numbered", Array.from({ length: 24 }, (_, i) => `${i + 1}) abstract`).join("  ")],
  ])("%s", (_label, input) => {
    expect(looksSecret(input)).toBe(true)
  })

  it("still leaves an ordinary short sentence alone", () => {
    expect(looksSecret("is this address safe")).toBe(false)
  })
})

describe("looksSecret catches other key formats", () => {
  it.each([
    ["an Electrum-style prefixed WIF", "p2wpkh:KwDiBf89QgGbjEhKnhXJuH7LrciVrZi3qYjgd9M7rFU73sVHnoWn"],
    ["a prefixed WIF with a space after the colon", "p2wpkh: KwDiBf89QgGbjEhKnhXJuH7LrciVrZi3qYjgd9M7rFU73sVHnoWn"],
    ["a BIP38 encrypted key", "6PRVWUbkzzsbcVac2qwfssoUJAN1Xhrg6bNk8J7Nzm5H7kxEbn2Nh2ZoGg"],
    ["a mini private key", "S6c56bnXQiBjk9mqSYE7ykVQ7NzrRy"],
    ["hex with an uppercase 0X", `0X${"ab".repeat(32)}`],
    ["hex split by spaces", Array.from({ length: 8 }, () => "deadbeef").join(" ")],
  ])("%s", (_label, input) => {
    expect(looksSecret(input)).toBe(true)
  })
})

describe("checkAddress guards before the length cap", () => {
  it("stops a long seed instead of calling it invalid", () => {
    const long = Array.from({ length: 24 }, (_, i) => `${i + 1}. abstract`).join(", ")
    expect(long.length).toBeGreaterThan(200)
    expect(checkAddress(long)).toEqual({ kind: "secret" })
  })

  it("still calls long ordinary text invalid", () => {
    expect(checkAddress("x".repeat(500))).toEqual({ kind: "invalid" })
  })
})
