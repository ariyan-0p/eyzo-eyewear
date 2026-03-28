const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const SERVER_BASE = API_BASE.replace('/api', '')

export function resolveUrl(path) {
  if (!path) return ''
  if (path.startsWith('http') || path.startsWith('data:') || path.startsWith('blob:')) return path
  return `${SERVER_BASE}${path}`
}

export async function createTryOn(selfieFile, productImageFile, productId) {
  const form = new FormData()
  form.append('selfie', selfieFile)
  form.append('productImage', productImageFile)
  form.append('productId', productId)

  const res = await fetch(`${API_BASE}/try-on`, { method: 'POST', body: form })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || 'Try-on request failed')
  return data
}

export async function getTryOnStatus(sessionId) {
  const res = await fetch(`${API_BASE}/try-on/${sessionId}`)
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || 'Failed to fetch try-on status')
  return data
}

/**
 * Convert a base64 data-URL into a File object so it can be sent via FormData.
 */
export function dataUrlToFile(dataUrl, filename = 'image.jpg') {
  const [header, base64] = dataUrl.split(',')
  const mime = header.match(/:(.*?);/)?.[1] || 'image/jpeg'
  const bytes = atob(base64)
  const arr = new Uint8Array(bytes.length)
  for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i)
  return new File([arr], filename, { type: mime })
}
