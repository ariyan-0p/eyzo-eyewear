import { Link } from 'react-router-dom'
import { useCompare } from '../context/CompareContext'
import { useSiteSale } from '../context/SiteSaleContext'
import { useCart } from '../context/CartContext'
import { computePrice } from '../utils/pricing'
import { formatPrice } from '../utils/formatPrice'
import { getImageUrl } from '../utils/api'
import './Compare.css'

const arr = (v) => Array.isArray(v) ? v : v ? [v] : []
const cap = (s) => s ? s[0].toUpperCase() + s.slice(1).replace(/-/g, ' ') : '—'

// Rows of the comparison table — each function reads a product and returns a display string/element
const ROWS = [
  { label: 'Brand', get: (p) => p.brand || '—' },
  { label: 'Model', get: (p) => p.modelNumber || '—' },
  { label: 'Category', get: (p) => arr(p.category).map(cap).join(', ') || '—' },
  { label: 'Gender', get: (p) => arr(p.gender).map(cap).join(', ') || '—' },
  { label: 'Shape', get: (p) => arr(p.shape).map(cap).join(', ') || '—' },
  { label: 'Frame Type', get: (p) => arr(p.frameType).map(cap).join(', ') || '—' },
  { label: 'Lens Type', get: (p) => arr(p.lensType).map(cap).join(', ') || '—' },
  { label: 'Material', get: (p) => arr(p.materials).map(cap).join(', ') || '—' },
  { label: 'Frame Colour', get: (p) => (arr(p.frameColors).length ? arr(p.frameColors) : arr(p.colors)).map(cap).join(', ') || '—' },
  { label: 'Lens Colour', get: (p) => arr(p.lensColors).map(cap).join(', ') || '—' },
  { label: 'Tagline', get: (p) => p.tagline || '—' },
]

export default function Compare() {
  const { items, removeFromCompare, clearCompare, maxItems } = useCompare()
  const { siteSale } = useSiteSale()
  const { addItem } = useCart()

  if (items.length === 0) {
    return (
      <main className="compare-page">
        <section className="compare-empty">
          <p className="compare-eyebrow">Side by Side</p>
          <h1 className="compare-empty-title">Nothing to <em>compare</em> yet</h1>
          <p className="compare-empty-sub">
            Tap the &ldquo;Compare&rdquo; icon on any product card to add up to {maxItems} pieces and weigh them side by side.
          </p>
          <Link to="/shop" className="compare-empty-cta">Browse the collection &rarr;</Link>
        </section>
      </main>
    )
  }

  return (
    <main className="compare-page">
      <section className="compare-head">
        <div className="container">
          <p className="compare-eyebrow">Side by Side</p>
          <h1 className="compare-title">Compare <em>Pieces</em></h1>
          <p className="compare-sub">Up to {maxItems} pieces at once. Add more from any product card.</p>
          <div className="compare-head-actions">
            <button type="button" className="compare-clear-all" onClick={clearCompare}>Clear all</button>
          </div>
        </div>
      </section>

      <section className="compare-body section">
        <div className="container">
          <div className="compare-table-wrap">
            <table className="compare-table">
              <thead>
                <tr>
                  <th className="compare-row-label" />
                  {items.map((p) => {
                    const pid = p._id || p.id
                    const img = getImageUrl((Array.isArray(p.images) && p.images[0]) || p.image)
                    const price = computePrice(p, siteSale)
                    return (
                      <th key={pid} className="compare-product-cell">
                        <button
                          type="button"
                          className="compare-remove"
                          onClick={() => removeFromCompare(p)}
                          aria-label="Remove from compare"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                          </svg>
                        </button>
                        <Link to={`/product/${pid}`} className="compare-product-img">
                          {img ? <img src={img} alt={p.name} /> : <div className="compare-product-img-fb" />}
                        </Link>
                        <Link to={`/product/${pid}`} className="compare-product-name">
                          {p.brand && <span className="compare-product-brand">{p.brand}</span>}
                          {p.name || p.modelNumber || 'Untitled'}
                        </Link>
                        <div className="compare-product-price">
                          {price.discountPct > 0 ? (
                            <>
                              <span className="compare-price-old">&#8377;{formatPrice(price.base)}</span>
                              <span>&#8377;{formatPrice(price.effective)}</span>
                            </>
                          ) : (
                            <span>&#8377;{formatPrice(price.effective)}</span>
                          )}
                        </div>
                        <div className="compare-product-stock">
                          {p.inStock === false ? <span className="compare-oos">On Request</span> : <span className="compare-in">In Stock</span>}
                        </div>
                        {p.inStock !== false && (
                          <button type="button" className="compare-add-cart" onClick={() => addItem(p)}>
                            Add to Cart
                          </button>
                        )}
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row) => {
                  const values = items.map((p) => row.get(p))
                  // Highlight cells where they DIFFER so the eye lands on differences
                  const allSame = values.every((v) => v === values[0])
                  return (
                    <tr key={row.label}>
                      <td className="compare-row-label">{row.label}</td>
                      {values.map((v, i) => (
                        <td key={i} className={`compare-cell ${allSame ? 'is-same' : 'is-diff'}`}>{v}</td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  )
}
