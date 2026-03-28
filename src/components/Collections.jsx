import { Link } from 'react-router-dom'
import { useProducts } from '../context/ProductContext'
import { SpecsIcon } from './SpecsIcon'
function getImageUrl(path) {
  if (!path) return ''
  if (path.startsWith('http') || path.startsWith('data:')) return path
  return ''
}
import './Collections.css'

export default function Collections() {
  const { collections } = useProducts()
  return (
    <section className="collections section">
      <div className="container">
        <div className="collections-header">
          <p className="section-label" style={{ justifyContent: 'center' }}>Categories</p>
          <h2 className="section-title">Shop by Category</h2>
          <p className="section-subtitle" style={{ margin: '0 auto' }}>
            Whether you need everyday shades, performance sport eyewear, or a luxury statement piece — 
            we&apos;ve curated the best from the world&apos;s top brands.
          </p>
        </div>

        <div className="collections-grid">
          {collections.map((col, i) => (
            <Link
              key={col.id}
              to={`/shop?category=${col.id}`}
              className={`collection-card ${i === 0 ? 'collection-card--large' : ''}`}
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              {col.image ? (
                <div className="collection-card-bg">
                  <img src={getImageUrl(col.image)} alt={col.title} className="collection-card-bg-img" />
                </div>
              ) : (
                <div className="collection-card-bg" style={{ background: col.gradient }} />
              )}
              <div className="collection-card-specs-bg">
                <SpecsIcon type={col.id} size={120} />
              </div>
              <div className="collection-card-content">
                <span className="collection-card-count">{col.count} {col.count === 1 ? 'Piece' : 'Pieces'}</span>
                <h3 className="collection-card-title">{col.title}</h3>
                <p className="collection-card-sub">{col.subtitle}</p>
                <span className="collection-card-link">
                  Explore
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
