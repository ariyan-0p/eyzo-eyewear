import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { bannerApi } from '../utils/bannerApi'
import { getImageUrl } from '../utils/api'
import SmartLink from './SmartLink'
import './HeroCarousel.css'

const AUTOPLAY_MS = 6000

export default function HeroCarousel() {
  const [slides, setSlides] = useState([])
  const [idx, setIdx] = useState(0)
  const [loading, setLoading] = useState(true)
  const timer = useRef(null)

  useEffect(() => {
    bannerApi.list('hero')
      .then((data) => {
        setSlides(data.sort((a, b) => (a.order || 0) - (b.order || 0)))
      })
      .catch(() => setSlides([]))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (slides.length <= 1) return
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setIdx((i) => (i + 1) % slides.length)
    }, AUTOPLAY_MS)
    return () => clearTimeout(timer.current)
  }, [idx, slides.length])

  const go = (i) => setIdx(((i % slides.length) + slides.length) % slides.length)

  if (loading) return <section className="hero-carousel hero-carousel--skeleton" />

  if (slides.length === 0) {
    return <FallbackHero />
  }

  const slide = slides[idx]

  return (
    <section className={`hero-carousel hero-carousel--${slide.theme || 'light'}`}>
      {slides.map((s, i) => {
        const dimg = getImageUrl(s.imageDesktop)
        const mimg = getImageUrl(s.imageMobile || s.imageDesktop)
        const isVideo = s.videoUrl && (/\.(mp4|webm|mov)$/i.test(s.videoUrl) || s.videoUrl.startsWith('/uploads/'))
        return (
          <div key={s._id} className={`hero-slide ${i === idx ? 'active' : ''}`} aria-hidden={i !== idx}>
            {isVideo ? (
              <video
                className="hero-slide-image"
                autoPlay
                muted
                loop
                playsInline
                webkit-playsinline="true"
                disableRemotePlayback
                preload="auto"
                poster={dimg}
                ref={(el) => { if (el) { el.muted = true } }}
              >
                <source src={getImageUrl(s.videoUrl)} type="video/mp4" />
              </video>
            ) : (
              <picture className="hero-slide-image">
                {mimg && <source media="(max-width: 768px)" srcSet={mimg} />}
                {dimg && <img src={dimg} alt={s.title || 'Banner'} loading={i === 0 ? 'eager' : 'lazy'} />}
              </picture>
            )}
            <div className={`hero-slide-overlay hero-slide-overlay--${s.align || 'left'}`}>
              <div className="hero-slide-text">
                {s.eyebrow && <span className="hero-slide-eyebrow">{s.eyebrow}</span>}
                {s.title && <h1 className="hero-slide-title" dangerouslySetInnerHTML={{ __html: s.title }} />}
                {s.subtitle && <p className="hero-slide-sub">{s.subtitle}</p>}
                {s.ctaLabel && (
                  <SmartLink to={s.ctaLink} className="hero-slide-cta">
                    {s.ctaLabel}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </SmartLink>
                )}
              </div>
            </div>
          </div>
        )
      })}

      {slides.length > 1 && (
        <>
          <button className="hero-carousel-nav hero-carousel-nav--prev" onClick={() => go(idx - 1)} aria-label="Previous slide">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><polyline points="15 18 9 12 15 6" /></svg>
          </button>
          <button className="hero-carousel-nav hero-carousel-nav--next" onClick={() => go(idx + 1)} aria-label="Next slide">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><polyline points="9 18 15 12 9 6" /></svg>
          </button>
          <div className="hero-carousel-dots">
            {slides.map((_, i) => (
              <button
                key={i}
                className={`hero-carousel-dot ${i === idx ? 'active' : ''}`}
                onClick={() => go(i)}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}

// When the CMS has no hero banners yet, fall back to the old Hero so the page isn't empty.
function FallbackHero() {
  return (
    <section className="hero-carousel hero-carousel--empty">
      <div className="hero-carousel-empty-inner container">
        <span className="hero-slide-eyebrow">The Maison</span>
        <h1 className="hero-slide-title">The Atelier <em>of Eyewear</em></h1>
        <p className="hero-slide-sub">
          Set up your hero banners from the admin panel &mdash; this placeholder will disappear as soon as you add one.
        </p>
        <Link to="/shop" className="hero-slide-cta">
          Discover the Collection
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        </Link>
      </div>
    </section>
  )
}
