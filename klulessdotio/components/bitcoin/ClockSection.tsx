import { P_DIGITS } from "@/lib/bitcoin/chain"
import { ClockFigure } from "./ClockFigure"
import { Fold } from "./Fold"

/** Clock arithmetic, the maths every other figure on the page runs on. */
export function ClockSection() {
  return (
    <section className="bq-card bq-split bq-center" id="modular-arithmetic" aria-labelledby="bq-clock-title">
      <div className="bq-text">
        <h2 id="bq-clock-title">Clock arithmetic (modular arithmetic)</h2>
        <p>
          Bitcoin&apos;s maths never leaves a circle. Count past the top and you wrap around, like hours on a clock. This
          clock has 13 hours, so 9 + 7 lands on 3. Mathematicians call it modular arithmetic.
        </p>
        <p className="bq-soft">Bitcoin&apos;s clock has a {P_DIGITS.length}-digit number of hours.</p>
        <Fold>
          <p>
            a mod m is the remainder after dividing a by m. On this clock, 9 + 7 = 16, and 16 mod 13 = 3. Multiplying
            works the same way: 9 × 7 = 63, which is 4 full laps of 13 and then 11 more, so 9 × 7 = 11.
          </p>
          <p>
            Thirteen is prime, and that is the point. On a prime clock every hour except 0 has an inverse, a number
            that multiplies with it to give 1. 5 × 8 = 40 = 3 × 13 + 1, so 8 is 5&apos;s inverse. That lets you divide,
            which the curve on this page needs. On a 12-hour clock, 2 has no inverse at all.
          </p>
        </Fold>
      </div>
      <div className="bq-wide">
        <ClockFigure initialA={9} initialB={7} />
      </div>
    </section>
  )
}
