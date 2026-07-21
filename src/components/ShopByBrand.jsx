import { Link } from 'react-router-dom'
import './ShopByBrand.css'

// Edit this list to swap the 8 logos. Filenames must exist in /public/brand-logos/
// `query` is what gets sent to /shop?brand=… (uppercase matches how brands are stored)
const FEATURED_BRANDS = [
  { name: 'Gucci',         query: 'GUCCI',         logo: '/brand-logos/gucci.png' },
  { name: 'Prada',         query: 'PRADA',         logo: '/brand-logos/prada.png' },
  { name: 'Burberry',      query: 'BURBERRY',      logo: '/brand-logos/burberry.png' },
  { name: 'Versace',       query: 'VERSACE',       logo: '/brand-logos/versace.png' },
  { name: 'Saint Laurent', query: 'SAINT LAURENT', logo: '/brand-logos/saint-laurent.png' },
  { name: 'Ferragamo',     query: 'FERRAGAMO',     logo: '/brand-logos/ferragamo.png' },
  { name: 'Hublot',        query: 'HUBLOT',        logo: '/brand-logos/hublot.png' },
]

export default function ShopByBrand() {
  return (
    <section className="shop-by-brand section">
      <div className="container">
        <div className="sbb-header">
          <p className="section-label" style={{ justifyContent: 'center' }}>The Houses</p>
          <h2 className="section-title">Shop by <em>Brand</em></h2>
        </div>

        <div className="sbb-logo-grid">
          {FEATURED_BRANDS.map((b) => (
            <Link
              key={b.name}
              to={`/shop?brand=${encodeURIComponent(b.query)}`}
              className="sbb-logo-tile"
              aria-label={`Shop ${b.name}`}
            >
              <img src={b.logo} alt={b.name} loading="lazy" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
