import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useProducts } from '../../context/ProductContext'
import { formatPrice } from '../../utils/formatPrice'

export default function AdminProducts() {
  const { products, deleteProduct, updateProduct } = useProducts()
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('all')
  const [confirmDelete, setConfirmDelete] = useState(null)

  const cats = ['all', ...new Set(products.map(p => p.category))]

  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.tagline.toLowerCase().includes(search.toLowerCase())
    const matchCat = filterCat === 'all' || p.category === filterCat
    return matchSearch && matchCat
  })

  const handleDelete = (id) => {
    deleteProduct(id)
    setConfirmDelete(null)
  }

  const getThumb = (p) => {
    if (!p.image) return ''
    if (p.image.startsWith('http') || p.image.startsWith('data:')) return p.image
    return ''
  }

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
          <input type="text" placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="admin-filter-tabs">
          {cats.map(cat => (
            <button key={cat} className={`admin-filter-tab ${filterCat === cat ? 'active' : ''}`} onClick={() => setFilterCat(cat)}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th>Product</th><th>Category</th><th>Price</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {filtered.map(p => {
              const pid = p._id || p.id
              const thumb = getThumb(p)
              return (
                <tr key={pid}>
                  <td>
                    <div className="admin-table-product">
                      <div className="admin-table-thumb" style={{ background: thumb ? `url(${thumb}) center/cover` : 'var(--adm-surface)' }}>
                        {!thumb && <span>&#9830;</span>}
                      </div>
                      <div>
                        <span className="admin-table-name">{p.name}</span>
                        <span className="admin-table-tagline">{p.tagline}</span>
                      </div>
                    </div>
                  </td>
                  <td><span className="admin-badge">{p.category}</span></td>
                  <td className="admin-table-price">&#8377;{formatPrice(p.price)}</td>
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
                    </div>
                  </td>
                  <td>
                    <div className="admin-table-actions">
                      <Link to={`/admin/products/edit/${pid}`} className="admin-action-btn" title="Edit">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </Link>
                      <button className="admin-action-btn admin-action-btn--danger" onClick={() => setConfirmDelete(pid)} title="Delete">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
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
              <tr><td colSpan="5" className="admin-table-empty">No products found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {confirmDelete && (
        <div className="admin-modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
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
