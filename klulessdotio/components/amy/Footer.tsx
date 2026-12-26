import Link from "next/link"
import { AMY_EMAIL, BASE, NAV_LINKS, SOCIALS } from "./data/site"
import { InstagramIcon, TikTokIcon, YouTubeIcon } from "./icons"

const SOCIAL_ICONS = { Instagram: InstagramIcon, TikTok: TikTokIcon, YouTube: YouTubeIcon } as const

/** The sky fades up from the bottom. Carries the concept credit, like the Kalibre demo. */
export function Footer({ heading = "Ready to read your chart?" }: { heading?: string }) {
  return (
    <footer className="amy-footer">
      <span className="amy-footer-sky" aria-hidden="true" />
      <div className="amy-wrap amy-footer-inner">
        <div className="amy-footer-top">
          <div className="amy-footer-cta">
            <p className="amy-footer-heading">{heading}</p>
            <Link href={`${BASE}/readings`} className="amy-btn amy-btn-nebula">
              Book a reading
            </Link>
          </div>
          <div className="amy-footer-cols">
            <nav className="amy-footer-links" aria-label="Footer">
              {NAV_LINKS.map((link) => (
                <Link key={link.href} href={link.href}>
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="amy-footer-contact">
              <p className="amy-footer-muted">Questions?</p>
              <a href={`mailto:${AMY_EMAIL}`}>{AMY_EMAIL}</a>
              <ul className="amy-socials">
                {SOCIALS.map((social) => {
                  const Icon = SOCIAL_ICONS[social.name]
                  return (
                    <li key={social.name}>
                      <a href={social.href} aria-label={`Amy on ${social.name}`} target="_blank" rel="noreferrer">
                        <Icon />
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </div>
        <div className="amy-footer-bottom">
          <p className="amy-credit">
            A redesign concept for Amy Demure, designed by Angad. Checkout is for show: nothing is charged or sent. <a href="/">1tx.dev</a>
          </p>
          <p className="amy-footer-muted">© 2026 Amy Demure</p>
        </div>
      </div>
    </footer>
  )
}
