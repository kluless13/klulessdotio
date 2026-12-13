import { P_DIGITS } from "@/lib/bitcoin/chain"
import { CurveFigure } from "./CurveFigure"
import { Fold } from "./Fold"
import { KeyStepper } from "./KeyStepper"

/** The toy curve, drawn in polar coordinates, with the point-addition working folded away. */
export function CurveSection() {
  return (
    <section className="bq-card bq-split bq-center" id="elliptic-curve" aria-labelledby="bq-curve-title">
      <figure className="bq-figure-wrap bq-figure-curve">
        <CurveFigure size={440} />
        <figcaption className="bq-sr">
          78 points plus the point at infinity, placed by x around the circle and by y from the centre. G is (2, 22).
        </figcaption>
      </figure>
      <div className="bq-wide bq-stack">
        <h2 id="bq-curve-title">A toy elliptic curve</h2>
        <p>
          Bitcoin&apos;s curve is y² = x³ + 7, the same equation drawn here. Instead of a smooth line, the curve is the
          handful of whole-number points that fit the equation on a 67-hour clock. There are 79 of them, counting one
          extra &ldquo;point at infinity&rdquo;.
        </p>
        <p>
          Each point sits at an angle set by its x and a distance set by its y. Points come in mirror pairs on the same
          spoke, because y and 67 minus y both work.
        </p>
        <dl className="bq-facts">
          <div>
            <dt className="bq-num">67</dt>
            <dd>hours on this clock</dd>
          </div>
          <div>
            <dt className="bq-num">2²⁵⁶ − 2³² − 977</dt>
            <dd>hours on Bitcoin&apos;s, secp256k1, a {P_DIGITS.length}-digit number</dd>
          </div>
        </dl>
        <Fold title="adding two points">
          <p>To add two different points P and Q, draw the line through them. Its slope, worked out on the clock, is</p>
          <p className="bq-num">s = (y_Q − y_P) × (x_Q − x_P)⁻¹ mod 67</p>
          <p>To add a point to itself, use the tangent instead: s = 3x_P² × (2y_P)⁻¹ mod 67. Either way, the answer is</p>
          <p className="bq-num">x_R = s² − x_P − x_Q mod 67, y_R = s(x_P − x_R) − y_P mod 67</p>
          <p>
            Dividing means multiplying by an inverse, the number that multiplies to 1 on the clock. A prime number of
            hours guarantees every number but 0 has one. A point plus its mirror gives the point at infinity, which
            works like zero.
          </p>
        </Fold>
      </div>
    </section>
  )
}

/** Private key × G = public key: the stepper, the real-curve numbers and the double-and-add working. */
export function KeySection() {
  return (
    <section className="bq-card bq-split bq-center" id="private-key" aria-labelledby="bq-key-title">
      <div className="bq-text">
        <h2 id="bq-key-title">Private key × G = public key</h2>
        <p>
          Your private key is just a number, <span className="bq-secret">k</span>. Start at the agreed point{" "}
          <span className="bq-public">G</span> and keep adding G until you have k of them. Where you land is your public key.
        </p>
        <p>
          Doubling makes it fast: 29 takes 7 hops, not 28. But look where the hops land. They scatter with no pattern,
          so from the public key alone there&apos;s no trail back to k. You&apos;d have to try every k.
        </p>
        <p className="bq-note">
          On Bitcoin&apos;s real curve: about <span className="bq-secret">256</span> doublings forward. Backwards, the
          best known method needs about 2^128 steps, a 39-digit number, out of reach for any ordinary computer.
        </p>
        <p className="bq-soft">
          Taproot&apos;s Schnorr signatures (BIP340) use this same curve and the same kind of key, so the same picture
          applies.
        </p>
        <Fold title="double-and-add">
          <p>
            Write k in binary. 29 is 11101. Start at G, then for each bit after the first: double, and if the bit is 1,
            add G. That gives 1, 2, 3, 6, 7, 14, 28, 29: seven hops.
          </p>
          <p>
            Going backwards, from 29G to 29, is the elliptic curve discrete logarithm problem. No shortcut is known for
            ordinary computers: the best methods take about the square root of the number of keys, which for Bitcoin is
            about 2^128 steps. Shor&apos;s algorithm on a large quantum computer is the exception.
          </p>
        </Fold>
      </div>
      <div className="bq-wide">
        <KeyStepper initialK={29} />
      </div>
    </section>
  )
}
