/**
 * The page's words and numbers as data, so the dated parts are easy to update or remove.
 * Every number points at a source in copy-sources.ts. No price figures, by design.
 */
export { SOURCES, type Source } from "./copy-sources"

export const UPDATED = "2026-12-13"

export const SHORT_ANSWER =
  "Not today, and not the way most headlines suggest. A large quantum computer would threaten Bitcoin's signatures, not its hashing. The coins at risk are the ones whose public key already sits on the chain, about a third of all bitcoin."

export const HEADLINE_STATS: readonly { value: string; label: string }[] = [
  { value: "~33%", label: "of bitcoin in addresses with an exposed key" },
  { value: "<500k", label: "qubits to break a key, Google 2026" },
  { value: "105", label: "qubits on Google's Willow chip (2024)" },
  { value: "13 Dec 2026", label: "last checked" },
]

export const NEWS = {
  updated: UPDATED,
  title: "December 2026: what happened",
  paragraphs: [
    "On 2 December, the White House cyber office, the NSA and CISA said US AI companies had disclosed discoveries that affect the security of some cryptography in use today, and called for a faster move to post-quantum cryptography. They also said the advances do not present an immediate and widespread threat. The findings themselves haven't been published.",
    "In about a week, more than $30B of bitcoin moved out of quantum-vulnerable addresses, across more than 610,000 transactions, and the share of bitcoin held that way fell from 35.9% to 33%. Some of it may have been ordinary spending. Galaxy counted five entities moving at least 604,431 BTC, mostly from reused addresses into fresh ones.",
  ],
  means:
    "No Bitcoin key was broken, and the statement doesn't mention Bitcoin. Moving coins to a fresh address is exactly the protection described below.",
  sourceIds: ["joint-2026", "chainalysis-2026", "galaxy-2026"],
} as const

export const USES: readonly { tool: "Signatures" | "Hashes" | "Encryption"; what: string; job: string }[] = [
  {
    tool: "Signatures",
    what: "ECDSA, Schnorr on secp256k1",
    job: "Prove you own the coins without showing your private key. Quantum's target.",
  },
  {
    tool: "Hashes",
    what: "SHA-256, RIPEMD-160",
    job: "Chain the blocks, power mining, shorten keys into addresses. Quantum barely dents them.",
  },
  {
    tool: "Encryption",
    what: "AES-256, ChaCha20",
    job: "Locks your wallet file with a passphrase, and node-to-node traffic since Bitcoin Core 27.0. Not the ledger.",
  },
]

export type QubitRow = { label: string; physical: number; display: string; sourceId: string; highlight?: boolean; today?: boolean }

export const QUBIT_ROWS: readonly QubitRow[] = [
  { label: "Webber et al. 2022, in one hour", physical: 317_000_000, display: "317M", sourceId: "webber-2022" },
  { label: "Webber et al. 2022, in one day", physical: 13_000_000, display: "13M", sourceId: "webber-2022" },
  {
    label: "Google 2026, in about 20 minutes",
    physical: 500_000,
    display: "<500k",
    sourceId: "google-2026",
    highlight: true,
  },
  { label: "Häner et al. 2026, trapped ions, about 26 days a run", physical: 19_397, display: "19,397", sourceId: "haner-2026" },
  { label: "Google Willow, a real chip today", physical: 105, display: "105", sourceId: "willow-2024", today: true },
]

export type ExposedRow = {
  label: string
  note?: string
  lowM: number | null
  highM: number | null
  plus?: boolean
  share?: string
  sourceId: string
}

/** Million BTC with an exposed public key, by who's counting. A share-only figure has no millions. */
export const EXPOSED_ROWS: readonly ExposedRow[] = [
  {
    label: "CoinShares, Feb 2026",
    note: "pay-to-public-key only",
    lowM: 1.6,
    highM: null,
    sourceId: "coinshares-2026",
  },
  { label: "Deloitte, about 2019", lowM: 4, highM: null, plus: true, sourceId: "deloitte" },
  { label: "Chaincode, May 2025", lowM: 4, highM: 10, sourceId: "chaincode-2025" },
  { label: "Google, Mar 2026", lowM: 6.9, highM: null, sourceId: "google-2026" },
  { label: "Project Eleven, Apr 2026", lowM: 6.9, highM: null, sourceId: "project-eleven-2026" },
  { label: "Chainalysis, 11 Dec 2026", lowM: null, highM: null, share: "33%", sourceId: "chainalysis-2026" },
]

export const BEING_DONE: readonly { name: string; status: string; text: string }[] = [
  {
    name: "BIP-360",
    status: "Draft",
    text: "Pay-to-Merkle-Root: a new address type like Taproot, but without the key on show. A first step, not post-quantum signatures yet.",
  },
  {
    name: "BIP-361",
    status: "Draft",
    text: "A phased plan to stop sending to exposed addresses, then retire old signatures, with a rescue path.",
  },
  {
    name: "NIST standards",
    status: "Final, Aug 2024",
    text: "ML-DSA and SLH-DSA are quantum-safe signatures Bitcoin could adopt. They're much larger than today's.",
  },
  {
    name: "What you can do",
    status: "",
    text: "Don't reuse addresses. Know that Taproot keys sit in the open. That's it for now.",
  },
]

export const FAQ: readonly { q: string; a: string }[] = [
  { q: "Can quantum computers break Bitcoin?", a: SHORT_ANSWER },
  {
    q: "Does Bitcoin use encryption?",
    a: "Not for the ledger. Every transaction is public. Ownership rests on digital signatures (ECDSA and Schnorr on the secp256k1 curve) and the chain rests on hashes (SHA-256 and RIPEMD-160). Encryption appears only in wallet files, which Bitcoin Core locks with AES-256, and in node-to-node traffic, encrypted by default since Bitcoin Core 27.0.",
  },
  {
    q: "Which bitcoin is vulnerable to quantum computers?",
    a: "Coins whose public key is already on the chain: pay-to-public-key outputs (including most early mined coins), bare multisig, Taproot outputs, and any address that has been spent from and still holds coins. Estimates range from about 4 to 10 million BTC; Chainalysis put it at 33% of bitcoin in December 2026.",
  },
  {
    q: "How many qubits does it take to break a Bitcoin key?",
    a: "Google's March 2026 estimate is under 1,200 to 1,450 error-corrected logical qubits, or under 500,000 physical qubits, running for about 20 minutes. Google's Willow chip has 105 physical qubits.",
  },
  {
    q: "What is Bitcoin doing about quantum computers?",
    a: "Proposals are in draft. BIP-360 adds an address type without the key on show, and BIP-361 sets out a phased retirement of old signatures. NIST finalised quantum-safe signature standards in August 2024 that Bitcoin could adopt.",
  },
]
