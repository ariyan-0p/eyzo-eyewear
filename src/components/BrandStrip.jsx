import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useProducts } from '../context/ProductContext'
import './BrandStrip.css'

export default function BrandStrip() {
  const { products } = useProducts()

  // Pull the live brand list straight from the catalog so this marquee always
  // matches what's actually in the store + on the /brands page.
  const brands = useMemo(() => {
    const set = new Set()
    for (const p of products) {
      const b = (p.brand || '').trim()
      if (b) set.add(b)
    }
    return [...set].sort((a, b) => a.localeCompare(b))
  }, [products])

  if (brands.length === 0) return null

  // Duplicate the list so the CSS marquee animation loops seamlessly
  const loop = [...brands, ...brands]

  return (
    <section className="brand-strip">
      <div className="container">
        <div className="brand-strip-header">
          <p className="section-label" style={{ justifyContent: 'center' }}>The Houses</p>
          <h2 className="brand-strip-title">A Curation of <em>Iconic</em> Names</h2>
        </div>

        <div className="brand-strip-marquee">
          <div className="brand-strip-track">
            {loop.map((brand, i) => (
              <Link
                key={`${brand}-${i}`}
                to={`/shop?brand=${encodeURIComponent(brand)}`}
                className="brand-strip-item"
              >
                {brand}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
