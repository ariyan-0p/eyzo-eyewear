import { Link } from 'react-router-dom'
import Hero from '../components/Hero'
import FeaturedProducts from '../components/FeaturedProducts'
import Collections from '../components/Collections'
import Newsletter from '../components/Newsletter'
import './Home.css'

export default function Home() {
  return (
    <main className="home">
      <Hero />

      <div className="home-divider">
        <div className="container">
          <div className="home-divider-line" />
        </div>
      </div>

      {/* Brand Strip */}
      <section className="philosophy section">
        <div className="container">
          <div className="philosophy-content">
            <p className="section-label" style={{ justifyContent: 'center' }}>Our Promise</p>
            <blockquote className="philosophy-quote">
              &ldquo;We bring the world&apos;s most iconic<br />
              eyewear brands to your doorstep.&rdquo;
            </blockquote>
            <p className="philosophy-attribution">
              <span className="philosophy-dash" />
              EYZO, India&apos;s Luxury Eyewear Destination
            </p>
          </div>
        </div>
      </section>

      <FeaturedProducts />

      <section className="home-marquee">
        <div className="marquee-track">
          {['Ray-Ban', 'Burberry', 'Prada', 'Tom Ford', 'Versace', 'Gucci', 'Oakley', 'Cartier'].map((brand, i) => (
            <span key={i} className="marquee-item">
              {brand} <svg className="marquee-specs" width="24" height="16" viewBox="-2 0 28 22" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="7" cy="11" r="5" /><circle cx="17" cy="11" r="5" /><path d="M12 11c-.2-1.2.5-2 1-2" /><path d="M12 11c.2-1.2-.5-2-1-2" /><path d="M2 9L0 7" /><path d="M22 9l2-2" /></svg>
            </span>
          ))}
        </div>
      </section>

      {/* The EYZO Experience */}
      <section className="craft section">
        <div className="container">
          <div className="craft-header">
            <p className="section-label">The Experience</p>
            <h2 className="section-title">Why Shop with EYZO</h2>
            <p className="section-subtitle">
              From the moment you browse to the day your eyewear arrives — 
              every touchpoint is designed to feel exceptional.
            </p>
          </div>
          <div className="craft-steps">
            <div className="craft-step">
              <span className="craft-step-num">01</span>
              <svg className="craft-step-icon" width="28" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-gold)" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              <div className="craft-step-line" />
              <h3 className="craft-step-title">100% Authentic</h3>
              <p className="craft-step-desc">
                Every frame is sourced directly from authorised brand distributors. 
                Guaranteed genuine with original packaging, warranty cards, and certificates.
              </p>
            </div>
            <div className="craft-step">
              <span className="craft-step-num">02</span>
              <svg className="craft-step-icon" width="28" height="20" viewBox="-2 0 28 22" fill="none" stroke="var(--accent-gold)" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="7" width="9" height="8" rx="2" /><rect x="14" y="7" width="9" height="8" rx="2" /><path d="M10 11c.5-1 1.5-1.5 2-1.5s1.5.5 2 1.5" /><path d="M1 10L-1 8" /><path d="M23 10l2-2" />
              </svg>
              <div className="craft-step-line" />
              <h3 className="craft-step-title">Expert Curation</h3>
              <p className="craft-step-desc">
                Our team handpicks each style from hundreds of new releases every season. 
                Only the most iconic and coveted designs make it to our shelves.
              </p>
            </div>
            <div className="craft-step">
              <span className="craft-step-num">03</span>
              <svg className="craft-step-icon" width="28" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-gold)" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="3" width="22" height="18" rx="2" /><line x1="1" y1="9" x2="23" y2="9" /><line x1="6" y1="15" x2="10" y2="15" /><line x1="14" y1="15" x2="18" y2="15" />
              </svg>
              <div className="craft-step-line" />
              <h3 className="craft-step-title">Luxury Unboxing</h3>
              <p className="craft-step-desc">
                Premium packaging, white-glove delivery, and complimentary shipping 
                across India. Your eyewear arrives exactly as it should — flawlessly.
              </p>
            </div>
            <div className="craft-step">
              <span className="craft-step-num">04</span>
              <svg className="craft-step-icon" width="28" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-gold)" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2z" /><path d="M8 14s1.5 2 4 2 4-2 4-2" /><line x1="9" y1="9" x2="9.01" y2="9" strokeWidth="2" /><line x1="15" y1="9" x2="15.01" y2="9" strokeWidth="2" />
              </svg>
              <div className="craft-step-line" />
              <h3 className="craft-step-title">Concierge Support</h3>
              <p className="craft-step-desc">
                Personal styling advice, hassle-free returns within 14 days, 
                and dedicated support from our eyewear specialists.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Collections />

      {/* Testimonials */}
      <section className="testimonials section">
        <div className="container">
          <div className="testimonials-header">
            <p className="section-label" style={{ justifyContent: 'center' }}>Reviews</p>
            <h2 className="section-title" style={{ textAlign: 'center' }}>What Our Customers Say</h2>
          </div>
          <div className="testimonials-grid">
            <div className="testimonial-card">
              <div className="testimonial-stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill="var(--accent-gold)" stroke="none">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                ))}
              </div>
              <p className="testimonial-text">
                &ldquo;Found the exact Prada sunglasses I wanted at a much better price than 
                the brand store. Packaging was impeccable and delivery was super quick to Mumbai.&rdquo;
              </p>
              <div className="testimonial-author">
                <span className="testimonial-name">Ananya S.</span>
                <span className="testimonial-role">Mumbai</span>
              </div>
            </div>
            <div className="testimonial-card testimonial-card--featured">
              <div className="testimonial-stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill="var(--accent-gold)" stroke="none">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                ))}
              </div>
              <p className="testimonial-text">
                &ldquo;I was nervous buying luxury eyewear online, but EYZO made it seamless. 
                My Tom Ford Whitneys arrived with the full branded case, cloth, and authenticity card. Absolutely legit.&rdquo;
              </p>
              <div className="testimonial-author">
                <span className="testimonial-name">Rohan M.</span>
                <span className="testimonial-role">Delhi</span>
              </div>
            </div>
            <div className="testimonial-card">
              <div className="testimonial-stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill="var(--accent-gold)" stroke="none">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                ))}
              </div>
              <p className="testimonial-text">
                &ldquo;Third time ordering from EYZO. Got Ray-Bans for myself and Burberry frames as a gift. 
                Their customer service team helped me pick the right size — can&apos;t ask for more.&rdquo;
              </p>
              <div className="testimonial-author">
                <span className="testimonial-name">Priya K.</span>
                <span className="testimonial-role">Bangalore</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why EYZO - Feature Grid */}
      <section className="home-features section">
        <div className="container">
          <div className="features-header">
            <p className="section-label" style={{ justifyContent: 'center' }}>The EYZO Difference</p>
            <h2 className="section-title">Why Thousands Trust Us</h2>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent-gold)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
              <h3 className="feature-title">Verified Authentic</h3>
              <p className="feature-desc">Every frame is sourced from authorised distributors. Comes with original brand packaging, warranty, and certificate of authenticity.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <svg width="32" height="32" viewBox="-2 0 28 22" fill="none" stroke="var(--accent-gold)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="7" cy="11" r="5" /><circle cx="17" cy="11" r="5" /><path d="M12 11c-.2-1.2.5-2 1-2" /><path d="M12 11c.2-1.2-.5-2-1-2" /><path d="M2 9L0 7" /><path d="M22 9l2-2" />
                </svg>
              </div>
              <h3 className="feature-title">25+ Premium Brands</h3>
              <p className="feature-desc">From Ray-Ban and Oakley to Prada, Gucci, and Tom Ford — we bring together the world&apos;s most coveted eyewear brands under one roof.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent-gold)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="1" y="3" width="22" height="18" rx="2" /><line x1="1" y1="9" x2="23" y2="9" /><line x1="6" y1="15" x2="10" y2="15" />
                </svg>
              </div>
              <h3 className="feature-title">Free Shipping Across India</h3>
              <p className="feature-desc">Complimentary insured delivery on every order. Premium packaging ensures your eyewear arrives in perfect condition, every time.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent-gold)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><line x1="4" y1="22" x2="4" y2="15" />
                </svg>
              </div>
              <h3 className="feature-title">14-Day Easy Returns</h3>
              <p className="feature-desc">Not the perfect fit? No worries. Hassle-free returns within 14 days, no questions asked. Your satisfaction is our priority.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Brands We Carry */}
      <section className="press-bar">
        <div className="container">
          <p className="press-label">Brands We Carry</p>
          <div className="press-logos">
            <span className="press-logo">Ray-Ban</span>
            <span className="press-logo">Burberry</span>
            <span className="press-logo">Prada</span>
            <span className="press-logo">Tom Ford</span>
            <span className="press-logo">Versace</span>
            <span className="press-logo">Gucci</span>
            <span className="press-logo">Oakley</span>
            <span className="press-logo">Cartier</span>
          </div>
        </div>
      </section>

      <Newsletter />
    </main>
  )
}
