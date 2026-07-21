import { Link } from 'react-router-dom'
import { useProducts } from '../../context/ProductContext'
import { formatPrice } from '../../utils/formatPrice'
import SiteSalePanel from './SiteSalePanel'

export default function AdminDashboard() {
  const { products, categories } = useProducts()

  const total = products.length
  const featured = products.filter((p) => p.isFeatured).length
  const newCount = products.filter((p) => p.isNew).length
  const avgPrice = total > 0 ? Math.round(products.reduce((s, p) => s + (p.price || 0), 0) / total) : 0
  const categoryCounts = {}
  products.forEach((p) => {
    const cat = p.category || 'uncategorized'
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1
  })

  // All products flagged isNew=true — sorted newest first
  const newArrivals = [...products]
    .filter((p) => p.isNew === true)
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))

  const getThumb = (p) => {
    if (!p.image) return ''
    if (p.image.startsWith('http') || p.image.startsWith('data:')) return p.image
    return ''
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Dashboard</h1>
          <p className="admin-page-sub">Overview of your product catalog</p>
        </div>
        <Link to="/admin/products/new" className="admin-btn admin-btn--primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Product
        </Link>
      </div>

      <SiteSalePanel />

      <div className="admin-stats-grid">
        <Link to="/admin/products" className="admin-stat-card admin-stat-card--link">
          <div className="admin-stat-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 01-8 0" />
            </svg>
          </div>
          <div className="admin-stat-info">
            <span className="admin-stat-value">{total}</span>
            <span className="admin-stat-label">Total Products</span>
          </div>
        </Link>
        <Link to="/admin/products?status=featured" className="admin-stat-card admin-stat-card--link">
          <div className="admin-stat-icon admin-stat-icon--blue">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </div>
          <div className="admin-stat-info">
            <span className="admin-stat-value">{featured}</span>
            <span className="admin-stat-label">Featured</span>
          </div>
        </Link>
        <Link to="/admin/products?status=new" className="admin-stat-card admin-stat-card--link">
          <div className="admin-stat-icon admin-stat-icon--green">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <div className="admin-stat-info">
            <span className="admin-stat-value">{newCount}</span>
            <span className="admin-stat-label">New Arrivals</span>
          </div>
        </Link>
        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon--purple">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
            </svg>
          </div>
          <div className="admin-stat-info">
            <span className="admin-stat-value">&#8377;{formatPrice(avgPrice)}</span>
            <span className="admin-stat-label">Avg. Price</span>
          </div>
        </div>
      </div>

      <div className="admin-grid-2">
        <div className="admin-card">
          <div className="admin-card-header">
            <h3>New Arrivals <span style={{ color: 'var(--adm-text-secondary)', fontWeight: 400 }}>({newArrivals.length})</span></h3>
            <Link to="/admin/products?status=new" className="admin-card-link">View All</Link>
          </div>
          <div className="admin-card-body" style={{ maxHeight: 520, overflowY: 'auto' }}>
            {newArrivals.length === 0 ? (
              <p className="admin-empty-hint">No products flagged as new arrivals yet.</p>
            ) : (
              newArrivals.map(p => {
                const pid = p._id || p.id
                const thumb = getThumb(p)
                return (
                  <Link to={`/admin/products/edit/${pid}`} key={pid} className="admin-recent-item">
                    <div className="admin-recent-thumb" style={{ background: thumb ? `url(${thumb}) center/cover` : 'var(--adm-surface)' }}>
                      {!thumb && <span>&#9830;</span>}
                    </div>
                    <div className="admin-recent-info">
                      <span className="admin-recent-name">{p.name || p.modelNumber || '—'}</span>
                      <span className="admin-recent-meta">{p.brand || '—'} &middot; &#8377;{formatPrice(p.price)}</span>
                    </div>
                    <div className="admin-recent-badges">
                      <span className="admin-badge admin-badge--blue">New</span>
                      {p.isFeatured && <span className="admin-badge admin-badge--gold">Featured</span>}
                    </div>
                  </Link>
                )
              })
            )}
          </div>
        </div>

        <div className="admin-card">
          <div className="admin-card-header">
            <h3>Categories</h3>
          </div>
          <div className="admin-card-body">
            {Object.entries(categoryCounts).map(([cat, count]) => (
              <div key={cat} className="admin-cat-item">
                <span className="admin-cat-name">{cat}</span>
                <div className="admin-cat-bar-wrap">
                  <div
                    className="admin-cat-bar"
                    style={{ width: `${total > 0 ? (count / total) * 100 : 0}%` }}
                  />
                </div>
                <span className="admin-cat-count">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
