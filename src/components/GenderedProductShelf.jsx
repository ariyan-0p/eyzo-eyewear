import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useProducts } from '../context/ProductContext'
import { getCreatedMs } from '../utils/productTime'
import ProductCard from './ProductCard'
import './GenderedProductShelf.css'

const GENDERS = [
  { value: 'men', label: 'Men' },
  { value: 'women', label: 'Women' },
]

/**
 * Renders a product shelf with Men/Women toggle.
 * - mode='bestsellers' → top by isFeatured + recent
 * - mode='newest'      → newest first
 */
export default function GenderedProductShelf({
  mode = 'bestsellers',
  eyebrow,
  title,
  subtitle,
  limit = 4,
  newOnly = false,
  featuredOnly = false,
  excludeNew = false,
}) {
  const { products } = useProducts()
  const [gender, setGender] = useState('men')
  const [sortBy, setSortBy] = useState(mode === 'newest' ? 'newest' : 'featured')

  const items = useMemo(() => {
    const arrField = (val) => Array.isArray(val) ? val : (val ? [val] : [])
    let list = products.filter((p) => {
      // Homepage sections are kept mutually exclusive so a product never repeats
      // across them. Priority: New Arrivals → Bestsellers → Curated.
      if (newOnly && !p.isNew) return false           // New Arrivals: only new
      if (featuredOnly && !p.isFeatured) return false // Bestsellers: only featured
      if (excludeNew && p.isNew) return false         // …but cede new ones to New Arrivals
      const g = arrField(p.gender)
      if (g.length === 0) return true // legacy / no tag → show everywhere
      return g.includes(gender) || g.includes('unisex')
    })
    const price = (p) => (p.discountedPrice != null && p.discountedPrice < p.price ? p.discountedPrice : p.price)
    if (sortBy === 'price-low') {
      list = list.sort((a, b) => price(a) - price(b))
    } else if (sortBy === 'price-high') {
      list = list.sort((a, b) => price(b) - price(a))
    } else if (sortBy === 'newest') {
      list = list.sort((a, b) => {
        const an = a.isNew ? 1 : 0
        const bn = b.isNew ? 1 : 0
        if (an !== bn) return bn - an
        return getCreatedMs(b) - getCreatedMs(a)
      })
    } else {
      list = list.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0))
    }
    return list.slice(0, limit)
  }, [products, gender, sortBy, limit, newOnly, featuredOnly, excludeNew])

  return (
    <section className="gps section">
      <div className="container">
        <div className="gps-header">
          <div className="gps-header-text">
            {eyebrow && <p className="section-label">{eyebrow}</p>}
            <h2 className="section-title" dangerouslySetInnerHTML={{ __html: title }} />
            {subtitle && <p className="section-subtitle">{subtitle}</p>}
          </div>

          <div className="gps-controls">
            <div className="gps-toggle">
              {GENDERS.map((g) => (
                <button
                  key={g.value}
                  className={`gps-toggle-btn ${gender === g.value ? 'active' : ''}`}
                  onClick={() => setGender(g.value)}
                >
                  Shop {g.label}
                </button>
              ))}
            </div>
            <div className="gps-sort">
              <label className="gps-sort-label">Sort</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="gps-sort-select"
                aria-label="Sort products"
              >
                <option value="featured">Relevance</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="newest">Newest</option>
              </select>
            </div>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="gps-empty">
            <p>No pieces yet for {gender}. Add products via admin and tag them.</p>
          </div>
        ) : (
          <div className="gps-grid">
            {items.map((p) => (
              <ProductCard key={p._id || p.id} product={p} />
            ))}
          </div>
        )}

        <div className="gps-foot">
          <Link to={`/shop?gender=${gender}`} className="gps-foot-link">
            View all {gender === 'men' ? "men's" : "women's"} eyewear &rarr;
          </Link>
        </div>
      </div>
    </section>
  )
}
