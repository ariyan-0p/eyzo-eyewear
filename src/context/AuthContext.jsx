import { createContext, useContext, useState, useCallback } from 'react'

const AuthContext = createContext(null)
const USER_KEY = 'eyzo-user'
const USERS_KEY = 'eyzo-users'

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function saveJSON(key, data) {
  localStorage.setItem(key, JSON.stringify(data))
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadJSON(USER_KEY, null))
  const [loading, setLoading] = useState(false)
  const [authModal, setAuthModal] = useState({ open: false, view: 'login' })

  const openAuthModal = useCallback((view = 'login') => {
    setAuthModal({ open: true, view })
  }, [])

  const closeAuthModal = useCallback(() => {
    setAuthModal({ open: false, view: 'login' })
  }, [])

  const setAuthView = useCallback((view) => {
    setAuthModal((prev) => ({ ...prev, view }))
  }, [])

  const login = useCallback(async (email, password) => {
    setLoading(true)
    try {
      const users = loadJSON(USERS_KEY, [])
      const found = users.find((u) => u.email === email.toLowerCase() && u.password === password)
      if (!found) throw new Error('Invalid email or password')
      const userData = { _id: found._id, name: found.name, email: found.email, role: 'customer' }
      saveJSON(USER_KEY, userData)
      setUser(userData)
      closeAuthModal()
      return userData
    } finally {
      setLoading(false)
    }
  }, [closeAuthModal])

  const signup = useCallback(async (name, email, password, phone) => {
    setLoading(true)
    try {
      const users = loadJSON(USERS_KEY, [])
      if (users.find((u) => u.email === email.toLowerCase())) {
        throw new Error('An account with this email already exists')
      }
      const newUser = {
        _id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
        name,
        email: email.toLowerCase(),
        password,
        phone: phone || '',
        role: 'customer',
      }
      users.push(newUser)
      saveJSON(USERS_KEY, users)

      const userData = { _id: newUser._id, name: newUser.name, email: newUser.email, role: 'customer' }
      saveJSON(USER_KEY, userData)
      setUser(userData)
      closeAuthModal()
      return userData
    } finally {
      setLoading(false)
    }
  }, [closeAuthModal])

  const logout = useCallback(() => {
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }, [])

  const updateProfile = useCallback(async (updates) => {
    if (!user) throw new Error('Not logged in')
    const users = loadJSON(USERS_KEY, [])
    const idx = users.findIndex((u) => u._id === user._id)
    if (idx !== -1) {
      if (updates.name) users[idx].name = updates.name
      if (updates.phone !== undefined) users[idx].phone = updates.phone
      saveJSON(USERS_KEY, users)
    }
    const updated = { ...user, ...updates }
    saveJSON(USER_KEY, updated)
    setUser(updated)
    return updated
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
