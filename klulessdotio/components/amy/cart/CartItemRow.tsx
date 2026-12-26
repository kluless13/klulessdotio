"use client"

import Link from "next/link"
import { findProduct, formatPrice } from "../data/catalog"
import { TrashIcon } from "../icons"
import { ProductThumb } from "./ProductThumb"

/**
 * One item in the bag: thumb, title, a short line, price, and a quiet trash icon under the price.
 * Used in the bag dropdown ("drop") and in checkout's order summary ("order").
 */
export function CartItemRow({
  productKey,
  line,
  title,
  variant,
  back,
  onRemove,
}: {
  productKey: string
  line: string
  title?: string
  variant: "drop" | "order"
  back?: boolean
  onRemove: (key: string) => void
}) {
  const product = findProduct(productKey)
  if (!product) return null

  return (
    <div className={`amy-item amy-item-${variant}${back ? " is-back" : ""}`} data-key={productKey}>
      <ProductThumb productKey={productKey} size={variant === "drop" ? 60 : 56} />
      <div className="amy-item-text">
        <Link href={product.href} className="amy-item-title">
          {title ?? product.title}
        </Link>
        <p className="amy-item-line">{line}</p>
      </div>
      <div className="amy-item-side">
        <p className="amy-item-price">{formatPrice(product.price)}</p>
        <button type="button" className="amy-remove" aria-label={`Remove ${product.title}`} onClick={() => onRemove(productKey)}>
          <span className="amy-remove-word" aria-hidden="true">
            Remove
          </span>
          <TrashIcon size={16} />
        </button>
      </div>
    </div>
  )
}
