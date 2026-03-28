export function formatPrice(amount) {
  return new Intl.NumberFormat('en-IN').format(amount)
}
