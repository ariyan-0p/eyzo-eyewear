import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useCompare } from '../context/CompareContext'
import { getImageUrl } from '../utils/api'
import './CompareBar.css'

export default function CompareBar() {
  const { items, count, maxItems, removeFromCompare, clearCompare } = useCompare()
  const location = useLocation()

  const hideRoute =
    location.pathname.startsWith('/admin') ||
    location.pathname === '/connect' ||
    location.pathname === '/compare'

  const visible = count > 0 && !hideRoute

  // Toggle a global class so the WhatsApp/ChatBot floats can shift up out of the way
  useEffect(() => {
    if (visible) document.body.classList.add('compare-bar-active')
    else document.body.classList.remove('compare-bar-active')
    return () => document.body.classList.remove('compare-bar-active')
  }, [visible])

  if (!visible) return null

  return (
    <div className="compare-bar" role="region" aria-label={`${count} item${count === 1 ? '' : 's'} in compare`}>
      <div className="compare-bar-inner">
        <div className="compare-bar-thumbs">
          {items.map((p) => {
            const img = getImageUrl((Array.isArray(p.images) && p.images[0]) || p.image)
            return (
              <div key={p._id || p.id} className="compare-bar-thumb">
                {img ? <img src={img} alt={p.name || 'product'} /> : <div className="compare-bar-thumb-fallback" />}
                <button
                  type="button"
                  className="compare-bar-thumb-remove"
                  onClick={() => removeFromCompare(p)}
                  aria-label="Remove from compare"
                >
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            )
          })}
          {Array.from({ length: Math.max(0, 2 - count) }).map((_, i) => (
            <div key={`ph-${i}`} className="compare-bar-thumb compare-bar-thumb--placeholder">
              <span>+</span>
            </div>
          ))}
        </div>

        <div className="compare-bar-meta">
          <span className="compare-bar-count">{count} / {maxItems} to compare</span>
          <button type="button" className="compare-bar-clear" onClick={clearCompare}>Clear</button>
        </div>

        <Link to="/compare" className="compare-bar-cta">
          Compare {count > 1 ? 'now' : '— add one more'}
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </Link>
      </div>
    </div>
  )
}
