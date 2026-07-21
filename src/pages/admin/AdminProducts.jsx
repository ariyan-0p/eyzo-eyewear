import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useProducts } from '../../context/ProductContext'
import { formatPrice } from '../../utils/formatPrice'
import { getImageUrl } from '../../utils/api'

const toArr = (v) => Array.isArray(v) ? v : (v ? [v] : [])
const cap = (s) => s ? s[0].toUpperCase() + s.slice(1).replace(/-/g, ' ') : ''

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'featured', label: 'Featured' },
  { value: 'new', label: 'New' },
  { value: 'instock', label: 'In Stock' },
  { value: 'outofstock', label: 'Out of Stock' },
]

export default function AdminProducts() {
  const { products, deleteProduct, updateProduct } = useProducts()
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('all')
  const [filterStatus, setFilterStatus] = useState(searchParams.get('status') || 'all')
  const [confirmDelete, setConfirmDelete] = useState(null)

  useEffect(() => {
    setFilterStatus(searchParams.get('status') || 'all')
  }, [searchParams])

  // Flatten array categories across all products, unique + sorted.
  // Strip any stale "new-arrivals" category — that filter is handled by the isNew
  // status flag instead (we surface it as a dedicated "New Arrivals" chip below).
  const isNewArrivalsSlug = (c) => /^new[\s-]?arrivals?$/i.test(c || '')
  const cats = [
    'all',
    ...new Set(
      products.flatMap((p) => toArr(p.category)).filter((c) => !isNewArrivalsSlug(c))
    ),
  ]

  const newArrivalsActive = filterStatus === 'new' && filterCat === 'all'
  const pickNewArrivals = () => {
    setFilterCat('all')
    setFilterStatus('new')
    const next = new URLSearchParams(searchParams)
    next.set('status', 'new')
    setSearchParams(next)
  }

  const filtered = products.filter((p) => {
    const matchSearch =
      (p.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (p.tagline || '').toLowerCase().includes(search.toLowerCase()) ||
      (p.brand || '').toLowerCase().includes(search.toLowerCase()) ||
      (p.modelNumber || '').toLowerCase().includes(search.toLowerCase())
    const matchCat = filterCat === 'all' || toArr(p.category).includes(filterCat)
    const matchStatus =
      filterStatus === 'all' ||
      (filterStatus === 'featured' && p.isFeatured) ||
      (filterStatus === 'new' && p.isNew) ||
      (filterStatus === 'instock' && p.inStock !== false) ||
      (filterStatus === 'outofstock' && p.inStock === false)
    return matchSearch && matchCat && matchStatus
  })

  const setStatus = (s) => {
    setFilterStatus(s)
    const next = new URLSearchParams(searchParams)
    if (s === 'all') next.delete('status')
    else next.set('status', s)
    setSearchParams(next)
  }

  const handleDelete = (id) => {
    deleteProduct(id)
    setConfirmDelete(null)
  }

  const getThumb = (p) => {
    const src = (Array.isArray(p.images) && p.images[0]) || p.image
    return getImageUrl(src)
  }

  const displayPrice = (p) => (p.discountedPrice != null && p.discountedPrice < p.price) ? p.discountedPrice : p.price

  return (
    <div className="admin-products">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Products</h1>
          <p className="admin-page-sub">{products.length} total products</p>
        </div>
        <div className="admin-page-actions">
          <Link to="/admin/products/new" className="admin-btn admin-btn--primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Product
          </Link>
        </div>
      </div>

      <div className="admin-toolbar">
        <div className="admin-search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input type="text" placeholder="Search products, brand, model…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="admin-filter-tabs">
          {cats.map((cat) => (
            <button
              key={cat}
              className={`admin-filter-tab ${filterCat === cat && !newArrivalsActive ? 'active' : ''}`}
              onClick={() => { setFilterCat(cat); /* leave status filter alone */ }}
            >
              {cat === 'all' ? 'All' : cap(cat)}
            </button>
          ))}
          {/* Surface New Arrivals here as a status-driven chip — matches what the dashboard "New Arrivals" tile uses */}
          <button
            type="button"
            className={`admin-filter-tab ${newArrivalsActive ? 'active' : ''}`}
            onClick={pickNewArrivals}
          >
            New Arrivals
          </button>
        </div>
      </div>

      <div className="admin-toolbar admin-toolbar--secondary">
        <span className="admin-toolbar-label">Status</span>
        <div className="admin-filter-tabs">
          {STATUS_OPTIONS.map((s) => (
            <button
              key={s.value}
              className={`admin-filter-tab ${filterStatus === s.value ? 'active' : ''}`}
              onClick={() => setStatus(s.value)}
            >
              {s.label}
            </button>
          ))}
        </div>
        <span className="admin-toolbar-count">{filtered.length} matching</span>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Brand · Model</th>
              <th>Category</th>
              <th>Price</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const pid = p._id || p.id
              const thumb = getThumb(p)
              const cats = toArr(p.category)
              const hasDiscount = p.discountedPrice != null && p.discountedPrice < p.price
              return (
                <tr key={pid}>
                  <td>
                    <div className="admin-table-product">
                      <div className="admin-table-thumb">
                        {thumb ? <img src={thumb} alt={p.name} /> : <span>◇</span>}
                      </div>
                      <div className="admin-table-product-text">
                        <span className="admin-table-name">{p.name}</span>
                        <span className="admin-table-tagline">{p.tagline}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="admin-table-product-text">
                      <span className="admin-table-name" style={{ fontSize: '0.86rem' }}>{p.brand || '—'}</span>
                      {p.modelNumber && <span className="admin-table-tagline">{p.modelNumber}</span>}
                    </div>
                  </td>
                  <td>
                    <div className="admin-cat-stack">
                      {cats.length === 0 && <span className="admin-badge">—</span>}
                      {cats.map((c) => <span key={c} className="admin-badge">{cap(c)}</span>)}
                    </div>
                  </td>
                  <td className="admin-table-price">
                    {hasDiscount && <span className="admin-price-old">&#8377;{formatPrice(p.price)}</span>}
                    &#8377;{formatPrice(displayPrice(p))}
                  </td>
                  <td>
                    <div className="admin-table-toggles">
                      <label className="admin-toggle-chip">
                        <input type="checkbox" checked={p.isFeatured} onChange={() => updateProduct(pid, { isFeatured: !p.isFeatured })} />
                        <span>Featured</span>
                      </label>
                      <label className="admin-toggle-chip">
                        <input type="checkbox" checked={p.isNew} onChange={() => updateProduct(pid, { isNew: !p.isNew })} />
                        <span>New</span>
                      </label>
                      <label className={`admin-toggle-chip ${p.inStock === false ? 'admin-toggle-chip--oos' : ''}`}>
                        <input type="checkbox" checked={p.inStock !== false} onChange={() => updateProduct(pid, { inStock: !(p.inStock !== false) })} />
                        <span>{p.inStock === false ? 'Out of Stock' : 'In Stock'}</span>
                      </label>
                    </div>
                  </td>
                  <td>
                    <div className="admin-table-actions">
                      <Link to={`/admin/products/edit/${pid}`} className="admin-action-btn admin-action-btn--labeled" title="Edit product">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                        <span>Edit</span>
                      </Link>
                      <button className="admin-action-btn admin-action-btn--danger" onClick={() => setConfirmDelete(pid)} title="Delete product">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
            {filtered.length === 0 && (
              <tr><td colSpan="6" className="admin-table-empty">No products found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {confirmDelete && (
        <div className="admin-modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Delete Product</h3>
            <p>Are you sure? This action cannot be undone.</p>
            <div className="admin-modal-actions">
              <button className="admin-btn admin-btn--outline" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button className="admin-btn admin-btn--danger" onClick={() => handleDelete(confirmDelete)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
