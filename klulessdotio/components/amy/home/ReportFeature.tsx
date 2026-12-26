import Link from "next/link"
import { AddToBag } from "../cart/AddToBag"
import { formatPrice } from "../data/catalog"
import { findReading } from "../data/readings"
import { ArrowIcon } from "../icons"

/** The 2027 report, featured wide on Home: moons on the right, the pitch on the left. Bag button before the link. */
export function ReportFeature() {
  const report = findReading("2027")
  if (!report) return null
  return (
    <article className="home-report" data-reading="2027">
      <img className="home-report-art" src={report.art} alt="" loading="lazy" decoding="async" data-vt-art="" />
      <div className="home-report-text">
        <h3 className="home-report-title">Your 2027, month by month</h3>
        <p className="home-report-line">
          A personal report on the year ahead, read from your own chart: the months to push, the months to rest, and where love and work are
          heading.
        </p>
        <div className="home-report-buy">
          <p className="home-report-price">{formatPrice(report.price)}</p>
          <div className="amy-rc-actions">
            <AddToBag productKey={`reading:${report.id}`} size="md" />
            <Link href={report.href} className="amy-btn amy-btn-ivory amy-btn-md home-report-get">
              <span>
                Get your <span className="home-report-year">2027 </span>report
              </span>
              <ArrowIcon />
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
