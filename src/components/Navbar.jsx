import { useState, useEffect, useMemo } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { useProducts } from '../context/ProductContext'
import SearchPanel from './SearchPanel'
import './Navbar.css'

const SHAPES = ['Aviator', 'Wayfarer', 'Round', 'Square', 'Cat-eye', 'Geometric', 'Oval', 'Navigator', 'Rectangle']
const GENDERS = [
  { label: 'Men', slug: 'men' },
  { label: 'Women', slug: 'women' },
  { label: 'Unisex', slug: 'unisex' },
  { label: 'Kids', slug: 'kids' },
]

function MegaMenu({ category }) {
  return (
    <div className="megamenu">
      <div className="megamenu-inner container">
        <div className="megamenu-col">
          <h4 className="megamenu-heading">Shop by Gender</h4>
          <ul>
            {GENDERS.map((g) => (
              <li key={g.slug}>
                <Link to={`/shop?category=${category}&gender=${g.slug}`}>{g.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="megamenu-col">
          <h4 className="megamenu-heading">Shop by Shape</h4>
          <ul className="megamenu-two-col">
            {SHAPES.map((s) => (
              <li key={s}>
                <Link to={`/shop?category=${category}&shape=${s.toLowerCase()}`}>{s}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="megamenu-col megamenu-feature">
          <Link to={`/shop?category=${category}`} className="megamenu-feature-link">
            <span className="megamenu-feature-label">The Edit</span>
            <span className="megamenu-feature-title">View All {category === 'sunglasses' ? 'Sunglasses' : 'Optical'}</span>
            <span className="megamenu-feature-arrow">&rarr;</span>
          </Link>
        </div>
      </div>
    </div>
  )
}

function BrandMegaMenu() {
  const { products } = useProducts()
  const brandNames = useMemo(() => {
    const set = new Set()
    for (const p of products) {
      const b = (p.brand || '').trim()
      if (b) set.add(b)
    }
    return [...set].sort((a, b) => a.localeCompare(b))
  }, [products])

  if (brandNames.length === 0) {
    return (
      <div className="megamenu">
        <div className="megamenu-inner container">
          <div className="megamenu-col" style={{ flex: 1 }}>
            <h4 className="megamenu-heading">All Houses</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No brands yet.</p>
          </div>
        </div>
      </div>
    )
  }

  // Group brands by their first letter for a clean A-Z layout
  const grouped = brandNames.reduce((acc, name) => {
    const letter = (name[0] || '#').toUpperCase()
    if (!acc[letter]) acc[letter] = []
    acc[letter].push(name)
    return acc
  }, {})
  const letters = Object.keys(grouped).sort()

  return (
    <div className="megamenu megamenu--brands">
      <div className="megamenu-inner container">
        <div className="megamenu-brand-grid">
          {letters.map((l) => (
            <div key={l} className="megamenu-brand-letter">
              <h4 className="megamenu-brand-letter-title">{l}</h4>
              <ul>
                {grouped[l].map((b) => (
                  <li key={b}>
                    <Link to={`/shop?brand=${encodeURIComponent(b)}`}>{b}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="megamenu-col megamenu-feature">
          <Link to="/brands" className="megamenu-feature-link">
            <span className="megamenu-feature-label">The Houses</span>
            <span className="megamenu-feature-title">View All Brands</span>
            <span className="megamenu-feature-arrow">&rarr;</span>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [openMega, setOpenMega] = useState(null) // 'sunglasses' | 'optical' | null
  const { toggleCart, itemCount } = useCart()
  const { count: wishCount } = useWishlist()
  const { theme, toggleTheme } = useTheme()
  const { user, isAuthenticated, openAuthModal } = useAuth()
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setOpenMega(null)
    setSearchOpen(false)
  }, [location])

  const isLinkActive = (path) => location.pathname === path

  return (
    <nav
      className={`navbar ${scrolled ? 'scrolled' : ''} ${openMega ? 'has-mega' : ''}`}
      onMouseLeave={() => setOpenMega(null)}
    >
      <div className="navbar-top container">
        <div className="navbar-side navbar-side--left">
          <button className={`menu-toggle ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
            <span />
            <span />
          </button>
          <button className="search-btn" onClick={() => setSearchOpen(true)} aria-label="Open search">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>
        </div>

        <Link to="/" className="navbar-logo" aria-label="Eyzo home">
          <span className="logo-text">EYZO</span>
        </Link>

        <div className="navbar-side navbar-side--right">
          <button className={`theme-switch ${theme === 'dark' ? 'dark' : ''}`} onClick={toggleTheme} aria-label="Toggle theme">
            <svg className="theme-switch-sun" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="5" />
              <line x1="12" y1="1" x2="12" y2="3" />
              <line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" />
              <line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
            <span className="theme-switch-thumb" />
            <svg className="theme-switch-moon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
            </svg>
          </button>

          {isAuthenticated ? (
            <Link to="/account" className="user-btn" aria-label="My Account" title={user?.name}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </Link>
          ) : (
            <button className="login-btn" aria-label="Sign In" onClick={() => openAuthModal('login')}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span className="login-btn-text">Sign In</span>
            </button>
          )}

          <Link to="/wishlist" className="wish-btn" aria-label="Wishlist">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            {wishCount > 0 && <span className="cart-badge">{wishCount}</span>}
          </Link>

          <button className="cart-btn" onClick={toggleCart} aria-label="Open cart">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 01-8 0" />
            </svg>
            {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
          </button>
        </div>
      </div>

      <div className="navbar-bottom container">
        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/" className={`nav-link ${isLinkActive('/') ? 'active' : ''}`}>Home</Link>

          <div
            className={`nav-dropdown ${openMega === 'sunglasses' ? 'open' : ''}`}
            onMouseEnter={() => setOpenMega('sunglasses')}
          >
            <Link
              to="/shop?category=sunglasses"
              className={`nav-link ${location.search.includes('sunglasses') ? 'active' : ''}`}
              onClick={() => setOpenMega(null)}
            >
              Sunglasses
              <svg className="nav-chev" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9" /></svg>
            </Link>
          </div>

          <div
            className={`nav-dropdown ${openMega === 'optical' ? 'open' : ''}`}
            onMouseEnter={() => setOpenMega('optical')}
          >
            <Link
              to="/shop?category=optical-frames"
              className={`nav-link ${location.search.includes('optical') ? 'active' : ''}`}
              onClick={() => setOpenMega(null)}
            >
              Optical
              <svg className="nav-chev" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9" /></svg>
            </Link>
          </div>

          <div
            className={`nav-dropdown ${openMega === 'brands' ? 'open' : ''}`}
            onMouseEnter={() => setOpenMega('brands')}
          >
            <Link
              to="/brands"
              className={`nav-link ${isLinkActive('/brands') ? 'active' : ''}`}
              onClick={() => setOpenMega(null)}
            >
              Brands
              <svg className="nav-chev" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9" /></svg>
            </Link>
          </div>

          <div
            className={`nav-dropdown nav-dropdown--simple ${openMega === 'newArrivals' ? 'open' : ''}`}
            onMouseEnter={() => setOpenMega('newArrivals')}
          >
            <Link
              to="/shop?new=1"
              className={`nav-link ${location.search.includes('new=1') ? 'active' : ''}`}
              onClick={() => setOpenMega(null)}
            >
              New Arrivals
              <svg className="nav-chev" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9" /></svg>
            </Link>
            {openMega === 'newArrivals' && (
              <div className="nav-simple-menu">
                <Link to="/shop?new=1&category=sunglasses" onClick={() => setOpenMega(null)}>Sunglasses</Link>
                <Link to="/shop?new=1&category=optical-frames" onClick={() => setOpenMega(null)}>Eyeglasses</Link>
              </div>
            )}
          </div>

          <Link
            to="/sale"
            className={`nav-link nav-link--sale ${isLinkActive('/sale') ? 'active' : ''}`}
            onMouseEnter={() => setOpenMega(null)}
          >
            Sale
          </Link>

          <Link
            to="/about"
            className={`nav-link ${isLinkActive('/about') ? 'active' : ''}`}
            onMouseEnter={() => setOpenMega(null)}
          >
            About
          </Link>

          <Link
            to="/contact"
            className={`nav-link ${isLinkActive('/contact') ? 'active' : ''}`}
            onMouseEnter={() => setOpenMega(null)}
          >
            Contact
          </Link>
        </div>
      </div>

      {openMega === 'brands' && <BrandMegaMenu />}
      {(openMega === 'sunglasses' || openMega === 'optical') && (
        <MegaMenu category={openMega === 'sunglasses' ? 'sunglasses' : 'optical-frames'} />
      )}
      {/* New Arrivals uses its own inline simple dropdown — no full mega-menu */}

      <SearchPanel open={searchOpen} onClose={() => setSearchOpen(false)} />
    </nav>
  )
}
