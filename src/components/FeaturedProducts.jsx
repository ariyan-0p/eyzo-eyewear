import { useProducts } from '../context/ProductContext'
import ProductCard from './ProductCard'
import { Link } from 'react-router-dom'
import './FeaturedProducts.css'

export default function FeaturedProducts() {
  const { products } = useProducts()
  const featured = products.filter(p => p.isFeatured).slice(0, 4)

  return (
    <section className="featured section">
      <div className="container">
        <div className="featured-header">
          <div>
            <p className="section-label">Curated Selection</p>
            <h2 className="section-title">Trending This Season</h2>
            <p className="section-subtitle">
              Handpicked by our team — the most wanted styles from brands like Ray-Ban, Prada, Tom Ford & more.
            </p>
          </div>
          <Link to="/shop" className="btn-outline featured-cta">
            View All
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
