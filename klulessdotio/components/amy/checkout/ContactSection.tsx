"use client"

import { Field } from "./Field"
import { StateBadge } from "./StateBadge"
import { flagFor } from "./flags"
import { contactNext } from "./format"
import { sectionStatus } from "./rules"
import type { Checkout } from "./useCheckout"

/** Contact: name and email, with a label that says Done or names what to add next */
export function ContactSection({ co }: { co: Checkout }) {
  const { form, needs, gaps, attempted, update, pulse } = co
  const status = sectionStatus(form, needs, "contact", attempted)
  const opts = { sectionState: status.state, attempted }
  const sentWhat = needs.birth
    ? co.cart.some((k) => k.startsWith("guide:"))
      ? "Your guide and your readings are"
      : "Your readings are"
    : "Your guide is"

  return (
    <section className="amy-co-section" aria-labelledby="co-contact-title">
      <div className="amy-co-head">
        <h2 id="co-contact-title" className="amy-h3">
          Contact
        </h2>
        <StateBadge
          state={status.state}
          left={status.left}
          text={contactNext(
            gaps.filter((gap) => gap.section === "contact"),
            co.emailBlurred || attempted,
          )}
        />
      </div>
      <div className="amy-co-pair">
        <Field
          id="co-contact-name"
          label="Your name"
          value={form.contact.name}
          onValue={(name) => update({ contact: { name } })}
          autoComplete="name"
          flag={flagFor("contact-name", gaps, opts)}
          pulse={pulse === "contact-name"}
        />
        <Field
          id="co-contact-email"
          label="Email"
          type="email"
          value={form.contact.email}
          onValue={(email) => update({ contact: { email } })}
          onBlur={() => co.setEmailBlurred(true)}
          autoComplete="email"
          inputMode="email"
          flag={flagFor("contact-email", gaps, { ...opts, showInvalid: co.emailBlurred })}
          pulse={pulse === "contact-email"}
        />
      </div>
      <p className="amy-co-note">{sentWhat} sent to this email.</p>
    </section>
  )
}
