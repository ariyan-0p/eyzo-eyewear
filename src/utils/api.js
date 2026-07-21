const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const SERVER_BASE = API_BASE.replace('/api', '')

export function getImageUrl(path) {
  if (!path) return ''
  if (path.startsWith('http') || path.startsWith('data:')) return path
  return `${SERVER_BASE}${path}`
}

async function request(endpoint, options = {}) {
  // In the admin area use the admin token; on the storefront use the customer token.
  // This prevents a logged-in customer's token from shadowing the admin's (which
  // otherwise bounces the admin straight back to the login screen).
  const onAdmin = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')
  const token = onAdmin
    ? (localStorage.getItem('eyzo-admin-token') || localStorage.getItem('eyzo-token'))
    : (localStorage.getItem('eyzo-token') || localStorage.getItem('eyzo-admin-token'))
  const headers = { ...options.headers }

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || 'Request failed')
  return data
}

export const api = {
  get: (url) => request(url),
  post: (url, body) =>
    request(url, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
  put: (url, body) =>
    request(url, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  delete: (url) => request(url, { method: 'DELETE' }),
  upload: (url, file, fieldName = 'image') => {
    const form = new FormData()
    form.append(fieldName, file)
    return request(url, { method: 'POST', body: form })
  },
  uploadMedia: (url, file) => {
    const form = new FormData()
    form.append('media', file)
    return request(url, { method: 'POST', body: form })
  },
}
