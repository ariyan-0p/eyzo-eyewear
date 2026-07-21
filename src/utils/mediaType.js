// Detect whether a URL / data URL points to a video.
// Used by the storefront to decide between <img> and <video> rendering.
export function isVideoUrl(src) {
  if (!src) return false
  if (typeof src !== 'string') return false
  if (src.startsWith('data:video/')) return true
  const clean = src.split('?')[0].toLowerCase()
  return /\.(mp4|webm|mov|m4v)$/i.test(clean)
}

// Animated GIFs are still rendered with <img>, so we don't special-case them.
// They preserve their animation in a regular <img> tag.
export function isGifUrl(src) {
  if (!src) return false
  if (typeof src !== 'string') return false
  return /\.gif(\?|$)/i.test(src)
}
