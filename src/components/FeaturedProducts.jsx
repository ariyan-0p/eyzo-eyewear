import { useProducts } from '../context/ProductContext'
import ProductCard from './ProductCard'
import { Link } from 'react-router-dom'
import './FeaturedProducts.css'

export default function FeaturedProducts() {
  const { products } = useProducts()
  // The Bestsellers shelf owns "featured" and New Arrivals owns "new", so this
  // curated edit draws from the rest of the catalogue — keeps the homepage
  // sections disjoint (no product repeats on scroll). Premium pieces first.
  const featured = products
    .filter(p => !p.isFeatured && !p.isNew)
    .sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0))
    .slice(0, 4)

  return (
    <section className="featured section">
      <div className="container">
        <div className="featured-header">
          <div>
            <p className="section-label">The Curated Selection</p>
            <h2 className="section-title">Objects of <em>Desire,</em><br/>For the Season</h2>
            <p className="section-subtitle">
              Hand-picked by our atelier — the season&apos;s most considered silhouettes, drawn from the houses that define the craft.
            </p>
          </div>
          <Link to="/shop" className="btn-outline featured-cta">
            View the Edit
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </Link>
        </div>

        <div className="featured-grid">
          {featured.map((product, i) => (
            <div key={product._id || product.id} className="featured-item" style={{ animationDelay: `${i * 0.1}s` }}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
