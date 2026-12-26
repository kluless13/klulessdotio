"use client"

import {
  arcPoints,
  centerOf,
  flightDuration,
  flightTarget,
  orbKeyframes,
  TIMING,
  trailKeyframes,
  TRAIL_SIZES,
  ORB_SIZE,
  type Point,
} from "./flight-path"
import { beginFlight, endFlight } from "./in-flight"

/** The header's bag button, where orbs land */
export const BAG_SELECTOR = ".amy-header .amy-bag"

function canAnimate(el: Element | null): el is HTMLElement {
  return el instanceof HTMLElement && typeof el.animate === "function"
}

export function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

/** Is the header bag where the orb can be seen landing? Not when a sheet or scrim is drawn over it. */
function isUncovered(bag: HTMLElement, point: Point): boolean {
  if (point.y < 0) return true
  const hit = document.elementFromPoint(point.x, point.y)
  return hit !== null && bag.contains(hit)
}

/**
 * The bag button in view: the phone menu draws its own copy over the header's, so take the
 * last one whose middle isn't covered, falling back to the header's own.
 */
export function visibleBag(): Element | null {
  const bags = [...document.querySelectorAll(BAG_SELECTOR)]
  const shown = bags.reverse().find((bag) => {
    const box = bag.getBoundingClientRect()
    const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
    return hit !== null && bag.contains(hit)
  })
  return shown ?? document.querySelector(BAG_SELECTOR)
}

/** Where an orb should fly, or null to skip the flight */
export function findLanding(): Point | null {
  const bag = visibleBag()
  if (!canAnimate(bag) || prefersReducedMotion()) return null
  const point = flightTarget(bag.getBoundingClientRect(), { width: window.innerWidth, height: window.innerHeight })
  if (!point || !isUncovered(bag, point)) return null
  return point
}

function makeNode(className: string, size: number): HTMLSpanElement {
  const node = document.createElement("span")
  node.className = className
  node.setAttribute("aria-hidden", "true")
  node.style.width = `${size}px`
  node.style.height = `${size}px`
  document.body.appendChild(node)
  return node
}

/**
 * Sends a glowing orb, with a few sparkles trailing behind it, from the button to the bag. Registers
 * the flight so the header waits for the landing. Nodes live on <body> and are removed when done.
 */
export function flyToBag(key: string, from: HTMLElement, to: Point): void {
  const start = centerOf(from.getBoundingClientRect())
  const points = arcPoints(start, to)
  const duration = flightDuration(start, to)
  const orb = makeNode("amy-orb", ORB_SIZE)
  const trails = TRAIL_SIZES.map((size) => makeNode("amy-orb-trail", size))
  const nodes = [orb, ...trails]
  const base = { duration, delay: TIMING.launchDelayMs, easing: "linear", fill: "both" as const }

  const orbAnimation = orb.animate(orbKeyframes(points), base)
  const trailAnimations = trails.map((node, i) =>
    node.animate(trailKeyframes(points, i), { ...base, delay: base.delay + TIMING.trailGapMs * (i + 1) }),
  )
  const animations = [orbAnimation, ...trailAnimations]

  const cancel = () => {
    animations.forEach((animation) => animation.cancel())
    nodes.forEach((node) => node.remove())
  }

  beginFlight(key, TIMING.launchDelayMs + duration, cancel)

  orbAnimation.onfinish = () => {
    orb.remove()
    endFlight(key, true)
  }
  trailAnimations.forEach((animation, i) => {
    animation.onfinish = () => trails[i].remove()
  })
}

/** Plays a short Web Animation if the element can, and the visitor hasn't asked for less motion */
export function play(
  el: Element | null,
  keyframes: readonly Keyframe[],
  duration: number,
  easing = "cubic-bezier(0.22, 1, 0.36, 1)",
): void {
  if (!canAnimate(el) || prefersReducedMotion()) return
  el.animate([...keyframes], { duration, easing })
}
