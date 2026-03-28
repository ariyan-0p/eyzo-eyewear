import { useState } from 'react'
import './Newsletter.css'

export default function Newsletter() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (email) {
      setSubmitted(true)
      setEmail('')
    }
  }

  return (
    <section className="newsletter section">
      <div className="container">
        <div className="newsletter-card">
          <div className="newsletter-content">
            <p className="section-label" style={{ justifyContent: 'center' }}>Stay in the Loop</p>
            <h2 className="newsletter-title">
              Be the First to <span className="gradient-text">Know</span>
            </h2>
            <p className="newsletter-subtitle">
              New brand launches, exclusive deals, and early access to limited-edition 
              drops from Ray-Ban, Prada, Tom Ford & more — straight to your inbox.
            </p>

            {submitted ? (
              <div className="newsletter-success">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent-gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>You&apos;re in! Watch your inbox for something special.</span>
              </div>
            ) : (
              <form className="newsletter-form" onSubmit={handleSubmit}>
                <div className="newsletter-input-wrapper">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="newsletter-input-icon">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                  <input
                    type="email"
                    placeholder="Your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="newsletter-input"
                    required
                  />
                </div>
                <button type="submit" className="btn-primary newsletter-btn">
                  Subscribe
                </button>
              </form>
            )}

            <p className="newsletter-privacy">
              We respect your privacy. Unsubscribe at any time.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
