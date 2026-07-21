import { createContext, useContext, useState, useCallback, useEffect } from 'react'

const WishlistContext = createContext(null)
const STORAGE_KEY = 'eyzo-wishlist'

const idOf = (p) => p?._id || p?.id

function loadInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function WishlistProvider({ children }) {
  const [items, setItems] = useState(loadInitial)

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)) } catch {}
  }, [items])

  const isWishlisted = useCallback((product) => {
    const id = idOf(product)
    return items.some((p) => idOf(p) === id)
  }, [items])

  const toggleWishlist = useCallback((product) => {
    const id = idOf(product)
    setItems((prev) =>
      prev.some((p) => idOf(p) === id)
        ? prev.filter((p) => idOf(p) !== id)
        : [...prev, product]
    )
  }, [])

  const removeFromWishlist = useCallback((productOrId) => {
    const id = typeof productOrId === 'string' || typeof productOrId === 'number'
      ? productOrId
      : idOf(productOrId)
    setItems((prev) => prev.filter((p) => idOf(p) !== id))
  }, [])

  const clearWishlist = useCallback(() => setItems([]), [])

  return (
    <WishlistContext.Provider value={{
      items,
      count: items.length,
      isWishlisted,
      toggleWishlist,
      removeFromWishlist,
      clearWishlist,
    }}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider')
  return ctx
}
