import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api, getImageUrl } from '../utils/api'
import { formatPrice } from '../utils/formatPrice'
import './Auth.css'

const STATUS_LABEL = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

const fmtDate = (d) => {
  try {
    return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  } catch { return '' }
}

export default function Account() {
  const { user, logout, updateProfile, openAuthModal } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(true)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      await updateProfile({ name, phone })
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  useEffect(() => {
    if (!user) {
      navigate('/')
      openAuthModal('login')
    }
  }, [user, navigate, openAuthModal])

  useEffect(() => {
    if (!user) return
    let cancelled = false
    setOrdersLoading(true)
    api.get('/orders/mine')
      .then((res) => { if (!cancelled) setOrders(Array.isArray(res) ? res : []) })
      .catch(() => { if (!cancelled) setOrders([]) })
      .finally(() => { if (!cancelled) setOrdersLoading(false) })
    return () => { cancelled = true }
  }, [user])

  if (!user) return null

  return (
    <main className="account-page">
      <div className="container">
        <div className="account-header">
          <p className="section-label" style={{ justifyContent: 'center' }}>My Account</p>
          <h1 className="account-title">Welcome, {user.name}</h1>
          <p className="account-email">{user.email}</p>
        </div>

        <div className="account-grid">
          <div className="account-card">
            <h3 className="account-card-title">Profile Details</h3>
            <form onSubmit={handleSave} className="account-form">
              <div className="auth-field">
                <label>Full Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="auth-field">
                <label>Email</label>
                <input type="email" value={user.email} disabled className="auth-input-disabled" />
              </div>
              <div className="auth-field">
                <label>Phone</label>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" />
              </div>
              {error && <p className="auth-error">{error}</p>}
              {saved && <p className="account-saved">Profile updated successfully</p>}
              <button type="submit" className="auth-submit" disabled={saving} style={{ marginTop: 8 }}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>

          <div className="account-side">
            <div className="account-card">
              <h3 className="account-card-title">Account</h3>
              <div className="account-info-row">
                <span className="account-info-label">Member since</span>
                <span className="account-info-value">
                  {user.createdAt ? new Date(user.createdAt).getFullYear() : new Date().getFullYear()}
                </span>
              </div>
            </div>

            <button className="account-logout" onClick={handleLogout}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
              </svg>
              Sign Out
            </button>
          </div>
        </div>

        {/* ===== My Orders ===== */}
        <div className="account-orders">
          <h3 className="account-card-title">My Orders</h3>

          {ordersLoading ? (
            <p className="account-orders-empty">Loading your orders…</p>
          ) : orders.length === 0 ? (
            <div className="account-orders-empty">
              <p>You haven&apos;t placed any orders yet.</p>
              <Link to="/shop" className="account-orders-shop">Browse the collection &rarr;</Link>
            </div>
          ) : (
            <div className="account-orders-list">
              {orders.map((o) => (
                <div key={o._id} className="account-order">
                  <div className="account-order-head">
                    <div>
                      <span className="account-order-number">{o.orderNumber}</span>
                      <span className="account-order-date">{fmtDate(o.createdAt)}</span>
                    </div>
                    <span className={`account-order-status account-order-status--${o.status}`}>
                      {STATUS_LABEL[o.status] || o.status}
                    </span>
                  </div>

                  <div className="account-order-items">
                    {o.items.map((it, idx) => {
                      const img = getImageUrl(it.image)
                      return (
                        <div key={idx} className="account-order-item">
                          <div className="account-order-thumb">
                            {img ? <img src={img} alt={it.name} /> : <span>◇</span>}
                          </div>
                          <div className="account-order-item-info">
                            {it.brand && <span className="account-order-brand">{it.brand}</span>}
                            <span className="account-order-name">{it.name || it.modelNumber || 'Item'}</span>
                            <span className="account-order-qty">Qty {it.quantity} &middot; &#8377;{formatPrice(it.price)}</span>
                          </div>
                          <span className="account-order-line-total">&#8377;{formatPrice(it.price * it.quantity)}</span>
                        </div>
                      )
                    })}
                  </div>

                  <div className="account-order-foot">
                    <span>Total</span>
                    <span className="account-order-total">&#8377;{formatPrice(o.total)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
