// Lens tint options for the on-product customiser.
// `rgb` is the base colour used to build the blended overlay preview; `swatch`
// is the solid colour shown in the picker dot. `none` clears the preview.
export const LENS_TINTS = [
  { key: 'none', label: 'Original', swatch: 'transparent', rgb: null },
  { key: 'black', label: 'Black', swatch: '#1a1a1a', rgb: [12, 12, 12] },
  { key: 'grey', label: 'Smoke Grey', swatch: '#4b4f54', rgb: [58, 62, 68] },
  { key: 'brown', label: 'Brown', swatch: '#5a3a20', rgb: [74, 47, 27] },
  { key: 'green', label: 'G-15 Green', swatch: '#2f4030', rgb: [35, 58, 35] },
  { key: 'blue', label: 'Ocean Blue', swatch: '#1c4f8a', rgb: [23, 69, 122] },
  { key: 'rose', label: 'Rose', swatch: '#8a4258', rgb: [125, 59, 78] },
  { key: 'amber', label: 'Amber', swatch: '#9a6212', rgb: [122, 74, 18] },
  { key: 'purple', label: 'Purple', swatch: '#4a326e', rgb: [63, 42, 99] },
]

// Darkness of the tint — maps to overlay opacity.
export const TINT_INTENSITIES = [
  { key: 'light', label: 'Light', opacity: 0.3 },
  { key: 'medium', label: 'Medium', opacity: 0.52 },
  { key: 'dark', label: 'Dark', opacity: 0.72 },
]

export const intensityOpacity = (key) =>
  (TINT_INTENSITIES.find((i) => i.key === key) || TINT_INTENSITIES[1]).opacity

export function hexToRgb(hex) {
  const m = String(hex).replace('#', '').match(/.{1,2}/g)
  return m ? [parseInt(m[0], 16), parseInt(m[1], 16), parseInt(m[2], 16)] : [0, 0, 0]
}

// Build the CSS background for the preview overlay (blended over the image).
// Gradient mimics a classic top-down graduated lens: darker at the top, clearing downward.
export function tintOverlay(rgb, opacity, gradient) {
  if (!rgb) return null
  const [r, g, b] = rgb
  if (gradient) {
    const top = Math.min(0.92, opacity * 1.25).toFixed(3)
    const mid = (opacity * 0.42).toFixed(3)
    const bot = (opacity * 0.12).toFixed(3)
    return `linear-gradient(to bottom, rgba(${r},${g},${b},${top}) 0%, rgba(${r},${g},${b},${mid}) 60%, rgba(${r},${g},${b},${bot}) 100%)`
  }
  return `rgba(${r},${g},${b},${opacity})`
}
