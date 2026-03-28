import { Link } from 'react-router-dom'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logo-wrap">
              <svg className="footer-specs" width="24" height="16" viewBox="-2 0 28 22" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="7" cy="11" r="5" /><circle cx="17" cy="11" r="5" /><path d="M12 11c-.2-1.2.5-2 1-2" /><path d="M12 11c.2-1.2-.5-2-1-2" /><path d="M2 9L0 7" /><path d="M22 9l2-2" />
              </svg>
              <span className="footer-logo">EYZO</span>
            </div>
            <p className="footer-tagline">
              India&apos;s premier destination for authentic luxury eyewear.
              Ray-Ban, Burberry, Prada, Tom Ford, Gucci & more.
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
            <h4 className="footer-heading">Shop</h4>
            <Link to="/shop?category=sunglasses" className="footer-link">Sunglasses</Link>
            <Link to="/shop?category=optical" className="footer-link">Optical Frames</Link>
            <Link to="/shop?category=sport" className="footer-link">Sport Eyewear</Link>
            <Link to="/shop?category=luxury" className="footer-link">Luxury Collection</Link>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Brands</h4>
            <Link to="/shop" className="footer-link">Ray-Ban</Link>
            <Link to="/shop" className="footer-link">Burberry</Link>
            <Link to="/shop" className="footer-link">Prada</Link>
            <Link to="/shop" className="footer-link">Tom Ford</Link>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Help</h4>
            <a href="#" className="footer-link">Contact Us</a>
            <a href="#" className="footer-link">Shipping Info</a>
            <a href="#" className="footer-link">Returns & Exchanges</a>
            <a href="#" className="footer-link">Authenticity Guarantee</a>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copy">&copy; {new Date().getFullYear()} EYZO. All rights reserved.</p>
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
