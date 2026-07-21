import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useProducts } from '../context/ProductContext'
import { useCart } from '../context/CartContext'
import { SpecsIcon } from '../components/SpecsIcon'
import { formatPrice } from '../utils/formatPrice'
import { useSiteSale } from '../context/SiteSaleContext'
import { useCompare } from '../context/CompareContext'
import { computePrice } from '../utils/pricing'
import ProductCard from '../components/ProductCard'
import TryOnPanel from '../components/TryOnPanel'
import { LENS_TINTS } from '../utils/lensTints'
import { getImageUrl } from '../utils/api'
import { isVideoUrl } from '../utils/mediaType'
import './ProductDetail.css'

export default function ProductDetail() {
  const { id } = useParams()
  const { products } = useProducts()
  const product = products.find(p => String(p._id || p.id) === String(id))
  const { addItem } = useCart()
  const { siteSale } = useSiteSale()
  const { toggleCompare, isInCompare, canAddMore } = useCompare()
  const inCompare = product ? isInCompare(product) : false
  const pdpPrice = product ? computePrice(product, siteSale) : { effective: 0, base: 0, discountPct: 0, source: 'none' }
  const [shareStatus, setShareStatus] = useState('')
  const [activeImage, setActiveImage] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lensMode, setLensMode] = useState('solid') // 'solid' | 'gradient'
  const [tint, setTint] = useState(LENS_TINTS[0])
  const [customHex, setCustomHex] = useState('#3aa0ff')
  const [gradTop, setGradTop] = useState('#1a1a1a')      // colour at the top of the lens
  const [gradBottom, setGradBottom] = useState('#2f6f4a') // fades into this at the bottom

  const isGradient = lensMode === 'gradient'
  const solidColor = tint.key === 'custom' ? customHex : (tint.rgb ? `rgb(${tint.rgb.join(',')})` : null)
  const tintLabel = isGradient
    ? `Gradient (top ${gradTop} → bottom ${gradBottom})`
    : (tint.key === 'none' ? null : (tint.key === 'custom' ? `Custom (${customHex})` : tint.label))
  const lensCaption = isGradient ? 'Gradient lens' : (tintLabel || 'Default lenses')
  // What gets saved to the cart/order (null = default lenses)
  const cartTint = tintLabel == null ? null : {
    name: tintLabel,
    key: isGradient ? 'gradient' : tint.key,
    swatch: isGradient ? `linear-gradient(to bottom, ${gradTop}, ${gradBottom})` : (tint.key === 'custom' ? customHex : tint.swatch),
  }
  const touchStartX = useRef(null)
  const touchStartY = useRef(null)
  const galleryLen = product ? ((Array.isArray(product.images) && product.images.length) ? product.images.length : (product.image ? 1 : 0)) : 0

  const onLightboxTouchStart = (e) => {
    const t = e.touches[0]
    touchStartX.current = t.clientX
    touchStartY.current = t.clientY
  }
  const onLightboxTouchEnd = (e) => {
    if (touchStartX.current == null) return
    const t = e.changedTouches[0]
    const dx = t.clientX - touchStartX.current
    const dy = t.clientY - touchStartY.current
    touchStartX.current = null
    touchStartY.current = null
    // Ignore if mostly vertical (likely a scroll attempt) or below threshold
    if (Math.abs(dx) < 50 || Math.abs(dy) > Math.abs(dx)) return
    if (galleryLen < 2) return
    if (dx < 0) setActiveImage((i) => (i + 1) % galleryLen)
    else setActiveImage((i) => (i - 1 + galleryLen) % galleryLen)
  }

  // Lightbox keyboard nav + body-scroll lock
  useEffect(() => {
    if (!lightboxOpen) return
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false)
      if (!product) return
      const len = (Array.isArray(product.images) && product.images.length) ? product.images.length : (product.image ? 1 : 0)
      if (len < 2) return
      if (e.key === 'ArrowRight') setActiveImage((i) => (i + 1) % len)
      if (e.key === 'ArrowLeft') setActiveImage((i) => (i - 1 + len) % len)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [lightboxOpen, product])

  const handleShare = async () => {
    if (!product) return
    const url = window.location.href
    const shareData = {
      title: `${product.name} — Eyzo`,
      text: `${product.name}${product.tagline ? ' — ' + product.tagline : ''}`,
      url,
    }
    try {
      if (navigator.share && navigator.canShare?.(shareData)) {
        await navigator.share(shareData)
        return
      }
    } catch (err) {
      if (err?.name === 'AbortError') return
    }
    try {
      await navigator.clipboard.writeText(url)
      setShareStatus('Link copied')
    } catch {
      setShareStatus('Copy failed — long-press the URL')
    }
    setTimeout(() => setShareStatus(''), 2000)
  }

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
  const gallery = (Array.isArray(product.images) && product.images.length)
    ? product.images
    : (product.image ? [product.image] : [])
  const imgSrc = getImageUrl(gallery[activeImage] || gallery[0])
  const activeIsVideo = isVideoUrl(gallery[activeImage] || gallery[0])

  // Normalise array-or-string fields
  const arrField = (val) => Array.isArray(val) ? val : (val ? [val] : [])
  const categories = arrField(product.category)
  const genders = arrField(product.gender)
  const shapes = arrField(product.shape)
  const materials = arrField(product.materials)
  const frameTypes = arrField(product.frameType)
  const lensTypes = arrField(product.lensType)
  // Back-compat: if a product only has legacy `colors`, treat as frameColors
  const frameColors = arrField(product.frameColors).length
    ? arrField(product.frameColors)
    : arrField(product.colors)
  const lensColors = arrField(product.lensColors)
  const labelLine = product.brand || categories[0] || ''
  const cap = (s) => s ? s[0].toUpperCase() + s.slice(1).replace(/-/g, ' ') : ''

  // Related: any product sharing at least one category
  const related = products.filter(p => {
    if ((p._id || p.id) === pid) return false
    const pc = arrField(p.category)
    return pc.some(c => categories.includes(c))
  }).slice(0, 3)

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
            <div className="pdp-gallery">
              {gallery.length > 1 && (
                <div className="pdp-thumbs">
                  {gallery.map((src, i) => {
                    const thumbIsVideo = isVideoUrl(src)
                    return (
                      <button
                        key={`top-${i}`}
                        type="button"
                        className={`pdp-thumb ${i === activeImage ? 'active' : ''}`}
                        onClick={() => setActiveImage(i)}
                        onMouseEnter={() => setActiveImage(i)}
                        aria-label={`View ${thumbIsVideo ? 'video' : 'photo'} ${i + 1}`}
                      >
                        {thumbIsVideo ? (
                          <>
                            <video src={getImageUrl(src)} muted playsInline preload="metadata" />
                            <span className="pdp-thumb-play" aria-hidden="true">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3" /></svg>
                            </span>
                          </>
                        ) : (
                          <img src={getImageUrl(src)} alt="" />
                        )}
                      </button>
                    )
                  })}
                </div>
              )}
              <button
                type="button"
                className="pdp-image"
                onClick={() => imgSrc && setLightboxOpen(true)}
                aria-label="Open photo in full screen"
              >
                {imgSrc && activeIsVideo ? (
                  <video
                    src={imgSrc}
                    className="pdp-image-photo"
                    autoPlay
                    loop
                    muted
                    playsInline
                    controls
                    preload="auto"
                  />
                ) : imgSrc ? (
                  <img src={imgSrc} alt={product.name} className="pdp-image-photo" />
                ) : (
                  <div className="pdp-specs-wrap">
                    <SpecsIcon type={product.category} size={140} className="pdp-specs-svg" />
                    <div className="pdp-lens-glow pdp-lens-glow--l" />
                    <div className="pdp-lens-glow pdp-lens-glow--r" />
                    <div className="pdp-shimmer" />
                  </div>
                )}
                {product.isNew && product.inStock !== false && <span className="pdp-badge">New Arrival</span>}
                {product.inStock === false && <span className="pdp-badge pdp-badge--oos">Available on Request</span>}
                {imgSrc && (
                  <span className="pdp-image-zoom-hint" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="15 3 21 3 21 9" />
                      <polyline points="9 21 3 21 3 15" />
                      <line x1="21" y1="3" x2="14" y2="10" />
                      <line x1="3" y1="21" x2="10" y2="14" />
                    </svg>
                  </span>
                )}
              </button>

              {gallery.length > 1 && (
                <div className="pdp-dots" role="tablist" aria-label="Photo selector">
                  {gallery.map((_, i) => (
                    <button
                      key={`dot-${i}`}
                      type="button"
                      role="tab"
                      aria-selected={i === activeImage}
                      aria-label={`Photo ${i + 1}`}
                      className={`pdp-dot ${i === activeImage ? 'active' : ''}`}
                      onClick={() => setActiveImage(i)}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="pdp-info">
              <div className="pdp-info-top">
                <span className="pdp-category">{labelLine}</span>
              </div>
              <h1 className="pdp-name">{product.name}</h1>
              {product.modelNumber && (
                <span className="pdp-model">Model {product.modelNumber}</span>
              )}

              <div className="pdp-price-row pdp-price-row--top">
                {pdpPrice.discountPct > 0 ? (
                  <>
                    <span className="pdp-price">&#8377;{formatPrice(pdpPrice.effective)}</span>
                    <span className="pdp-price-old">&#8377;{formatPrice(pdpPrice.base)}</span>
                    <span className="pdp-price-save">Save {pdpPrice.discountPct}%</span>
                  </>
                ) : (
                  <span className="pdp-price">&#8377;{formatPrice(pdpPrice.effective)}</span>
                )}
              </div>

              <section className="pdp-lens">
                <div className="pdp-lens-head">
                  <span className="pdp-lens-title">Lens Colour</span>
                  <span className="pdp-lens-sub">Choose a lens colour or a two-tone gradient — or keep the default.</span>
                </div>

                <div className="pdp-lens-body">
                  <div className="pdp-lens-preview" aria-hidden="true">
                    <svg viewBox="0 0 220 118" width="200" className="pdp-lens-svg">
                      <defs>
                        {/* Smooth graduated tint: strong at the top, fading translucent toward the bottom — like real gradient sunglasses */}
                        <linearGradient id="lensGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={gradTop} stopOpacity="0.95" />
                          <stop offset="50%" stopColor={gradTop} stopOpacity="0.7" />
                          <stop offset="100%" stopColor={gradBottom} stopOpacity="0.35" />
                        </linearGradient>
                        <linearGradient id="lensSolid" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={solidColor || '#8895a5'} stopOpacity="0.9" />
                          <stop offset="100%" stopColor={solidColor || '#8895a5'} stopOpacity="0.42" />
                        </linearGradient>
                        <linearGradient id="lensClear" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#dae6f0" stopOpacity="0.65" />
                          <stop offset="100%" stopColor="#c2d2e0" stopOpacity="0.25" />
                        </linearGradient>
                        <linearGradient id="frameGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#f3f3f3" />
                          <stop offset="48%" stopColor="#9fa3a8" />
                          <stop offset="100%" stopColor="#d7d9dc" />
                        </linearGradient>
                        <clipPath id="lensL"><rect x="16" y="24" width="82" height="66" rx="24" /></clipPath>
                        <clipPath id="lensR"><rect x="122" y="24" width="82" height="66" rx="24" /></clipPath>
                      </defs>

                      {/* temples + bridge (metallic frame) */}
                      <g fill="none" stroke="url(#frameGrad)" strokeWidth="4" strokeLinecap="round">
                        <path d="M16 40 L2 30" />
                        <path d="M204 40 L218 30" />
                        <path d="M98 40 q12 -12 24 0" />
                      </g>

                      {/* left lens: clear glass base → tint → subtle highlight streak */}
                      <g clipPath="url(#lensL)">
                        <rect x="16" y="24" width="82" height="66" fill="url(#lensClear)" />
                        <rect x="16" y="24" width="82" height="66" fill={isGradient ? 'url(#lensGrad)' : (tint.key === 'none' ? 'none' : 'url(#lensSolid)')} />
                        <path d="M22 26 L40 26 L28 60 L20 60 Z" fill="rgba(255,255,255,0.18)" />
                      </g>
                      <rect x="16" y="24" width="82" height="66" rx="24" fill="none" stroke="url(#frameGrad)" strokeWidth="4" />

                      {/* right lens */}
                      <g clipPath="url(#lensR)">
                        <rect x="122" y="24" width="82" height="66" fill="url(#lensClear)" />
                        <rect x="122" y="24" width="82" height="66" fill={isGradient ? 'url(#lensGrad)' : (tint.key === 'none' ? 'none' : 'url(#lensSolid)')} />
                        <path d="M128 26 L146 26 L134 60 L126 60 Z" fill="rgba(255,255,255,0.18)" />
                      </g>
                      <rect x="122" y="24" width="82" height="66" rx="26" fill="none" stroke="url(#frameGrad)" strokeWidth="4" />
                    </svg>
                    <span className="pdp-lens-caption">{lensCaption}</span>
                  </div>

                  <div className="pdp-lens-choose">
                    <div className="pdp-lens-modes">
                      <button type="button" className={`pdp-lens-mode ${!isGradient ? 'active' : ''}`} onClick={() => setLensMode('solid')}>Solid</button>
                      <button type="button" className={`pdp-lens-mode ${isGradient ? 'active' : ''}`} onClick={() => setLensMode('gradient')}>Gradient</button>
                    </div>

                    {!isGradient ? (
                      <div className="pdp-lens-swatches">
                        {LENS_TINTS.map((t) => (
                          <button
                            key={t.key}
                            type="button"
                            className={`pdp-lens-swatch ${tint.key === t.key ? 'active' : ''} ${t.key === 'none' ? 'is-none' : ''}`}
                            style={t.key !== 'none' ? { background: t.swatch } : undefined}
                            onClick={() => setTint(t)}
                            title={t.key === 'none' ? 'Default' : t.label}
                            aria-label={t.key === 'none' ? 'Default lenses' : `Lens colour: ${t.label}`}
                            aria-pressed={tint.key === t.key}
                          >
                            {t.key === 'none' && (
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                                <circle cx="12" cy="12" r="9" /><line x1="6" y1="18" x2="18" y2="6" />
                              </svg>
                            )}
                          </button>
                        ))}
                        <label
                          className={`pdp-lens-swatch pdp-lens-swatch--custom ${tint.key === 'custom' ? 'active' : ''}`}
                          style={{ background: customHex }}
                          title="Custom colour"
                          aria-label="Choose a custom lens colour"
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="13.5" cy="6.5" r="1" /><circle cx="17.5" cy="10.5" r="1" />
                            <circle cx="8.5" cy="7.5" r="1" /><circle cx="6.5" cy="12.5" r="1" />
                            <path d="M12 2a10 10 0 0 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.2 0-.9.7-1.5 1.5-1.5H16a5 5 0 0 0 5-5c0-4.4-4-8-9-8z" />
                          </svg>
                          <input type="color" value={customHex} onChange={(e) => { setCustomHex(e.target.value); setTint({ key: 'custom', label: 'Custom', swatch: e.target.value }) }} aria-label="Custom lens colour picker" />
                        </label>
                      </div>
                    ) : (
                      <div className="pdp-lens-grad">
                        <label className="pdp-lens-grad-field">
                          <span>Top</span>
                          <span className="pdp-lens-grad-swatch" style={{ background: gradTop }}>
                            <input type="color" value={gradTop} onChange={(e) => setGradTop(e.target.value)} aria-label="Gradient colour at top of lens" />
                          </span>
                        </label>
                        <span className="pdp-lens-grad-arrow">↓</span>
                        <label className="pdp-lens-grad-field">
                          <span>Bottom</span>
                          <span className="pdp-lens-grad-swatch" style={{ background: gradBottom }}>
                            <input type="color" value={gradBottom} onChange={(e) => setGradBottom(e.target.value)} aria-label="Gradient colour at bottom of lens" />
                          </span>
                        </label>
                        <span className="pdp-lens-grad-note">Fades top → bottom, like graduated sunglasses.</span>
                      </div>
                    )}

                    <span className="pdp-lens-hint">The chosen finish is noted on your order; final tint confirmed by our team.</span>
                  </div>
                </div>
              </section>

              <div className="pdp-actions">
                {product.inStock === false ? (
                  <a
                    className="btn-primary pdp-add pdp-add--request"
                    href={`https://wa.me/919885370770?text=${encodeURIComponent(`Hello EYZO, I'd like to enquire about availability of ${product.brand || ''} ${product.name || ''}${product.modelNumber ? ' (' + product.modelNumber + ')' : ''}.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <svg width="18" height="18" viewBox="0 0 32 32" fill="currentColor"><path d="M27 16c0-6.075-4.925-11-11-11S5 9.925 5 16c0 1.957.508 3.802 1.4 5.404L5 27l5.704-1.392A10.954 10.954 0 0 0 16 27c6.075 0 11-4.925 11-11zm-2 0c0 4.968-4.032 9-9 9-1.7 0-3.298-.473-4.66-1.297l-3.34.82.835-3.275A8.954 8.954 0 0 1 7 16c0-4.968 4.032-9 9-9s9 4.032 9 9z" /><path d="M19.11 17.205c-.372 0-1.088 1.39-1.518 1.39a.63.63 0 0 1-.315-.1c-.802-.402-1.504-.817-2.163-1.4-.545-.484-1.146-1.205-1.46-1.854-.046-.094-.07-.176-.07-.255 0-.213.279-.466.467-.6.184-.135.366-.225.473-.428.043-.083.07-.158.07-.252 0-.094-.062-.196-.124-.32-.183-.367-.366-.733-.55-1.1l-.07-.142c-.062-.124-.124-.196-.236-.32-.08-.094-.16-.196-.244-.196h-.78c-.124 0-.366.018-.55.18a3.18 3.18 0 0 0-.94 2.367c0 1.4.95 2.778 1.087 2.961 1.504 1.985 3.005 3.487 5.054 4.236.366.124.71.198 1.087.235.366.05.762 0 1.087-.075.314-.075.95-.388 1.087-.764.124-.34.124-.633.087-.764-.043-.124-.166-.196-.349-.292z" /></svg>
                    Available on Request
                  </a>
                ) : (
                  <button className="btn-primary pdp-add" onClick={() => addItem({ ...product, tint: cartTint })}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="9" cy="21" r="1" />
                      <circle cx="20" cy="21" r="1" />
                      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                    </svg>
                    Add to Cart &mdash; &#8377;{formatPrice(pdpPrice.effective)}
                  </button>
                )}

                <div className="pdp-actions-secondary">
                  <button
                    type="button"
                    className={`pdp-secondary-btn ${inCompare ? 'is-active' : ''}`}
                    onClick={() => toggleCompare(product)}
                    disabled={!inCompare && !canAddMore}
                    title={inCompare ? 'Remove from compare' : (canAddMore ? 'Add to compare' : 'Compare list is full (4 max)')}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 6h13" />
                      <path d="M3 12h9" />
                      <path d="M3 18h7" />
                      <polyline points="17 8 21 12 17 16" />
                    </svg>
                    <span>{inCompare ? 'Added to Compare' : 'Compare'}</span>
                  </button>

                  <button type="button" className="pdp-secondary-btn" onClick={handleShare}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="18" cy="5" r="3" />
                      <circle cx="6" cy="12" r="3" />
                      <circle cx="18" cy="19" r="3" />
                      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                    </svg>
                    <span>{shareStatus || 'Share'}</span>
                  </button>
                </div>
              </div>

              <TryOnPanel product={product} />

              {(categories.length > 0 || genders.length > 0 || shapes.length > 0 || materials.length > 0 || frameTypes.length > 0 || lensTypes.length > 0) && (
                <div className="pdp-tags">
                  {categories.map((c) => (
                    <Link key={`c-${c}`} to={`/shop?category=${c}`} className="pdp-tag pdp-tag--category">
                      {cap(c)}
                    </Link>
                  ))}
                  {genders.filter(g => g !== 'unisex').map((g) => (
                    <Link key={`g-${g}`} to={`/shop?gender=${g}`} className="pdp-tag pdp-tag--gender">
                      {cap(g)}
                    </Link>
                  ))}
                  {shapes.map((s) => (
                    <Link key={`s-${s}`} to={`/shop?shape=${s}`} className="pdp-tag pdp-tag--shape">
                      {cap(s)}
                    </Link>
                  ))}
                  {frameTypes.map((f) => (
                    <Link key={`ft-${f}`} to={`/shop?frameType=${f}`} className="pdp-tag pdp-tag--shape">
                      {cap(f)}
                    </Link>
                  ))}
                  {lensTypes.map((l) => (
                    <Link key={`lt-${l}`} to={`/shop?lensType=${l}`} className="pdp-tag pdp-tag--shape">
                      {cap(l)}
                    </Link>
                  ))}
                  {materials.map((m) => (
                    <Link key={`m-${m}`} to={`/shop?material=${m}`} className="pdp-tag pdp-tag--material">
                      {cap(m)}
                    </Link>
                  ))}
                </div>
              )}

              {(frameColors.length > 0 || lensColors.length > 0) && (
                <div className="pdp-color-groups">
                  {frameColors.length > 0 && (
                    <div className="pdp-color-group">
                      <span className="pdp-color-group-label">Frame Colour</span>
                      <div className="pdp-tags">
                        {frameColors.map((col) => (
                          <Link key={`fc-${col}`} to={`/shop?frameColor=${encodeURIComponent(col)}`} className="pdp-tag pdp-tag--color">
                            <span className="pdp-tag-swatch" data-color={col} />
                            {cap(col)}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                  {lensColors.length > 0 && (
                    <div className="pdp-color-group">
                      <span className="pdp-color-group-label">Lens Colour</span>
                      <div className="pdp-tags">
                        {lensColors.map((col) => (
                          <Link key={`lc-${col}`} to={`/shop?lensColor=${encodeURIComponent(col)}`} className="pdp-tag pdp-tag--color">
                            <span className="pdp-tag-swatch" data-color={col} />
                            {cap(col)}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <p className="pdp-tagline">{product.tagline}</p>
              <span className="pdp-price-note pdp-price-note--solo">White-glove delivery across India</span>

              <p className="pdp-description">{product.description}</p>

              <div className="pdp-features">
                <h4 className="pdp-features-label">The Detail</h4>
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
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="pdp-related section">
          <div className="container">
            <h2 className="section-title">You May Also <em>Appreciate</em></h2>
            <div className="pdp-related-grid">
              {related.map(p => (
                <ProductCard key={p._id || p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {lightboxOpen && imgSrc && (
        <div
          className="pdp-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onClick={(e) => e.target === e.currentTarget && setLightboxOpen(false)}
          onTouchStart={onLightboxTouchStart}
          onTouchEnd={onLightboxTouchEnd}
        >
          <button
            type="button"
            className="pdp-lightbox-close"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>

          {gallery.length > 1 && (
            <button
              type="button"
              className="pdp-lightbox-nav pdp-lightbox-nav--prev"
              onClick={() => setActiveImage((i) => (i - 1 + gallery.length) % gallery.length)}
              aria-label="Previous photo"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
          )}

          {activeIsVideo
            ? <video src={imgSrc} className="pdp-lightbox-img" controls autoPlay playsInline />
            : <img src={imgSrc} alt={product.name} className="pdp-lightbox-img" />
          }

          {gallery.length > 1 && (
            <button
              type="button"
              className="pdp-lightbox-nav pdp-lightbox-nav--next"
              onClick={() => setActiveImage((i) => (i + 1) % gallery.length)}
              aria-label="Next photo"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          )}

          {gallery.length > 1 && (
            <div className="pdp-lightbox-counter">{activeImage + 1} / {gallery.length}</div>
          )}
        </div>
      )}

    </main>
  )
}
