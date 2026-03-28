import { useState, lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { SpecsIcon } from './SpecsIcon'
import { formatPrice } from '../utils/formatPrice'
import './ProductCard.css'

const TryOn3D = lazy(() => import('./TryOn3D'))

function getImageUrl(path) {
  if (!path) return ''
  if (path.startsWith('http') || path.startsWith('data:') || path.startsWith('blob:')) return path
  return ''
}

export default function ProductCard({ product }) {
  const { addItem } = useCart()
  const [show3D, setShow3D] = useState(false)
  const pid = product._id || product.id
  const imgSrc = getImageUrl(product.image)

  return (
    <div className="product-card">
      <Link to={`/product/${pid}`} className="product-card-image">
        {imgSrc ? (
          <img src={imgSrc} alt={product.name} className="product-card-img" />
        ) : (
          <div className="product-card-specs-wrap">
            <SpecsIcon type={product.category} size={80} className="product-card-specs" />
            <div className="product-card-lens-flare" />
          </div>
        )}
        {product.isNew && <span className="product-card-badge">NEW</span>}
        <div className="product-card-overlay">
          <span>View Details</span>
        </div>
      </Link>
      <div className="product-card-body">
        <div className="product-card-meta">
          <span className="product-card-category">{product.brand || product.category}</span>
          <span className="product-card-price">&#8377;{formatPrice(product.price)}</span>
        </div>
        <Link to={`/product/${pid}`}>
          <h3 className="product-card-name">{product.name}</h3>
        </Link>
        <p className="product-card-tagline">{product.tagline}</p>
        <div className="product-card-actions">
          <button className="product-card-add" onClick={() => addItem(product)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="16" y2="12" />
            </svg>
            Add to Cart
          </button>
          <button className="product-card-3d" onClick={() => setShow3D(true)} title="View in 3D">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </button>
        </div>
      </div>

      {show3D && (
        <Suspense fallback={null}>
          <TryOn3D product={product} onClose={() => setShow3D(false)} />
        </Suspense>
      )}
    </div>
  )
}
