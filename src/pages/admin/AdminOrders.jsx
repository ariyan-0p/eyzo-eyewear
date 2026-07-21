import { useState, useEffect, useMemo } from 'react'
import { api, getImageUrl } from '../../utils/api'
import { formatPrice } from '../../utils/formatPrice'

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']
const STATUS_LABEL = {
  pending: 'Pending', confirmed: 'Confirmed', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled',
}

const fmtDate = (d) => {
  try { return new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) }
  catch { return '—' }
}

export default function AdminOrders() {
  const [data, setData] = useState({ orders: [], total: 0, counts: {}, revenue: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [busyId, setBusyId] = useState(null)

  const load = () => {
    setLoading(true)
    api.get('/orders')
      .then((res) => { setData(res); setError('') })
      .catch((err) => setError(err?.message || 'Failed to load orders'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const filtered = useMemo(
    () => (data.orders || []).filter((o) => filter === 'all' || o.status === filter),
    [data.orders, filter]
  )

  const changeStatus = async (id, status) => {
    setBusyId(id)
    try {
      const updated = await patchStatus(id, status)
      setData((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o._id === id ? updated : o)),
      }))
    } catch (e) {
      alert('Could not update status: ' + (e?.message || ''))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="admin-orders">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Orders</h1>
          <p className="admin-page-sub">{data.total} total &middot; &#8377;{formatPrice(data.revenue || 0)} lifetime value</p>
        </div>
      </div>

      <div className="admin-toolbar admin-toolbar--secondary">
        <span className="admin-toolbar-label">Status</span>
        <div className="admin-filter-tabs">
          {['all', ...STATUSES].map((s) => (
            <button key={s} className={`admin-filter-tab ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>
              {s === 'all' ? 'All' : STATUS_LABEL[s]}
              {s !== 'all' && data.counts?.[s] ? ` (${data.counts[s]})` : ''}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="admin-empty-state"><p>Loading orders…</p></div>
      ) : error ? (
        <div className="admin-empty-state"><h2>{error}</h2></div>
      ) : filtered.length === 0 ? (
        <div className="admin-empty-state"><h2>No orders {filter !== 'all' ? `(${STATUS_LABEL[filter]})` : 'yet'}</h2></div>
      ) : (
        <div className="admin-order-list">
          {filtered.map((o) => (
            <div key={o._id} className="admin-order-card">
              <div className="admin-order-card-head">
                <div>
                  <span className="admin-order-num">{o.orderNumber}</span>
                  <span className="admin-order-when">{fmtDate(o.createdAt)}</span>
                </div>
                <select
                  className="admin-order-status-select"
                  value={o.status}
                  disabled={busyId === o._id}
                  onChange={(e) => changeStatus(o._id, e.target.value)}
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                </select>
              </div>

              <div className="admin-order-card-body">
                <div className="admin-order-customer">
                  <span className="admin-order-cust-name">{o.contact?.name || o.user?.name || '—'}</span>
                  <span className="admin-order-cust-line">{o.contact?.phone || o.user?.phone || '—'}</span>
                  <span className="admin-order-cust-line">{o.user?.email || o.contact?.email || ''}</span>
                  {o.contact?.address && (
                    <span className="admin-order-cust-line">
                      {[o.contact.address, o.contact.city, o.contact.pincode].filter(Boolean).join(', ')}
                    </span>
                  )}
                  {o.contact?.notes && <span className="admin-order-cust-note">“{o.contact.notes}”</span>}
                </div>

                <div className="admin-order-items">
                  {o.items.map((it, idx) => {
                    const img = getImageUrl(it.image)
                    return (
                      <div key={idx} className="admin-order-item">
                        <div className="admin-order-item-thumb">{img ? <img src={img} alt="" /> : <span>◇</span>}</div>
                        <span className="admin-order-item-name">
                          {(it.brand ? it.brand + ' · ' : '') + (it.name || it.modelNumber || 'Item')} ×{it.quantity}
                          {it.tint ? <span className="admin-order-item-tint"> · Lens: {it.tint}</span> : ''}
                        </span>
                        <span className="admin-order-item-price">&#8377;{formatPrice(it.price * it.quantity)}</span>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="admin-order-card-foot">
                <span>Total</span>
                <span className="admin-order-total">&#8377;{formatPrice(o.total)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// Minimal PATCH helper reusing the auth token (api.js has no patch method)
async function patchStatus(id, status) {
  const base = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api')
  const token = localStorage.getItem('eyzo-token') || localStorage.getItem('eyzo-admin-token')
  const res = await fetch(`${base}/orders/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status }),
  })
  const d = await res.json()
  if (!res.ok) throw new Error(d.message || 'Update failed')
  return d
}
