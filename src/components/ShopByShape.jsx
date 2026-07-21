import { Link } from 'react-router-dom'
import './ShopByShape.css'

const SHAPES = [
  {
    slug: 'aviator',
    label: 'Aviator',
    svg: (
      <svg viewBox="0 0 80 50" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M 8 18 Q 8 14 16 14 L 32 14 Q 38 14 38 22 L 38 32 Q 38 38 30 38 L 18 38 Q 8 38 8 28 Z" />
        <path d="M 42 18 Q 42 14 50 14 L 66 14 Q 72 14 72 22 L 72 32 Q 72 38 64 38 L 52 38 Q 42 38 42 28 Z" />
        <path d="M 38 22 Q 40 18 42 22" />
      </svg>
    ),
  },
  {
    slug: 'wayfarer',
    label: 'Wayfarer',
    svg: (
      <svg viewBox="0 0 80 50" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M 8 16 L 36 16 L 38 32 Q 38 36 32 36 L 14 36 Q 8 36 8 30 Z" />
        <path d="M 44 16 L 72 16 L 72 30 Q 72 36 66 36 L 48 36 Q 42 36 42 32 Z" />
        <path d="M 36 16 L 44 16" />
      </svg>
    ),
  },
  {
    slug: 'round',
    label: 'Round',
    svg: (
      <svg viewBox="0 0 80 50" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <circle cx="22" cy="25" r="12" />
        <circle cx="58" cy="25" r="12" />
        <path d="M 34 25 Q 40 22 46 25" />
      </svg>
    ),
  },
  {
    slug: 'square',
    label: 'Square',
    svg: (
      <svg viewBox="0 0 80 50" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <rect x="8" y="14" width="28" height="22" rx="2" />
        <rect x="44" y="14" width="28" height="22" rx="2" />
        <path d="M 36 25 L 44 25" />
      </svg>
    ),
  },
  {
    slug: 'cat-eye',
    label: 'Cat-eye',
    svg: (
      <svg viewBox="0 0 80 50" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M 6 14 Q 14 12 26 14 Q 38 16 38 26 Q 38 36 28 36 L 16 36 Q 8 36 7 28 Z" />
        <path d="M 42 26 Q 42 16 54 14 Q 66 12 74 14 L 73 28 Q 72 36 64 36 L 52 36 Q 42 36 42 26 Z" />
        <path d="M 38 22 Q 40 18 42 22" />
      </svg>
    ),
  },
  {
    slug: 'geometric',
    label: 'Geometric',
    svg: (
      <svg viewBox="0 0 80 50" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M 8 16 L 24 12 L 38 22 L 30 36 L 12 34 Z" />
        <path d="M 42 22 L 56 12 L 72 16 L 68 34 L 50 36 Z" />
        <path d="M 38 22 L 42 22" />
      </svg>
    ),
  },
  {
    slug: 'navigator',
    label: 'Navigator',
    svg: (
      <svg viewBox="0 0 80 50" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M 8 14 L 36 14 Q 38 14 38 16 L 38 32 Q 38 36 32 36 L 14 36 Q 8 36 8 30 Z" />
        <path d="M 44 14 L 72 14 Q 72 14 72 16 L 72 30 Q 72 36 66 36 L 48 36 Q 42 36 42 32 L 42 16 Q 42 14 44 14 Z" />
        <path d="M 38 16 L 42 16" />
      </svg>
    ),
  },
  {
    slug: 'rectangle',
    label: 'Rectangle',
    svg: (
      <svg viewBox="0 0 80 50" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <rect x="6" y="16" width="32" height="20" rx="2" />
        <rect x="42" y="16" width="32" height="20" rx="2" />
        <path d="M 38 25 L 42 25" />
      </svg>
    ),
  },
]

export default function ShopByShape() {
  return (
    <section className="shop-by-shape section">
      <div className="container">
        <div className="shape-header">
          <p className="section-label" style={{ justifyContent: 'center' }}>Find Your Frame</p>
          <h2 className="section-title">Shop by <em>Shape</em></h2>
          <p className="section-subtitle" style={{ margin: '0 auto' }}>
            Eight silhouettes, each a quiet statement. Pick the geometry that suits your day.
          </p>
        </div>

        <div className="shape-grid">
          {SHAPES.map((s) => (
            <Link key={s.slug} to={`/shop?shape=${s.slug}`} className="shape-tile">
              <div className="shape-tile-icon">{s.svg}</div>
              <span className="shape-tile-label">{s.label}</span>
              <span className="shape-tile-cta">Explore &rarr;</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
