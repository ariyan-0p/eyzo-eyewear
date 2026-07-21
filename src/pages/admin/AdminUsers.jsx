import { useState, useEffect, useMemo } from 'react'
import { api } from '../../utils/api'

const fmtDate = (d) => {
  if (!d) return '—'
  try {
    return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  } catch {
    return '—'
  }
}

const initials = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('') || '?'

const adjLabel = (adj) => {
  if (!adj || !Number(adj.pct)) return null
  return `${adj.mode === 'markup' ? '+' : '−'}${adj.pct}%`
}

export default function AdminUsers() {
  const [data, setData] = useState({ users: [], total: 0, customers: 0, admins: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filterRole, setFilterRole] = useState('all') // all | customer | admin
  const [editUser, setEditUser] = useState(null) // user being price-adjusted
  const [editMode, setEditMode] = useState('discount')
  const [editPct, setEditPct] = useState('')
  const [editBusy, setEditBusy] = useState(false)

  const openEditor = (u) => {
    setEditUser(u)
    setEditMode(u.priceAdjustment?.mode || 'discount')
    setEditPct(u.priceAdjustment?.pct ? String(u.priceAdjustment.pct) : '')
  }

  const saveAdjustment = async (clear = false) => {
    if (!editUser) return
    setEditBusy(true)
    try {
      const pct = clear ? 0 : Math.max(0, Math.min(90, Number(editPct) || 0))
      const updated = await patchPricing(editUser._id, pct, editMode)
      setData((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u._id === updated._id ? updated : u)),
      }))
      setEditUser(null)
    } catch (e) {
      alert('Could not save: ' + (e?.message || ''))
    } finally {
      setEditBusy(false)
    }
  }

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    api.get('/admin/users')
      .then((res) => { if (!cancelled) { setData(res); setError('') } })
      .catch((err) => { if (!cancelled) setError(err?.message || 'Failed to load users') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  const filtered = useMemo(() => {
    return (data.users || []).filter((u) => {
      const q = search.trim().toLowerCase()
      const matchSearch =
        !q ||
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.phone || '').toLowerCase().includes(q)
      const matchRole = filterRole === 'all' || u.role === filterRole
      return matchSearch && matchRole
    })
  }, [data.users, search, filterRole])

  return (
    <div className="admin-users">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Users</h1>
          <p className="admin-page-sub">{data.total} registered {data.total === 1 ? 'account' : 'accounts'}</p>
        </div>
      </div>

      {/* Stat tiles */}
      <div className="admin-stats-grid" style={{ marginBottom: 24 }}>
        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
            </svg>
          </div>
          <div className="admin-stat-info">
            <span className="admin-stat-value">{data.total}</span>
            <span className="admin-stat-label">Total Accounts</span>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon--blue">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <div className="admin-stat-info">
            <span className="admin-stat-value">{data.customers}</span>
            <span className="admin-stat-label">Customers</span>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon--green">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <div className="admin-stat-info">
            <span className="admin-stat-value">{data.admins}</span>
            <span className="admin-stat-label">Admins</span>
          </div>
        </div>
      </div>

      <div className="admin-toolbar">
        <div className="admin-search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input type="text" placeholder="Search by name, email or phone…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="admin-filter-tabs">
          {['all', 'customer', 'admin'].map((r) => (
            <button
              key={r}
              className={`admin-filter-tab ${filterRole === r ? 'active' : ''}`}
              onClick={() => setFilterRole(r)}
            >
              {r === 'all' ? 'All' : r === 'customer' ? 'Customers' : 'Admins'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="admin-empty-state"><p>Loading users…</p></div>
      ) : error ? (
        <div className="admin-empty-state"><h2>{error}</h2></div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Pricing</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => {
                const adj = adjLabel(u.priceAdjustment)
                return (
                  <tr key={u._id}>
                    <td>
                      <div className="admin-table-product">
                        <div className="admin-user-avatar">{initials(u.name)}</div>
                        <span className="admin-table-name">{u.name || '—'}</span>
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td>{u.phone || '—'}</td>
                    <td>
                      <span className={`admin-badge ${u.role === 'admin' ? 'admin-badge--gold' : 'admin-badge--blue'}`}>
                        {u.role === 'admin' ? 'Admin' : 'Customer'}
                      </span>
                    </td>
                    <td>{fmtDate(u.createdAt)}</td>
                    <td>
                      <button
                        type="button"
                        className={`admin-pricing-pill ${adj ? (u.priceAdjustment.mode === 'markup' ? 'is-markup' : 'is-discount') : ''}`}
                        onClick={() => openEditor(u)}
                      >
                        {adj || 'Set'}
                      </button>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr><td colSpan="6" className="admin-table-empty">No users found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Per-customer price adjustment modal */}
      {editUser && (
        <div className="admin-modal-overlay" onClick={(e) => e.target === e.currentTarget && setEditUser(null)}>
          <div className="admin-modal admin-pricing-modal">
            <h3>Price for {editUser.name || editUser.email}</h3>
            <p className="admin-pricing-note">
              Applies to every price this customer sees while logged in. Overrides any sitewide sale for them.
            </p>

            <div className="admin-pricing-row">
              <span className="admin-pricing-label">Mode</span>
              <div className="admin-pricing-modes">
                <button type="button" className={`admin-pricing-mode ${editMode === 'discount' ? 'active' : ''}`} onClick={() => setEditMode('discount')}>− Discount</button>
                <button type="button" className={`admin-pricing-mode ${editMode === 'markup' ? 'active' : ''}`} onClick={() => setEditMode('markup')}>+ Increase</button>
              </div>
            </div>

            <div className="admin-pricing-row">
              <span className="admin-pricing-label">Percent</span>
              <div className="admin-pricing-input">
                <input type="number" min="0" max="90" value={editPct} onChange={(e) => setEditPct(e.target.value)} placeholder="e.g. 10" autoFocus />
                <span>%</span>
              </div>
            </div>

            <div className="admin-modal-actions">
              <button className="admin-btn admin-btn--outline" onClick={() => saveAdjustment(true)} disabled={editBusy}>
                Clear
              </button>
              <button className="admin-btn admin-btn--primary" onClick={() => saveAdjustment(false)} disabled={editBusy}>
                {editBusy ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// PATCH helper (api.js has no patch method)
async function patchPricing(id, pct, mode) {
  const base = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api')
  const token = localStorage.getItem('eyzo-token') || localStorage.getItem('eyzo-admin-token')
  const res = await fetch(`${base}/admin/users/${id}/pricing`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ pct, mode }),
  })
  const d = await res.json()
  if (!res.ok) throw new Error(d.message || 'Update failed')
  return d
}
