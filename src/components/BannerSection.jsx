import { useState, useEffect } from 'react'
import { bannerApi } from '../utils/bannerApi'
import { getImageUrl } from '../utils/api'
import SmartLink from './SmartLink'
import './BannerSection.css'

/**
 * Renders banners for a single placement, laid out per placement type.
 * - 'mid-promo'        → 2-up grid of half-width cards
 * - 'brand-spotlight'  → full-width strip, image left / text right, alternating
 * - 'shop-the-look'    → wide hero-style banner (single)
 * - 'video-block'      → background video with overlay text
 */
export default function BannerSection({ placement }) {
  const [banners, setBanners] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    bannerApi.list(placement)
      .then((d) => setBanners(d.sort((a, b) => (a.order || 0) - (b.order || 0))))
      .catch(() => setBanners([]))
      .finally(() => setLoading(false))
  }, [placement])

  if (loading) return null
  if (banners.length === 0) return null // nothing to show; silent

  if (placement === 'mid-promo') return <MidPromo banners={banners} />
  if (placement === 'brand-spotlight') return <BrandSpotlight banners={banners} />
  if (placement === 'shop-the-look') return <ShopTheLook banners={banners} />
  if (placement === 'video-block') return <VideoBlock banners={banners} />
  return null
}

// True when the banner points at an uploaded/hosted video file (not a YouTube link).
function isVideoFile(url) {
  if (!url) return false
  return /\.(mp4|webm|mov)$/i.test(url) || url.startsWith('/uploads/')
}

// Renders a banner's visual: an autoplaying muted video when one is uploaded,
// otherwise the responsive image. Shared by every non-video-block placement so
// any homepage banner can be a photo OR a video.
function BannerMedia({ banner, className, eager = false }) {
  if (isVideoFile(banner.videoUrl)) {
    return (
      <video
        className={className}
        autoPlay
        muted
        loop
        playsInline
        webkit-playsinline="true"
        disableRemotePlayback
        preload="auto"
        poster={getImageUrl(banner.imageDesktop)}
        ref={(el) => { if (el) { el.muted = true } }}
      >
        <source src={getImageUrl(banner.videoUrl)} type="video/mp4" />
      </video>
    )
  }
  if (!banner.imageDesktop) return null
  return (
    <picture className={className}>
      {banner.imageMobile && <source media="(max-width: 768px)" srcSet={getImageUrl(banner.imageMobile)} />}
      <img src={getImageUrl(banner.imageDesktop)} alt={banner.title || ''} loading={eager ? 'eager' : 'lazy'} />
    </picture>
  )
}

function CTA({ banner }) {
  if (!banner.ctaLabel) return null
  return (
    <SmartLink to={banner.ctaLink} className="banner-cta">
      {banner.ctaLabel}
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <line x1="5" y1="12" x2="19" y2="12" />
        <polyline points="12 5 19 12 12 19" />
      </svg>
    </SmartLink>
  )
}

function MidPromo({ banners }) {
  return (
    <section className="bs-midpromo">
      <div className="container">
        <div className="bs-midpromo-grid">
          {banners.slice(0, 4).map((b) => (
            <SmartLink key={b._id} to={b.ctaLink} fallback="/shop" className={`bs-midpromo-card bs-text--${b.theme || 'light'} bs-align--${b.align || 'left'}`}>
              <BannerMedia banner={b} />
              <div className="bs-midpromo-text">
                {b.eyebrow && <span className="bs-eyebrow">{b.eyebrow}</span>}
                {b.title && <h3 className="bs-title" dangerouslySetInnerHTML={{ __html: b.title }} />}
                {b.subtitle && <p className="bs-sub">{b.subtitle}</p>}
                {b.ctaLabel && <span className="bs-cta-inline">{b.ctaLabel} &rarr;</span>}
              </div>
            </SmartLink>
          ))}
        </div>
      </div>
    </section>
  )
}

