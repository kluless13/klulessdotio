import { KitGate } from "@/components/kit/KitGate"

/** The starter kit signup at the end of a post, inside the reading sheet. It posts to the same flow as /kit. */
export function PostSignup() {
  return (
    <KitGate
      title="Get AI to do real work for you"
      intro="My free starter kit shows you how in five short steps, with no code. I'll email you the link."
      note="You'll also get my occasional posts. One click to unsubscribe, any time."
    />
  )
}
