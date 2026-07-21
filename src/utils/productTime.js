// Creation time (ms since epoch) for a product, used by "Newest" sorting.
//
// Most legacy products in the catalogue were imported WITHOUT a `createdAt`
// field (~73% have none), which made a plain `new Date(createdAt)` sort collapse
// them all to epoch-0 and appear broken. Every document still has a MongoDB
// ObjectId, whose first 4 bytes (8 hex chars) are the creation time in seconds —
// so we fall back to that when `createdAt` is absent.
export function getCreatedMs(product) {
  if (!product) return 0
  const ts = product.createdAt ? Date.parse(product.createdAt) : NaN
  if (!Number.isNaN(ts)) return ts

  const id = String(product._id || product.id || '')
  if (/^[0-9a-fA-F]{24}$/.test(id)) {
    // seconds since epoch encoded in the leading 8 hex chars
    return parseInt(id.slice(0, 8), 16) * 1000
  }
  return 0
}

// Descending comparator (newest first) for Array.prototype.sort
export const byNewest = (a, b) => getCreatedMs(b) - getCreatedMs(a)
