import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { api } from '../utils/api'

const AuthContext = createContext(null)
const USER_KEY = 'eyzo-user'
const TOKEN_KEY = 'eyzo-token'

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadJSON(USER_KEY, null))
  const [loading, setLoading] = useState(false)
  const [authModal, setAuthModal] = useState({ open: false, view: 'login' })

  // Validate stored token on mount; refresh the cached user (picks up admin-set
  // changes like a per-customer price adjustment), or clear if the token is invalid.
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token || !user) return
    api.get('/auth/me')
      .then((fresh) => {
        if (fresh && (fresh._id || fresh.id)) {
          localStorage.setItem(USER_KEY, JSON.stringify(fresh))
          setUser(fresh)
        }
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(USER_KEY)
        setUser(null)
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const openAuthModal = useCallback((view = 'login') => {
    setAuthModal({ open: true, view })
  }, [])

  const closeAuthModal = useCallback(() => {
    setAuthModal({ open: false, view: 'login' })
  }, [])

  const setAuthView = useCallback((view) => {
    setAuthModal((prev) => ({ ...prev, view }))
  }, [])

  const persistSession = (data) => {
    const { token, ...userData } = data
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(userData))
    setUser(userData)
  }

  const login = useCallback(async (email, password) => {
    setLoading(true)
    try {
      const data = await api.post('/auth/login', { email: email.toLowerCase(), password })
      persistSession(data)
      closeAuthModal()
      return data
    } finally {
      setLoading(false)
    }
  }, [closeAuthModal])

  const signup = useCallback(async (name, email, password, phone) => {
    setLoading(true)
    try {
      const data = await api.post('/auth/signup', {
        name,
        email: email.toLowerCase(),
        password,
        phone: phone || '',
      })
      persistSession(data)
      closeAuthModal()
      return data
    } finally {
      setLoading(false)
    }
  }, [closeAuthModal])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }, [])

  const updateProfile = useCallback(async (updates) => {
    if (!user) throw new Error('Not logged in')
    const updated = await api.put('/auth/me', updates)
    const merged = { ...user, ...updated }
    localStorage.setItem(USER_KEY, JSON.stringify(merged))
    setUser(merged)
    return merged
  }, [user])

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      signup,
      logout,
      updateProfile,
      isAuthenticated: Boolean(user),
      authModal,
      openAuthModal,
      closeAuthModal,
      setAuthView,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
