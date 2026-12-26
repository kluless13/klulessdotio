import { BagIcon, SparkleIcon } from "../icons"

/** Class names for a bag button: filled with the nebula once it holds something, brighter while an orb lands */
export function bagClasses(count: number, arriving = false): string {
  return `amy-icon-btn amy-bag${count > 0 ? " has-items" : ""}${arriving ? " is-arriving" : ""}`
}

/** The inside of a bag button, shared by the header and the phone menu so both always match */
export function BagFace({ count, iconSize }: { count: number; iconSize?: number }) {
  return (
    <>
      <BagIcon size={iconSize} />
      {count > 0 && (
        <>
          <span className="amy-bag-count" aria-hidden="true">
            {count}
          </span>
          <SparkleIcon size={12} className="amy-bag-spark amy-bag-spark-1" />
          <SparkleIcon size={8} fill="#E3DCEF" className="amy-bag-spark amy-bag-spark-2" />
          <SparkleIcon size={7} fill="#F6E2D2" className="amy-bag-spark amy-bag-spark-3" />
        </>
      )}
    </>
  )
}
