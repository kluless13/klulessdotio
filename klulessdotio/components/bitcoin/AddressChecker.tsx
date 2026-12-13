"use client"

import { useEffect, useRef, useState } from "react"
import { checkAddress, type Verdict } from "@/lib/bitcoin/address"

type Shown = { heading: string | null; body: string; detail: string | null; tone: "safe" | "warn" | "risk" | "stop" | "plain" }

const TYPE_NAMES: Record<string, string> = {
  P2PKH: "Legacy",
  P2WPKH: "SegWit",
  P2SH: "Script hash",
  P2WSH: "SegWit script",
  P2TR: "Taproot",
}

function detailFor(verdict: Verdict): string | null {
  if (verdict.kind === "hidden" || verdict.kind === "depends" || verdict.kind === "exposed") {
    const testnet = verdict.network === "testnet" ? ", testnet" : ""
    return `${TYPE_NAMES[verdict.type]} (${verdict.type}), checksum OK${testnet}`
  }
  if (verdict.kind === "future") return `Version ${verdict.version}, checksum OK${verdict.network === "testnet" ? ", testnet" : ""}`
  return null
}

/** What the visitor reads for each verdict. Every one has a text heading, so colour is never the only signal. */
function present(verdict: Verdict): Shown | null {
  const detail = detailFor(verdict)
  switch (verdict.kind) {
    case "empty":
      return null
    case "hidden":
      return {
        heading: "Hidden behind a hash",
        body: "Your public key is hidden behind a hash until you spend from this address. If you've spent from it before and coins are still there, the key is exposed. This page can't see your history.",
        detail,
        tone: "safe",
      }
    case "depends":
      return {
        heading: "Depends what's inside",
        body: "Depends what's inside: a single key, a multisig or a script. Its keys are hidden until it's spent from.",
        detail,
        tone: "warn",
      }
    case "exposed":
      return {
        heading: "Public key on show",
        body: "Your public key is visible on the chain right now. A large enough quantum computer could work out the private key without waiting for you to spend. Nothing to do today, but worth knowing.",
        detail,
        tone: "risk",
      }
    case "future":
      return { heading: "A future address type", body: "This address uses a type Bitcoin hasn't switched on yet.", detail, tone: "plain" }
    case "secret":
      return {
        heading: "Stopped",
        body: "That looks like a private key or seed. Never paste it anywhere, including here. We've cleared it.",
        detail: null,
        tone: "stop",
      }
    case "invalid":
      return { heading: null, body: "That doesn't look like a valid Bitcoin address. Check for a typo.", detail: null, tone: "plain" }
  }
}

/**
 * Paste an address, learn whether its public key is on show. Runs entirely in the browser: no form, no name,
 * no request, no URL change. Anything that looks like a private key or seed is wiped in the same render.
 */
export function AddressChecker() {
  const [value, setValue] = useState("")
  const [verdict, setVerdict] = useState<Verdict>({ kind: "empty" })
  const [canPaste, setCanPaste] = useState(false)
  /** Bumped on every wipe, so React swaps in a fresh input whose undo history doesn't hold the key. */
  const [wipes, setWipes] = useState(0)
  const field = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setCanPaste(typeof navigator !== "undefined" && typeof navigator.clipboard?.readText === "function")
  }, [])

  const check = (text: string) => {
    const next = checkAddress(text)
    setVerdict(next)
    setValue(next.kind === "secret" ? "" : text)
    if (next.kind === "secret") setWipes((n) => n + 1)
  }

  /** Reads the raw clipboard text, because a single-line input can join a one-word-per-line seed with no spaces. */
  const onPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    check(e.clipboardData.getData("text"))
  }

  const paste = async () => {
    try {
      check(await navigator.clipboard.readText())
    } catch {
      // The browser refused clipboard access; leave the box as it was for the visitor to paste by hand.
      field.current?.focus()
    }
  }

  const shown = present(verdict)

  return (
    <div className="bq-checker">
      <div className="bq-field">
        <input
          key={wipes}
          ref={field}
          type="text"
          value={value}
          onChange={(e) => check(e.target.value)}
          onPaste={onPaste}
          aria-label="Bitcoin address"
          placeholder="bc1p… or 1… or 3…"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          data-gramm="false"
          data-gramm_editor="false"
          data-enable-grammarly="false"
          className="bq-num"
        />
        {canPaste ? (
          <button type="button" className="bq-button bq-button-main" onClick={paste}>
            Paste
          </button>
        ) : null}
      </div>
      <div role="status" aria-live="polite" className="bq-verdict" data-tone={shown?.tone}>
        {shown ? (
          <>
            {shown.heading ? <h3>{shown.heading}</h3> : null}
            {shown.detail ? <p className="bq-num bq-small">{shown.detail}</p> : null}
            <p>{shown.body}</p>
          </>
        ) : null}
      </div>
    </div>
  )
}
