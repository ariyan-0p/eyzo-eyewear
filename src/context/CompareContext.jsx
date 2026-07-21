import { createContext, useContext, useState, useCallback, useEffect } from 'react'

const CompareContext = createContext(null)

const STORAGE_KEY = 'eyzo-compare'
const MAX_ITEMS = 4

const idOf = (p) => p?._id || p?.id

function loadInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function CompareProvider({ children }) {
  const [items, setItems] = useState(loadInitial)
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)) } catch {}
  }, [items])

  const isInCompare = useCallback((product) => {
    const id = idOf(product)
    return items.some((p) => idOf(p) === id)
  }, [items])

  const addToCompare = useCallback((product) => {
    const id = idOf(product)
    setItems((prev) => {
      if (prev.some((p) => idOf(p) === id)) return prev
      if (prev.length >= MAX_ITEMS) return prev
      return [...prev, product]
    })
  }, [])

  const removeFromCompare = useCallback((productOrId) => {
    const id = typeof productOrId === 'string' || typeof productOrId === 'number'
      ? productOrId
      : idOf(productOrId)
    setItems((prev) => prev.filter((p) => idOf(p) !== id))
  }, [])

  const toggleCompare = useCallback((product) => {
    const id = idOf(product)
    setItems((prev) => {
      if (prev.some((p) => idOf(p) === id)) {
        return prev.filter((p) => idOf(p) !== id)
      }
      if (prev.length >= MAX_ITEMS) return prev
      return [...prev, product]
    })
  }, [])

  const clearCompare = useCallback(() => setItems([]), [])

  const canAddMore = items.length < MAX_ITEMS

  return (
    <CompareContext.Provider value={{
      items,
      count: items.length,
      maxItems: MAX_ITEMS,
      canAddMore,
      isInCompare,
      addToCompare,
      removeFromCompare,
      toggleCompare,
      clearCompare,
      drawerOpen,
      setDrawerOpen,
    }}>
      {children}
    </CompareContext.Provider>
  )
}

export function useCompare() {
  const ctx = useContext(CompareContext)
  if (!ctx) throw new Error('useCompare must be inside CompareProvider')
  return ctx
}
