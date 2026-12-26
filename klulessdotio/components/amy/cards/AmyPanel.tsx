import Link from "next/link"
import "@/app/amy/styles/cards-signs-panel.css"
import { BASE, SOCIALS } from "../data/site"
import { findSign } from "../data/signs"
import { Glyph } from "../guides/Glyph"
import { InstagramIcon, TikTokIcon, YouTubeIcon } from "../icons"

const SOCIAL_ICONS = {
  Instagram: <InstagramIcon size={20} />,
  TikTok: <TikTokIcon size={20} />,
  YouTube: <YouTubeIcon size={22} />,
} as const

const aries = findSign("aries")

/** The Aries panel about Amy. Home shows it with a "More about Amy" button; on About it is the page's opening, so the name is the h1. */
export function AmyPanel({ variant = "home" }: { variant?: "home" | "about" }) {
  const Name = variant === "about" ? "h1" : "h2"
  return (
    <section className={`amy-panel amy-panel-${variant}`} aria-label="About Amy">
      <img className="amy-panel-photo" src="/amy/portrait-amy.webp" alt="Amy Demure" width={200} height={200} />
      <p className="amy-panel-sun">
        {aries ? <Glyph sign={aries} size={30} strokeWidth={6.5} /> : null}
        Aries sun · Astrologer
      </p>
      <Name className="amy-panel-name">Amy Demure</Name>
      <p className="amy-panel-line">
        An astrologer with a passion for helping people manifest, and learn about themselves through the wisdom of the cosmos.
      </p>
      <div className="amy-panel-follow">
        <p>2M followers</p>
        <ul className="amy-panel-socials">
          {SOCIALS.map((social) => (
            <li key={social.name}>
              <a href={social.href} target="_blank" rel="noopener noreferrer" aria-label={`Amy on ${social.name}`}>
                {SOCIAL_ICONS[social.name]}
              </a>
            </li>
          ))}
        </ul>
      </div>
      {variant === "home" ? (
        <Link href={`${BASE}/about`} className="amy-btn amy-btn-ivory amy-panel-more">
          More about Amy
        </Link>
      ) : null}
    </section>
  )
}
