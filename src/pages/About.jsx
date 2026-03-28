import { Link } from 'react-router-dom'
import { SpecsIcon } from '../components/SpecsIcon'
import './About.css'

export default function About() {
  return (
    <main className="about">
      <section className="about-hero">
        <div className="container">
          <p className="section-label" style={{ justifyContent: 'center' }}>About EYZO</p>
          <h1 className="about-hero-title">
            India&apos;s Premier <span className="gradient-text">Luxury Eyewear</span> Destination
          </h1>
          <p className="about-hero-sub">
            We curate the world&apos;s most iconic eyewear brands and bring them to you — 
            100% authentic, beautifully packaged, and delivered with care.
          </p>
        </div>
      </section>

      <section className="about-mission section">
        <div className="container">
          <div className="about-grid">
            <div className="about-block">
              <div className="about-block-visual">
                <SpecsIcon type="luxury" size={100} className="about-specs-icon" />
                <div className="about-lens-glow" />
                <div className="about-block-ring" />
              </div>
            </div>
            <div className="about-block">
              <p className="section-label">Our Story</p>
              <h2 className="section-title">Born from a Simple Belief</h2>
              <p className="about-text">
                EYZO was founded with one conviction: luxury eyewear shouldn&apos;t require a 
                trip to a flagship store abroad or settling for uncertain online sellers. 
                We wanted to create a destination where every Indian customer could discover 
                brands like Ray-Ban, Burberry, Prada, and Tom Ford with complete confidence.
              </p>
              <p className="about-text">
                Today, we partner with authorised distributors of 25+ premium brands to bring 
                you 100% genuine eyewear — complete with original packaging, warranty cards, 
                and certificates of authenticity. Every frame is handpicked by our team of 
                eyewear specialists who live and breathe luxury eyewear.
              </p>
              <div className="about-signature">
                <span className="about-sig-line" />
                <span className="about-sig-text">Team EYZO</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="about-values section">
        <div className="container">
          <div className="about-values-header">
            <p className="section-label" style={{ justifyContent: 'center' }}>What We Stand For</p>
            <h2 className="section-title" style={{ textAlign: 'center' }}>The EYZO Promise</h2>
          </div>
          <div className="about-values-grid">
            <div className="about-value">
              <span className="about-value-num">01</span>
              <h3 className="about-value-title">Guaranteed Authenticity</h3>
              <p className="about-value-desc">
                Every product is sourced from authorised channels. No grey market, no replicas — just the real thing, always.
              </p>
            </div>
            <div className="about-value">
              <span className="about-value-num">02</span>
              <h3 className="about-value-title">Expert Curation</h3>
              <p className="about-value-desc">
                We don&apos;t stock everything — we select the best. Our team handpicks each style so you only see what&apos;s truly worth wearing.
              </p>
            </div>
            <div className="about-value">
              <span className="about-value-num">03</span>
              <h3 className="about-value-title">White-Glove Service</h3>
              <p className="about-value-desc">
                From personal styling advice to hassle-free returns — we treat every customer like a VIP because you are one.
              </p>
            </div>
            <div className="about-value">
              <span className="about-value-num">04</span>
              <h3 className="about-value-title">Best Value, Guaranteed</h3>
              <p className="about-value-desc">
                Premium brands at honest prices. We keep our margins fair because luxury shouldn&apos;t come with a markup on trust.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="about-stats section">
        <div className="container">
          <div className="about-stats-grid">
            <div className="about-stat">
              <span className="about-stat-value">50K+</span>
              <span className="about-stat-label">Happy Customers</span>
            </div>
            <div className="about-stat">
              <span className="about-stat-value">25+</span>
              <span className="about-stat-label">Premium Brands</span>
            </div>
            <div className="about-stat">
              <span className="about-stat-value">500+</span>
              <span className="about-stat-label">Styles Available</span>
            </div>
            <div className="about-stat">
              <span className="about-stat-value">4.9</span>
              <span className="about-stat-label">Customer Rating</span>
            </div>
          </div>
        </div>
      </section>

      <section className="about-cta section">
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 className="section-title">Ready to Find Your Frame?</h2>
          <p className="section-subtitle" style={{ margin: '0 auto 40px' }}>
            Browse our curated collection of the world&apos;s finest eyewear brands.
          </p>
          <Link to="/shop" className="btn-primary">
            Explore the Collection
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </Link>
        </div>
      </section>
    </main>
  )
}
