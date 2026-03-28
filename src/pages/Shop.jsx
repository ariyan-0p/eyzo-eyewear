import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useProducts } from '../context/ProductContext'
import { HeroSpecs } from '../components/SpecsIcon'
import ProductCard from '../components/ProductCard'
import './Shop.css'

export default function Shop() {
  const { products, categoryFilterList } = useProducts()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialCategory = searchParams.get('category') || 'all'
  const [activeCategory, setActiveCategory] = useState(initialCategory)
  const [sortBy, setSortBy] = useState('featured')

  const filtered = useMemo(() => {
    let list = activeCategory === 'all'
      ? [...products]
      : products.filter(p => p.category === activeCategory)

    switch (sortBy) {
      case 'price-low': return list.sort((a, b) => a.price - b.price)
      case 'price-high': return list.sort((a, b) => b.price - a.price)
      case 'newest': return list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0))
      default: return list.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0))
    }
  }, [activeCategory, sortBy])

  const handleCategory = (id) => {
    setActiveCategory(id)
    if (id === 'all') {
      setSearchParams({})
    } else {
      setSearchParams({ category: id })
    }
  }

  return (
    <main className="shop">
      <section className="shop-hero">
        <div className="shop-hero-specs">
          <HeroSpecs />
        </div>
        <div className="container">
          <p className="section-label" style={{ justifyContent: 'center' }}>The Collection</p>
          <h1 className="shop-hero-title">Explore All Eyewear</h1>
          <p className="shop-hero-sub">
            Authentic luxury eyewear from Ray-Ban, Burberry, Prada, Tom Ford, Gucci, Oakley & more — 
            curated and delivered with care across India.
          </p>
        </div>
      </section>

      <section className="shop-content section">
        <div className="container">
          <div className="shop-toolbar">
            <div className="shop-categories">
              {categoryFilterList.map(cat => (
                <button
                  key={cat.slug}
                  className={`shop-cat-btn ${activeCategory === cat.slug ? 'active' : ''}`}
                  onClick={() => handleCategory(cat.slug)}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="shop-sort">
              <label className="shop-sort-label">Sort by</label>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="shop-sort-select">
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="shop-results-count">
            {filtered.length} {filtered.length === 1 ? 'piece' : 'pieces'}
          </div>

          <div className="shop-grid">
            {filtered.map((product, i) => (
              <div key={product._id || product.id} style={{ animationDelay: `${i * 0.08}s` }} className="shop-grid-item">
                <ProductCard product={product} />
              </div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="shop-empty">
              <p>No pieces found in this collection.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
