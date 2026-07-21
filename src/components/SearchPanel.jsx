import { useState, useEffect, useRef, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useProducts } from '../context/ProductContext'
import { getImageUrl } from '../utils/api'
import { formatPrice } from '../utils/formatPrice'
import { searchProducts } from '../utils/searchProducts'
import './SearchPanel.css'

const POPULAR_SUGGESTIONS = ['Ray-Ban', 'Aviator', 'Cartier', 'Sunglasses', 'Round', 'Black', 'Gold', 'Rectangle']

const RECENT_KEY = 'eyzo-recent-searches'
const MAX_RECENTS = 5

function loadRecents() {
  try {
    const raw = localStorage.getItem(RECENT_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveRecent(term) {
  try {
    const cleaned = (term || '').trim()
    if (!cleaned) return
    const prev = loadRecents().filter((r) => r.toLowerCase() !== cleaned.toLowerCase())
    const next = [cleaned, ...prev].slice(0, MAX_RECENTS)
    localStorage.setItem(RECENT_KEY, JSON.stringify(next))
  } catch {}
}

export default function SearchPanel({ open, onClose }) {
  const { products } = useProducts()
  const [query, setQuery] = useState('')
  const [recents, setRecents] = useState(loadRecents)
  const inputRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (open && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 50)
    }
    if (!open) setQuery('')
    if (open) setRecents(loadRecents())
  }, [open])

  // Lock body scroll while the panel is open (helps mobile UX)
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && open) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const results = useMemo(
    () => searchProducts(products, query, { minLength: 1, limit: 8 }),
    [products, query]
  )

  const trimmed = query.trim()
  const showResults = trimmed.length >= 1

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!trimmed) return
    saveRecent(trimmed)
    navigate(`/shop?q=${encodeURIComponent(trimmed)}`)
    onClose()
  }

  const pickRecent = (term) => setQuery(term)
  const clearRecents = () => {
    try { localStorage.removeItem(RECENT_KEY) } catch {}
    setRecents([])
  }

  if (!open) return null

  return (
    <div className="search-panel-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="search-panel">
        <form className="search-form" onSubmit={handleSubmit}>
          <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search brand, colour, shape, model…"
            className="search-input"
            autoComplete="off"
            autoCorrect="off"
            spellCheck="false"
            enterKeyHint="search"
          />
          {query && (
            <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="Clear">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
          <button type="button" className="search-close" onClick={onClose} aria-label="Close search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </form>

        {showResults ? (
          <div className="search-results">
            {results.length === 0 ? (
              <div className="search-empty-block">
                <p className="search-empty">No matches for &ldquo;{trimmed}&rdquo;</p>
                <p className="search-empty-hint">Try a brand, colour, shape, or product type.</p>
              </div>
            ) : (
              <>
                <p className="search-results-label">{results.length} {results.length === 1 ? 'match' : 'matches'}</p>
                <ul className="search-results-list">
                  {results.map((p) => {
                    const pid = p._id || p.id
                    const img = getImageUrl((p.images && p.images[0]) || p.image)
                    return (
                      <li key={pid}>
                        <Link
                          to={`/product/${pid}`}
                          className="search-result"
                          onClick={() => { saveRecent(trimmed); onClose() }}
                        >
                          <div className="search-result-thumb">
                            {img ? <img src={img} alt={p.name} /> : <div className="search-result-thumb-fallback" />}
                          </div>
                          <div className="search-result-info">
                            <span className="search-result-brand">{p.brand || p.category}</span>
                            <span className="search-result-name">{p.name}</span>
                            {p.modelNumber && <span className="search-result-model">Model {p.modelNumber}</span>}
                          </div>
                          <span className="search-result-price">
                            &#8377;{formatPrice(p.discountedPrice != null && p.discountedPrice < p.price ? p.discountedPrice : p.price)}
                          </span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
                <button type="button" className="search-see-all" onClick={handleSubmit}>
                  See all results for &ldquo;{trimmed}&rdquo; &rarr;
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="search-suggestions">
            {recents.length > 0 && (
              <div className="search-suggestion-group">
                <div className="search-suggestion-head">
                  <p className="search-results-label" style={{ margin: 0 }}>Recent</p>
                  <button type="button" className="search-clear-recents" onClick={clearRecents}>Clear</button>
                </div>
                <div className="search-suggestion-chips">
                  {recents.map((r) => (
                    <button
                      key={r}
                      type="button"
                      className="search-suggestion-chip"
                      onClick={() => pickRecent(r)}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <circle cx="12" cy="12" r="9" />
                        <polyline points="12 7 12 12 15 14" />
                      </svg>
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="search-suggestion-group">
              <p className="search-results-label">Popular searches</p>
              <div className="search-suggestion-chips">
                {POPULAR_SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="search-suggestion-chip"
                    onClick={() => pickRecent(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
