"use client"

import { ProductThumb } from "../cart/ProductThumb"
import { DateField } from "./DateField"
import { Field } from "./Field"
import { PlaceField } from "./PlaceField"
import { flagFor } from "./flags"
import { sectionStatus } from "./rules"
import type { Checkout } from "./useCheckout"

/** Love astrology only: just me, or me and a partner, with the partner's birth details */
export function PartnerBlock({ co }: { co: Checkout }) {
  const { form, gaps, attempted, needs, update, pulse } = co
  const opts = { sectionState: sectionStatus(form, needs, "birth", attempted).state, attempted }
  const p = form.partner

  return (
    <>
      <div className="amy-co-about">
        <div className="amy-co-love">
          <ProductThumb productKey="reading:love" size={28} radius={7} />
          <div>
            <p id="co-love-q" className="amy-label">
              Love astrology: who is it about?
            </p>
            <p className="amy-co-love-note">Only this reading can include a partner.</p>
          </div>
        </div>
        <div className="amy-toggle" role="group" aria-labelledby="co-love-q">
          <button type="button" className="amy-toggle-opt" aria-pressed={!form.withPartner} onClick={() => update({ withPartner: false })}>
            Just me
          </button>
          <button type="button" className="amy-toggle-opt" aria-pressed={form.withPartner} onClick={() => update({ withPartner: true })}>
            Me and a partner
          </button>
        </div>
      </div>

      {form.withPartner && (
        <fieldset className="amy-co-partner">
          <legend className="amy-co-partner-title">Your partner&apos;s birth details</legend>
          <div className="amy-co-pair">
            <Field
              id="co-partner-name"
              label="Their name"
              size="sm"
              value={p.name}
              onValue={(name) => update({ partner: { name } })}
              autoComplete="off"
              flag={flagFor("partner-name", gaps, opts)}
              pulse={pulse === "partner-name"}
            />
            <DateField
              id="co-partner-date"
              label="Birth date"
              value={p.birthDate}
              onValue={(birthDate) => update({ partner: { birthDate } })}
              flag={flagFor("partner-date", gaps, opts)}
              pulse={pulse === "partner-date"}
            />
          </div>
          <div className="amy-co-pair">
            <Field
              id="co-partner-time"
              label="Birth time"
              size="sm"
              value={p.birthTime}
              onValue={(birthTime) => update({ partner: { birthTime } })}
              placeholder="Not sure"
              autoComplete="off"
            />
            <PlaceField
              id="co-partner-place"
              label="Birth place"
              value={p.birthPlace}
              onValue={(birthPlace) => update({ partner: { birthPlace } })}
              flag={flagFor("partner-place", gaps, opts)}
              pulse={pulse === "partner-place"}
            />
          </div>
          <p className="amy-co-love-note">No birth time is fine. Amy compares your charts without the houses.</p>
        </fieldset>
      )}
    </>
  )
}
