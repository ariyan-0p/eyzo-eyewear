import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useProducts } from '../context/ProductContext'
import { bannerApi } from '../utils/bannerApi'
import { getImageUrl } from '../utils/api'
import ShopByBrand from '../components/ShopByBrand'
import './About.css'

export default function About() {
  const { products } = useProducts()
  const [banners, setBanners] = useState([])

  // Pull live brand list straight from the catalog so the About page always matches the store
  const brands = useMemo(() => {
    const set = new Set()
    for (const p of products) {
      const b = (p.brand || '').trim()
      if (b) set.add(b)
    }
    return [...set].sort((a, b) => a.localeCompare(b))
  }, [products])

  // Reuse the homepage hero + spotlight images — same eyewear-themed photography
  useEffect(() => {
    Promise.all([
      bannerApi.list('hero').catch(() => []),
      bannerApi.list('brand-spotlight').catch(() => []),
      bannerApi.list('shop-the-look').catch(() => []),
    ]).then(([heroes, spots, looks]) => {
      setBanners([...(heroes || []), ...(spots || []), ...(looks || [])])
    })
  }, [])

  // Resolve image paths from banners we collected, fall back to product photos
  const productImgs = products
    .map((p) => (Array.isArray(p.images) && p.images[0]) || p.image)
    .filter(Boolean)

  const pickImg = (i) => {
    const b = banners[i]
    if (b && (b.imageDesktop || b.imageMobile)) return getImageUrl(b.imageDesktop || b.imageMobile)
    if (productImgs[i]) return getImageUrl(productImgs[i])
    return ''
  }

  const HERO_IMG = pickImg(0)
  const ATELIER_IMG = pickImg(1)
  const CRAFT_IMG = pickImg(2)
  const STUDIO_IMG = pickImg(3)

  const productCount = products.length
  const brandCount = brands.length

  return (
    <main className="about">

      {/* ===== Hero with image — reuses the homepage hero photography ===== */}
      <section
        className="about-hero"
        style={HERO_IMG ? { backgroundImage: `url(${HERO_IMG})` } : undefined}
      >
        <div className="about-hero-overlay" />
        <div className="container about-hero-content">
          <p className="about-eyebrow">The Maison</p>
          <h1 className="about-hero-title">
            A <em>House</em> Devoted to<br /> The Object of <em>Seeing</em>
          </h1>
          <p className="about-hero-sub">
            Eyzo is an atelier — not a marketplace. We curate the world&apos;s most enduring eyewear houses and present each piece with the reverence of a private commission.
          </p>
        </div>
      </section>

      {/* ===== Story (split image + text) ===== */}
      <section className="about-story section">
        <div className="container">
          <div className="about-story-grid">
            <div className="about-story-media">
              {ATELIER_IMG && <img src={ATELIER_IMG} alt="An Eyzo curation" />}
              <div className="about-story-media-caption">Vision, considered.</div>
            </div>
            <div className="about-story-text">
              <p className="about-eyebrow">Our Story</p>
              <h2 className="about-section-title">Founded on a <em>Single Conviction</em></h2>
              <p className="about-text">
                Eyzo began with one belief: that to wear a piece from a great eyewear house should feel like the privilege it is — not a transaction nervously placed with an unknown seller. We set out to build a place where the patron could discover the world&apos;s most enduring houses with the certainty afforded by their finest boutiques.
              </p>
              <p className="about-text">
                Today we work only with authorised distributors of the houses we carry. Each piece arrives in its original case, with its papers, and is reviewed by our atelier before it reaches your hand. Nothing is hurried; nothing is offered we would not wear ourselves.
              </p>
              <div className="about-signature">
                <span className="about-sig-line" />
                <span className="about-sig-text">The Atelier — Eyzo</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Houses we carry — same logo wall as the homepage ===== */}
      <div className="about-houses-block">
        <ShopByBrand />
      </div>

      {/* ===== Craft / Atelier section (image right) ===== */}
      <section className="about-craft section">
        <div className="container">
          <div className="about-story-grid about-story-grid--reverse">
            <div className="about-story-text">
              <p className="about-eyebrow">The Atelier</p>
              <h2 className="about-section-title">Held to the <em>Older Standard</em></h2>
              <p className="about-text">
                Every order passes through three pairs of hands at Eyzo. The first verifies authenticity — papers, serial, hinges, hallmarks. The second inspects the lens, the temples, the hinge tension. The third presents the piece in its case, ready for its patron.
              </p>
              <p className="about-text">
                It is slower than a fulfilment warehouse, by design. The piece you receive should never be the first time someone has looked closely at it.
              </p>
            </div>
            <div className="about-story-media">
              {CRAFT_IMG && <img src={CRAFT_IMG} alt="The Eyzo atelier" />}
              <div className="about-story-media-caption">By hand, in good light.</div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Values / Promise (the four pillars) ===== */}
      <section className="about-values section">
        <div className="container">
          <div className="about-values-header">
            <p className="about-eyebrow">Our Code</p>
            <h2 className="about-section-title">The <em>Eyzo</em> Promise</h2>
          </div>
          <div className="about-values-grid">
            <div className="about-value">
              <span className="about-value-num">I</span>
              <h3 className="about-value-title">Provenance, Assured</h3>
              <p className="about-value-desc">
                Each piece traceable to its house. Original packaging, documents, and a certificate sealed by our atelier accompany every order.
              </p>
            </div>
            <div className="about-value">
              <span className="about-value-num">II</span>
              <h3 className="about-value-title">Curation, Not Catalogue</h3>
              <p className="about-value-desc">
                We do not stock everything — only what merits our shelf. Every silhouette is chosen by hand and held to a single standard.
              </p>
            </div>
            <div className="about-value">
              <span className="about-value-num">III</span>
              <h3 className="about-value-title">The White-Glove Standard</h3>
              <p className="about-value-desc">
                From private consultation to graceful exchange, every patron is attended to as one would attend an old friend in a quiet room.
              </p>
            </div>
            <div className="about-value">
              <span className="about-value-num">IV</span>
              <h3 className="about-value-title">A Fair Tariff</h3>
              <p className="about-value-desc">
                Honest pricing. The luxury is in the object — never in an inflated tax upon the trust you have given us.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Stats — live numbers from the catalog ===== */}
      <section
        className="about-stats section"
        style={STUDIO_IMG ? { backgroundImage: `linear-gradient(rgba(10,10,10,0.86), rgba(10,10,10,0.92)), url(${STUDIO_IMG})` } : { background: '#0a0a0a' }}
      >
        <div className="container">
          <div className="about-stats-grid">
            <div className="about-stat">
              <span className="about-stat-value">{brandCount}+</span>
              <span className="about-stat-label">Heritage Houses</span>
            </div>
            <div className="about-stat">
              <span className="about-stat-value">{productCount}+</span>
              <span className="about-stat-label">Curated Silhouettes</span>
            </div>
            <div className="about-stat">
              <span className="about-stat-value">100%</span>
              <span className="about-stat-label">Authenticated by Hand</span>
            </div>
            <div className="about-stat">
              <span className="about-stat-value">14d</span>
              <span className="about-stat-label">Graceful Exchange</span>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="about-cta section">
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 className="about-section-title">Shall We <em>Begin?</em></h2>
          <p className="about-section-sub" style={{ margin: '0 auto 36px' }}>
            Step into the atelier and discover what awaits you.
          </p>
          <div className="about-cta-actions">
            <Link to="/shop" className="about-cta-btn about-cta-btn--primary">
              Enter the Collection
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
            <Link to="/brands" className="about-cta-btn about-cta-btn--outline">
              Explore the Houses
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
