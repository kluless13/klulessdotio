"use client"

import { useSyncExternalStore } from "react"
import { findProduct } from "../data/catalog"

/**
 * The demo bag. It lives in this browser only: nothing is sent anywhere.
 * Items are product keys like "guide:aries", each at most once, in the order added.
 */

export const CART_KEY = "amy-cart-v1"

type Listener = () => void

const EMPTY: readonly string[] = Object.freeze([])
let items: readonly string[] = EMPTY
let loaded = false
const listeners = new Set<Listener>()

/** Reads the saved bag, keeping only keys that are still for sale */
export function readStoredCart(): string[] {
  try {
    const raw = window.localStorage.getItem(CART_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return []
    return parsed.filter((key): key is string => typeof key === "string" && Boolean(findProduct(key)))
  } catch {
    return []
  }
}

function load(): void {
  if (loaded || typeof window === "undefined") return
  loaded = true
  items = Object.freeze(readStoredCart())
}

function commit(next: readonly string[]): void {
  items = Object.freeze([...next])
  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(items))
  } catch {
    // Storage is blocked: the bag still works until the page reloads
  }
  listeners.forEach((listener) => listener())
}

export function getCart(): readonly string[] {
  load()
  return items
}

export function hasItem(key: string): boolean {
  return getCart().includes(key)
}

export function addItem(key: string): void {
  if (!findProduct(key) || hasItem(key)) return
  commit([...getCart(), key])
}

/** Removes an item and returns where it was, so undo can put it back in place */
export function removeItem(key: string): number {
  const current = getCart()
  const index = current.indexOf(key)
  if (index === -1) return -1
  commit(current.filter((k) => k !== key))
  return index
}

export function restoreItem(key: string, index: number): void {
  const current = getCart()
  if (!findProduct(key) || current.includes(key)) return
  const at = index < 0 || index > current.length ? current.length : index
  commit([...current.slice(0, at), key, ...current.slice(at)])
}

export function clearCart(): void {
  loaded = true
  commit(EMPTY)
}

export function cartTotal(keys: readonly string[]): number {
  return keys.reduce((sum, key) => sum + (findProduct(key)?.price ?? 0), 0)
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key !== CART_KEY) return
    items = Object.freeze(readStoredCart())
    listener()
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

/** The bag's items, kept in step across components and tabs. Empty on the server. */
export function useCart(): readonly string[] {
  return useSyncExternalStore(subscribe, getCart, () => EMPTY)
}
