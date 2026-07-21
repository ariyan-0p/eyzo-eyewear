import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useSiteSale } from '../context/SiteSaleContext'
import { useCompare } from '../context/CompareContext'
import { useWishlist } from '../context/WishlistContext'
import { computePrice } from '../utils/pricing'
import { SpecsIcon } from './SpecsIcon'
import { formatPrice } from '../utils/formatPrice'
import { getImageUrl } from '../utils/api'
import { isVideoUrl } from '../utils/mediaType'
import './ProductCard.css'

export default function ProductCard({ product }) {
  const { addItem } = useCart()
  const { siteSale } = useSiteSale()
  const { toggleCompare, isInCompare, canAddMore } = useCompare()
  const inCompare = isInCompare(product)
  const { toggleWishlist, isWishlisted } = useWishlist()
  const wished = isWishlisted(product)
  const [shareLabel, setShareLabel] = useState('')
  const { effective, base, discountPct, markupPct, source } = computePrice(product, siteSale)
  const hasDiscount = discountPct > 0 // per-product OR sitewide discount
  const isMarkedUp = markupPct > 0    // sitewide markup (no badge, no strikethrough)
  const pid = product._id || product.id
  const gallery = (Array.isArray(product.images) && product.images.length)
    ? product.images
    : (product.image ? [product.image] : [])
  // Cards always show images — skip videos. Find the first two non-video entries.
  const stillGallery = gallery.filter((g) => !isVideoUrl(g))
  const firstSrc = getImageUrl(stillGallery[0])
  const secondSrc = getImageUrl(stillGallery[1]) // shown on hover when available
  const hasVideo = gallery.some((g) => isVideoUrl(g))

  // Render brand if present, else first category (array or string)
  const labelLine = product.brand
    || (Array.isArray(product.category) ? product.category[0] : product.category)
    || ''

  const handleShare = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    const url = `${window.location.origin}/product/${pid}`
    const shareData = { title: product.name || 'Eyzo', text: product.brand || '', url }
    try {
      if (navigator.share) { await navigator.share(shareData); return }
    } catch { /* fall through to clipboard */ }
    try {
      await navigator.clipboard.writeText(url)
      setShareLabel('Copied')
    } catch {
      setShareLabel('Copy failed')
    }
    setTimeout(() => setShareLabel(''), 1500)
  }

  return (
    <div className="product-card">
      <Link to={`/product/${pid}`} className="product-card-image" aria-label={`View ${product.name}`}>
        {firstSrc ? (
          <>
            <img src={firstSrc} alt={product.name} className="product-card-img product-card-img--front" />
            {secondSrc && (
              <img src={secondSrc} alt="" aria-hidden="true" className="product-card-img product-card-img--back" />
            )}
          </>
        ) : (
          <div className="product-card-specs-wrap">
            <SpecsIcon type={product.category} size={80} className="product-card-specs" />
            <div className="product-card-lens-flare" />
          </div>
        )}
        {product.isNew && product.inStock !== false && !hasDiscount && <span className="product-card-badge">NEW</span>}
        {hasDiscount && product.inStock !== false && (
          <span className="product-card-badge product-card-badge--sale">
            &minus;{discountPct}%
          </span>
        )}
        {product.inStock === false && (
          <span className="product-card-badge product-card-badge--oos">ON REQUEST</span>
        )}
        {hasVideo && (
          <span className="product-card-video-tag" aria-label="Includes video">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3" /></svg>
          </span>
        )}
        <button
          type="button"
          className={`product-card-wish ${wished ? 'is-active' : ''}`}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWishlist(product) }}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          title={wished ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill={wished ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>
      </Link>
      <div className="product-card-body">
        <div className="product-card-meta">
          <span className="product-card-category">{labelLine}</span>
          {hasDiscount ? (
            <span className="product-card-price">
              <span className="product-card-price-old">&#8377;{formatPrice(base)}</span>
              &#8377;{formatPrice(effective)}
            </span>
          ) : (
            <span className="product-card-price">&#8377;{formatPrice(effective)}</span>
          )}
        </div>
        <Link to={`/product/${pid}`}>
          <h3 className="product-card-name">{product.name}</h3>
        </Link>
        <p className="product-card-tagline">{product.tagline}</p>
        <div className="product-card-actions">
          <button className="product-card-add" onClick={() => addItem(product)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="16" y2="12" />
            </svg>
            Add to Cart
          </button>
          <button
            type="button"
            className={`product-card-text-btn ${inCompare ? 'is-active' : ''}`}
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleCompare(product) }}
            disabled={!inCompare && !canAddMore}
            aria-label={inCompare ? 'Remove from compare' : 'Add to compare'}
            title={inCompare ? 'Remove from compare' : (canAddMore ? 'Compare' : 'Compare list full (4 max)')}
          >
            {inCompare ? 'Added' : 'Compare'}
          </button>
          <button
            type="button"
            className="product-card-text-btn product-card-text-btn--share"
            onClick={handleShare}
            aria-label="Share product"
            title={shareLabel || 'Share'}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            <span>{shareLabel || 'Share'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
