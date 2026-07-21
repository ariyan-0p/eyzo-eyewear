// Centralised pricing logic.
//
// When a sitewide "markup" is active, EVERY product's price increases by that percentage
// for the duration. Per-product discountedPrice still applies as a baseline (the markup
// is calculated off the customer-visible effective price), so a piece with its own sale
// is also bumped.
//
// Returns:
//   effective    — what the customer pays
//   base         — list price (product.price)
//   discountPct  — only set when discountedPrice is lower than effective; otherwise 0
//   markupPct    — only set when the site markup is active; otherwise 0
//   source       — 'product' | 'site' | 'none'

export function computePrice(product, siteSale) {
  const base = Number(product?.price) || 0
  if (!base) return { effective: 0, base: 0, discountPct: 0, markupPct: 0, source: 'none' }

  const productDiscount =
    product.discountedPrice != null && product.discountedPrice < base
      ? Number(product.discountedPrice)
      : null

  const siteActive =
    siteSale && siteSale.expiresAt && new Date(siteSale.expiresAt).getTime() > Date.now()
  const sitePct = siteActive ? Number(siteSale.percentage) || 0 : 0
  const siteMode = siteActive ? (siteSale.mode || 'markup') : 'markup'

  // Start from the lower of base or per-product discount, then apply the site adjustment
  const beforeSite = productDiscount != null ? productDiscount : base
  let effective = beforeSite
  if (sitePct > 0) {
    effective = siteMode === 'discount'
      ? Math.round(beforeSite * (1 - sitePct / 100))
      : Math.round(beforeSite * (1 + sitePct / 100))
  }

  const hasProductDiscount = productDiscount != null

  // The struck-through "cut" + badge appear ONLY for a product's own discount.
  // A sitewide markup/discount just changes the number shown — it reads as a normal price.
  const discountPct = hasProductDiscount ? Math.round(((base - productDiscount) / base) * 100) : 0

  const source = hasProductDiscount ? 'product' : (sitePct > 0 ? 'site' : 'none')

  return { effective, base, discountPct, hasProductDiscount, markupPct: 0, source, siteMode }
}

export const effectivePrice = (product, siteSale) => computePrice(product, siteSale).effective
