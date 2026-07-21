import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import { api } from '../utils/api'
import { useAuth } from './AuthContext'

const SiteSaleContext = createContext(null)

// Far-future expiry so a per-user adjustment is treated as "always active" by computePrice
const PERSISTENT = new Date('2099-01-01').toISOString()

export function SiteSaleProvider({ children }) {
  const { user } = useAuth()
  const [siteSale, setSiteSale] = useState(null)
  const [now, setNow] = useState(() => Date.now())
  const tickRef = useRef(null)

  const fetchSale = useCallback(async () => {
    try {
      const sale = await api.get('/site-sale')
      setSiteSale(sale && sale.expiresAt ? sale : null)
    } catch {
      setSiteSale(null)
    }
  }, [])

  useEffect(() => {
    fetchSale()
    // Refresh on tab focus so other admins' starts/ends are picked up
    const onFocus = () => fetchSale()
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [fetchSale])

  // Tick every second so the countdown updates + the UI re-renders when it hits 0
  useEffect(() => {
    if (!siteSale) return
    tickRef.current = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(tickRef.current)
  }, [siteSale])

  // When the sale expires client-side, clear it locally (server will agree on next fetch)
  useEffect(() => {
    if (siteSale && new Date(siteSale.expiresAt).getTime() <= now) {
      setSiteSale(null)
    }
  }, [now, siteSale])

  const startSale = useCallback(async ({ percentage, durationMinutes, label, mode = 'markup' }) => {
    const sale = await api.post('/site-sale', { percentage, durationMinutes, label, mode })
    setSiteSale(sale)
    return sale
  }, [])

  const endSale = useCallback(async () => {
    await api.delete('/site-sale')
    setSiteSale(null)
  }, [])

  const msRemaining = siteSale
    ? Math.max(0, new Date(siteSale.expiresAt).getTime() - now)
    : 0
  const isActive = !!siteSale && msRemaining > 0
  const globalSale = isActive ? siteSale : null

  // Per-customer adjustment overrides the global sale for that logged-in user.
  const userAdj = user?.priceAdjustment
  const effectiveSale =
    userAdj && Number(userAdj.pct) > 0
      ? { percentage: Number(userAdj.pct), mode: userAdj.mode || 'discount', expiresAt: PERSISTENT, perUser: true }
      : globalSale

  return (
    <SiteSaleContext.Provider value={{
      siteSale: effectiveSale,   // what prices are computed against (per-user OR global)
      globalSale,                // the admin-set sitewide sale only (for the admin panel UI)
      isActive,
      msRemaining,
      startSale,
      endSale,
      refresh: fetchSale,
    }}>
      {children}
    </SiteSaleContext.Provider>
  )
}

export function useSiteSale() {
  const ctx = useContext(SiteSaleContext)
  if (!ctx) throw new Error('useSiteSale must be used inside SiteSaleProvider')
  return ctx
}

// Format ms → "1h 14m 28s" / "23m 41s" / "8s"
export function formatRemaining(ms) {
  if (!ms || ms <= 0) return '0s'
  const total = Math.floor(ms / 1000)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`
  if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`
  return `${s}s`
}
