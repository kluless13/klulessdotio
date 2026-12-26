"use client"

import { useRouter } from "next/navigation"
import { useCallback, useEffect, useRef, useState } from "react"
import { readDetails, saveDetails } from "../cart/details"
import { clearCart, useCart } from "../cart/store"
import { clearUndo } from "../cart/undo"
import { BASE } from "../data/site"
import { transitionTo } from "../motion/PageTransitions"
import { buildOrder, newOrderNumber, saveLastOrder, type Wallet } from "./order"
import {
  EMPTY_FORM,
  findDetailGaps,
  findGaps,
  isDeclineCard,
  orderNeeds,
  type Card,
  type CheckoutForm,
  type Gap,
  type GapId,
  type Partner,
  type Person,
} from "./rules"

/**
 * Demo timings: the Pay button says "Paying" for about 1.6 s, then "Paid". A beat later the night
 * sky opens out from the button (PaidCurtain), a check draws itself, and the page glides on to Thank you.
 */
const PAYING_MS = 1600
const PAID_MS = 600
const CURTAIN_AFTER_MS = 280
const LEAVE_AFTER_MS = 1900

export type CurtainOrigin = { x: number; y: number }

/** The middle of the button that was pressed, where the sky opens from; the screen's middle if unknown */
function pressedOrigin(): CurtainOrigin {
  const el = document.activeElement
  if (el instanceof HTMLElement && el !== document.body) {
    const r = el.getBoundingClientRect()
    return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }
  }
  return { x: Math.round(window.innerWidth / 2), y: Math.round(window.innerHeight / 2) }
}
const PULSE_MS = 1200

export type PayStatus = "idle" | "paying" | "declined" | "paid"

export type Patch = {
  contact?: Partial<CheckoutForm["contact"]>
  me?: Partial<Person>
  withPartner?: boolean
  partner?: Partial<Partner>
  card?: Partial<Card>
}

function applyPatch(form: CheckoutForm, patch: Patch, cardNameFollows: boolean): CheckoutForm {
  const contact = { ...form.contact, ...patch.contact }
  const followName = cardNameFollows && patch.contact?.name !== undefined ? { name: contact.name } : {}
  return {
    contact,
    me: { ...form.me, ...patch.me },
    withPartner: patch.withPartner ?? form.withPartner,
    partner: { ...form.partner, ...patch.partner },
    card: { ...form.card, ...followName, ...patch.card },
  }
}

/** Scrolls to a field, focuses it and gives it a soft pulse */
function focusField(id: GapId): void {
  const el = document.getElementById(`co-${id}`)
  if (!el) return
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" })
  el.focus({ preventScroll: true })
}

/** Everything the checkout page knows and does. Demo only: nothing is charged, stored on a server or emailed. */
export function useCheckout() {
  const router = useRouter()
  const cart = useCart()
  const needs = orderNeeds(cart)
  const [form, setForm] = useState<CheckoutForm>(EMPTY_FORM)
  const [ready, setReady] = useState(false)
  const [attempted, setAttempted] = useState(false)
  const [emailBlurred, setEmailBlurred] = useState(false)
  const [status, setStatus] = useState<PayStatus>("idle")
  const [pulse, setPulse] = useState<GapId | null>(null)
  const [curtain, setCurtain] = useState<CurtainOrigin | null>(null)
  const cardNameEdited = useRef(false)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  // Start from the birth details typed on a reading page
  useEffect(() => {
    const saved = readDetails()
    setForm((f) => ({
      ...f,
      contact: { ...f.contact, name: saved.name },
      me: { birthDate: saved.birthDate, birthTime: saved.birthTime, birthPlace: saved.birthPlace },
      card: { ...f.card, name: saved.name },
    }))
    setReady(true)
  }, [])

  // Stop any demo timers if the page goes away mid-payment
  useEffect(() => {
    const live = timers
    return () => live.current.forEach(clearTimeout)
  }, [])

  // Keep them for next time, in this browser only
  useEffect(() => {
    if (!ready) return
    saveDetails({ name: form.contact.name, ...form.me, timeUnknown: !form.me.birthTime })
  }, [ready, form.contact.name, form.me])

  useEffect(() => {
    if (!pulse) return
    const timer = setTimeout(() => setPulse(null), PULSE_MS)
    return () => clearTimeout(timer)
  }, [pulse])

  const update = useCallback((patch: Patch) => {
    if (patch.card?.name !== undefined) cardNameEdited.current = true
    if (patch.card) setStatus((s) => (s === "declined" ? "idle" : s))
    setForm((f) => applyPatch(f, patch, !cardNameEdited.current))
  }, [])

  const gaps = findGaps(form, needs, new Date())
  const detailGaps = findDetailGaps(form, needs)

  const goToGap = (gap: Gap) => {
    setAttempted(true)
    setPulse(gap.id)
    focusField(gap.id)
  }

  const later = (fn: () => void, ms: number) => {
    timers.current = [...timers.current, setTimeout(fn, ms)]
  }

  const finish = (payment: { method: "card"; cardNumber: string } | { method: Wallet }) => {
    setStatus("paid")
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!reduced) {
      const origin = pressedOrigin()
      later(() => setCurtain(origin), CURTAIN_AFTER_MS)
    }
    later(
      () => {
        saveLastOrder(
          buildOrder({
            keys: cart,
            name: form.contact.name,
            email: form.contact.email,
            partnerName: needs.partner && form.withPartner ? form.partner.name : "",
            payment,
            number: newOrderNumber(),
          }),
        )
        clearUndo()
        clearCart()
        const href = `${BASE}/thank-you`
        // The check on the curtain glides into the thank-you page's check, so that one skips its own pop
        document.documentElement.classList.add("amy-from-pay")
        if (!transitionTo(href)) router.push(href)
      },
      reduced ? PAID_MS : LEAVE_AFTER_MS,
    )
  }

  /** Pays when nothing is missing; otherwise takes you to the first gap */
  const pay = (method: "card" | Wallet) => {
    if (status === "paying" || status === "paid") return
    const blocking = method === "card" ? gaps : detailGaps
    if (blocking.length > 0) {
      goToGap(blocking[0])
      return
    }
    setStatus("paying")
    later(() => {
      if (method === "card" && isDeclineCard(form.card.number)) {
        setStatus("declined")
        return
      }
      finish(method === "card" ? { method: "card", cardNumber: form.card.number } : { method })
    }, PAYING_MS)
  }

  return { cart, needs, form, ready, attempted, emailBlurred, setEmailBlurred, status, pulse, curtain, gaps, detailGaps, update, pay }
}

export type Checkout = ReturnType<typeof useCheckout>
