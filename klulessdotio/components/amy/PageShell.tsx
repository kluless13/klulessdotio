import type { ReactNode } from "react"
import { Footer } from "./Footer"

/**
 * Every page's body and footer. The sky and header come from the layout (SiteChrome) so they stay
 * put between pages; Home's taller sky is chosen there from the path.
 */
export function PageShell({ children, footerHeading }: { children: ReactNode; footerHeading?: string }) {
  return (
    <div className="amy-page">
      <main className="amy-main">{children}</main>
      <Footer heading={footerHeading} />
    </div>
  )
}