function BrandSpotlight({ banners }) {
  return (
    <section className="bs-spotlight">
      {banners.map((b, i) => (
        <div
          key={b._id}
          className={`bs-spotlight-row ${i % 2 === 1 ? 'reversed' : ''} bs-text--${b.theme || 'dark'}`}
        >
          <div className="bs-spotlight-image">
            <BannerMedia banner={b} />
          </div>
          <div className="bs-spotlight-body">
            {b.eyebrow && <span className="bs-eyebrow">{b.eyebrow}</span>}
            {b.title && <h2 className="bs-spotlight-title" dangerouslySetInnerHTML={{ __html: b.title }} />}
            {b.subtitle && <p className="bs-sub">{b.subtitle}</p>}
            <CTA banner={b} />
          </div>
        </div>
      ))}
    </section>
  )
}

function ShopTheLook({ banners }) {
  const b = banners[0]
  return (
    <section className={`bs-shopthelook bs-text--${b.theme || 'light'}`}>
      <div className="bs-shopthelook-inner">
        <BannerMedia banner={b} className="bs-shopthelook-image" />
        <div className={`bs-shopthelook-overlay bs-align--${b.align || 'center'}`}>
          <div className="bs-shopthelook-text">
            {b.eyebrow && <span className="bs-eyebrow">{b.eyebrow}</span>}
            {b.title && <h2 className="bs-spotlight-title" dangerouslySetInnerHTML={{ __html: b.title }} />}
            {b.subtitle && <p className="bs-sub">{b.subtitle}</p>}
            <CTA banner={b} />
          </div>
        </div>
      </div>
    </section>
  )
}

function VideoBlock({ banners }) {
  const b = banners[0]
  const isFile = b.videoUrl && (b.videoUrl.endsWith('.mp4') || b.videoUrl.endsWith('.webm') || b.videoUrl.startsWith('/uploads/'))
  const isYouTube = b.videoUrl && (b.videoUrl.includes('youtube.com') || b.videoUrl.includes('youtu.be'))

  let embedUrl = ''
  if (isYouTube) {
    const id = b.videoUrl.split(/[/?=&]/).find((s) => s.length === 11)
    embedUrl = id ? `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&modestbranding=1` : ''
  }

  return (
    <section className={`bs-video bs-text--${b.theme || 'light'}`}>
      <div className="bs-video-media">
        {isFile && (
          <video
            autoPlay
            muted
            loop
            playsInline
            // iOS Safari: needs both `playsInline` and the legacy attribute
            webkit-playsinline="true"
            // Required so iOS will actually autoplay-muted
            disableRemotePlayback
            preload="auto"
            poster={getImageUrl(b.imageDesktop)}
            // Some Android browsers also need the muted attribute set imperatively
            ref={(el) => { if (el) { el.muted = true } }}
          >
            <source src={b.videoUrl} type="video/mp4" />
          </video>
        )}
        {isYouTube && embedUrl && (
          <iframe
            src={embedUrl}
            title={b.title || 'Video'}
            frameBorder="0"
            allow="autoplay; encrypted-media"
            allowFullScreen
          />
        )}
        {!isFile && !isYouTube && b.imageDesktop && (
          <picture>
            {b.imageMobile && <source media="(max-width: 768px)" srcSet={getImageUrl(b.imageMobile)} />}
            <img src={getImageUrl(b.imageDesktop)} alt={b.title || ''} loading="lazy" />
          </picture>
        )}
      </div>
      <div className={`bs-video-overlay bs-align--${b.align || 'center'}`}>
        <div className="bs-video-text">
          {b.eyebrow && <span className="bs-eyebrow">{b.eyebrow}</span>}
          {b.title && <h2 className="bs-spotlight-title" dangerouslySetInnerHTML={{ __html: b.title }} />}
          {b.subtitle && <p className="bs-sub">{b.subtitle}</p>}
          <CTA banner={b} />
        </div>
      </div>
    </section>
  )
}
