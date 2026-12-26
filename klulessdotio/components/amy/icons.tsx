/** Icons for Amy's concept. Tabler-style line icons, drawn at 24px and sized by the caller. */

type IconProps = { size?: number; className?: string; stroke?: string }

const line = (stroke = "currentColor", width = 1.6) =>
  ({ fill: "none", stroke, strokeWidth: width, strokeLinecap: "round", strokeLinejoin: "round" }) as const

export function ArrowIcon({ size = 16, className = "amy-arrow", stroke }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" className={className} aria-hidden="true">
      <path d="M3 8 H13 M9 4 L13 8 L9 12" {...line(stroke, 1.7)} />
    </svg>
  )
}

export function BagIcon({ size = 22, className, stroke }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304z"
        {...line(stroke)}
      />
      <path d="M9 11v-5a3 3 0 0 1 6 0v5" {...line(stroke)} />
    </svg>
  )
}

export function BagPlusIcon({ size = 20, className, stroke }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12.5 21h-3.926a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304h11.339a2 2 0 0 1 1.977 2.304l-.263 1.708"
        {...line(stroke)}
      />
      <path d="M16 19h6M19 16v6M9 11v-5a3 3 0 0 1 6 0v5" {...line(stroke)} />
    </svg>
  )
}

export function BagCheckIcon({ size = 20, className, stroke }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M11.5 21h-2.926a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304h11.339a2 2 0 0 1 1.977 2.304l-.258 1.678"
        {...line(stroke)}
      />
      <path d="M15 19l2 2l4 -4M9 11v-5a3 3 0 0 1 6 0v5" {...line(stroke)} />
    </svg>
  )
}

export function TrashIcon({ size = 18, className, stroke }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3"
        {...line(stroke)}
      />
    </svg>
  )
}

export function CheckIcon({ size = 16, className, stroke }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M5 12l5 5l10 -10" {...line(stroke, 2)} />
    </svg>
  )
}

export function LockIcon({ size = 16, className, stroke }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6zM8 11v-4a4 4 0 1 1 8 0v4" {...line(stroke)} />
    </svg>
  )
}

export function MenuIcon({ size = 22, className, stroke }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M4 8h16M4 16h16" {...line(stroke, 1.8)} />
    </svg>
  )
}

export function CloseIcon({ size = 22, className, stroke }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M6 6l12 12M18 6l-12 12" {...line(stroke, 1.8)} />
    </svg>
  )
}

/** Four-point sparkle used around the bag when it has items */
export function SparkleIcon({ size = 12, className, fill = "#FFF8EE" }: { size?: number; className?: string; fill?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 2c.6 5.4 4.6 9.4 10 10c-5.4.6-9.4 4.6-10 10c-.6-5.4-4.6-9.4-10-10c5.4-.6 9.4-4.6 10-10z" fill={fill} />
    </svg>
  )
}

export function InstagramIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="12" cy="12" r="4.3" fill="none" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="17.4" cy="6.6" r="1.25" fill="currentColor" />
    </svg>
  )
}

export function TikTokIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z"
        fill="currentColor"
      />
    </svg>
  )
}

export function YouTubeIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z"
        fillRule="evenodd"
        fill="currentColor"
      />
    </svg>
  )
}
