import { useState, lazy, Suspense } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useProducts } from '../context/ProductContext'
import { useCart } from '../context/CartContext'
import { SpecsIcon } from '../components/SpecsIcon'
import { formatPrice } from '../utils/formatPrice'
import ProductCard from '../components/ProductCard'
import './ProductDetail.css'

const TryOn3D = lazy(() => import('../components/TryOn3D'))
const CameraTryOn = lazy(() => import('../components/CameraTryOn'))

function getImageUrl(path) {
  if (!path) return ''
  if (path.startsWith('http') || path.startsWith('data:') || path.startsWith('blob:')) return path
  return ''
}

export default function ProductDetail() {
  const { id } = useParams()
  const { products } = useProducts()
  const product = products.find(p => String(p._id || p.id) === String(id))
  const { addItem } = useCart()
  const [show3D, setShow3D] = useState(false)
  const [showTryOn, setShowTryOn] = useState(false)

  if (!product) {
    return (
      <main className="pdp">
        <div className="container" style={{ paddingTop: 'calc(var(--nav-height) + 80px)', textAlign: 'center' }}>
          <h2>Product not found</h2>
          <Link to="/shop" className="btn-outline" style={{ marginTop: '24px', display: 'inline-flex' }}>
            Back to Collection
          </Link>
        </div>
      </main>
    )
  }

  const pid = product._id || product.id
  const imgSrc = getImageUrl(product.image)
  const related = products.filter(p => p.category === product.category && (p._id || p.id) !== pid).slice(0, 3)

  return (
    <main className="pdp">
      <section className="pdp-hero">
        <div className="container">
          <div className="pdp-breadcrumb">
            <Link to="/">Home</Link>
            <span className="pdp-breadcrumb-sep">/</span>
            <Link to="/shop">Collection</Link>
            <span className="pdp-breadcrumb-sep">/</span>
            <span className="pdp-breadcrumb-current">{product.name}</span>
          </div>

          <div className="pdp-layout">
            <div className="pdp-image">
              {imgSrc ? (
                <img src={imgSrc} alt={product.name} className="pdp-image-photo" />
              ) : (
                <div className="pdp-specs-wrap">
                  <SpecsIcon type={product.category} size={140} className="pdp-specs-svg" />
                  <div className="pdp-lens-glow pdp-lens-glow--l" />
                  <div className="pdp-lens-glow pdp-lens-glow--r" />
                  <div className="pdp-shimmer" />
                </div>
              )}
              {product.isNew && <span className="pdp-badge">New Release</span>}

              <button className="pdp-3d-btn" onClick={() => setShow3D(true)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
                View in 3D
              </button>
            </div>

            <div className="pdp-info">
              <span className="pdp-category">{product.brand || product.category}</span>
              <h1 className="pdp-name">{product.name}</h1>
              <p className="pdp-tagline">{product.tagline}</p>
              <div className="pdp-price-row">
                <span className="pdp-price">&#8377;{formatPrice(product.price)}</span>
                <span className="pdp-price-note">Complimentary delivery across India</span>
              </div>

              <p className="pdp-description">{product.description}</p>

              <div className="pdp-features">
                <h4 className="pdp-features-label">Specifications</h4>
                <ul className="pdp-features-list">
                  {product.features.map((feat, i) => (
                    <li key={i}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-gold)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      {feat}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pdp-actions">
                <button className="btn-primary pdp-add" onClick={() => addItem(product)}>
                  Add to Cart &mdash; &#8377;{formatPrice(product.price)}
                </button>
                <button className="pdp-3d-action" onClick={() => setShow3D(true)}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" />
                    <path d="M2 17l10 5 10-5" />
                    <path d="M2 12l10 5 10-5" />
                  </svg>
                  3D
                </button>
              </div>

              <button className="pdp-tryon-btn" onClick={() => setShowTryOn(true)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
                Virtual Try-On
              </button>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="pdp-related section">
          <div className="container">
            <h2 className="section-title">You May Also Appreciate</h2>
            <div className="pdp-related-grid">
              {related.map(p => (
                <ProductCard key={p._id || p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {show3D && (
        <Suspense fallback={null}>
          <TryOn3D product={product} onClose={() => setShow3D(false)} />
        </Suspense>
      )}

      {showTryOn && (
        <Suspense fallback={null}>
          <CameraTryOn product={product} onClose={() => setShowTryOn(false)} />
        </Suspense>
      )}
    </main>
  )
}
