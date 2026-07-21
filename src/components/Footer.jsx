import { Link } from 'react-router-dom'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logo-wrap">
              <span className="footer-logo">EYZO</span>
              <span className="footer-logo-tagline">Maison D&apos;Eyewear</span>
            </div>
            <p className="footer-tagline">
              An atelier of authenticated luxury eyewear &mdash; hand-curated, certified, and delivered with the reverence of a private commission. Where precision meets timeless design.
            </p>
            <div className="footer-socials">
              <a href="#" className="social-link" aria-label="Instagram">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="5"/><circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" stroke="none"/></svg>
              </a>
              <a href="#" className="social-link" aria-label="Twitter">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 4l11.733 16h4.267l-11.733-16zM4 20l6.768-6.768M13.232 10.768L20 4"/></svg>
              </a>
              <a href="#" className="social-link" aria-label="YouTube">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22.54 6.42a2.78 2.78 0 00-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 00-1.94 2 29 29 0 00-.46 5.25 29 29 0 00.46 5.25 2.78 2.78 0 001.94 2C5.12 19.5 12 19.5 12 19.5s6.88 0 8.6-.46a2.78 2.78 0 001.94-2 29 29 0 00.46-5.25 29 29 0 00-.46-5.25z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="currentColor" stroke="none"/></svg>
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">The Collection</h4>
            <Link to="/shop?category=sunglasses" className="footer-link">Sunglasses</Link>
            <Link to="/shop?category=optical-frames" className="footer-link">Optical Frames</Link>
            <Link to="/shop?category=sport-eyewear" className="footer-link">Sport &amp; Performance</Link>
            <Link to="/shop?category=luxury-collection" className="footer-link">The Luxury Edit</Link>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Maison</h4>
            <Link to="/contact" className="footer-link">Contact Us</Link>
            <Link to="/about" className="footer-link">About Eyzo</Link>
            <a href="https://wa.me/919885370770" target="_blank" rel="noopener noreferrer" className="footer-link">WhatsApp Concierge</a>
            <a href="https://www.instagram.com/clearvisioneyewear" target="_blank" rel="noopener noreferrer" className="footer-link">Instagram</a>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copy">&copy; {new Date().getFullYear()} EYZO. All rights reserved.</p>
          <p className="footer-powered">
            Powered by{' '}
            <a
              href="https://ariyan-0p.github.io/Ariyan-portlio/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Ariyan Samal
            </a>
          </p>
          <div className="footer-bottom-links">
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
