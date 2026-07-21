import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useSiteSale } from '../context/SiteSaleContext'
import { computePrice } from '../utils/pricing'
import { formatPrice } from '../utils/formatPrice'
import { api } from '../utils/api'
import './CheckoutModal.css'

const WHATSAPP = '919885370770'

export default function CheckoutModal({ open, onClose }) {
  const { items, total, savings, clearCart } = useCart()
  const { user, isAuthenticated, openAuthModal } = useAuth()
  const { siteSale } = useSiteSale()

  const [form, setForm] = useState({ name: '', phone: '', address: '', city: '', pincode: '', notes: '' })
  const [placing, setPlacing] = useState(false)
  const [placed, setPlaced] = useState(null) // the created order
  const [error, setError] = useState('')

  useEffect(() => {
    if (open && user) {
      setForm((f) => ({ ...f, name: f.name || user.name || '', phone: f.phone || user.phone || '' }))
    }
    if (!open) { setPlaced(null); setError('') }
  }, [open, user])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }))

  const orderItems = items.map((i) => {
    const { effective } = computePrice(i, siteSale)
    return {
      product: i._id || i.id,
      name: i.name,
      brand: i.brand,
      modelNumber: i.modelNumber,
      image: (Array.isArray(i.images) && i.images[0]) || i.image,
      price: effective,
      quantity: i.quantity,
      tint: i.tint?.name || '',
    }
  })

  const placeOrder = async (e) => {
    e.preventDefault()
    if (!isAuthenticated) { openAuthModal('login'); return }
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
      setError('Please fill name, phone and address.')
      return
    }
    setPlacing(true)
    setError('')
    try {
      const order = await api.post('/orders', {
        items: orderItems,
        total,
        savings,
        contact: {
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: user?.email || '',
          address: form.address.trim(),
          city: form.city.trim(),
          pincode: form.pincode.trim(),
          notes: form.notes.trim(),
        },
      })
      setPlaced(order)
      clearCart()
    } catch (err) {
      setError(err?.message || 'Could not place order. Please try again.')
    } finally {
      setPlacing(false)
    }
  }

  const waLink = () => {
    if (!placed) return `https://wa.me/${WHATSAPP}`
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://eyzo.in'
    const lines = [
      `Hello EYZO — I just placed order *${placed.orderNumber}*`,
      '',
    ]
    // One block per item: the line, then its product link (so the team can
    // open exactly what was ordered — every item, in order).
    placed.items.forEach((i) => {
      lines.push(`• ${i.brand || ''} ${i.name || ''} ×${i.quantity} — ₹${formatPrice(i.price * i.quantity)}`)
      if (i.tint) lines.push(`  Lens tint: ${i.tint}`)
      if (i.product) lines.push(`  ${origin}/product/${i.product}`)
    })
    lines.push(
      '',
      `Total: ₹${formatPrice(placed.total)}`,
      `Name: ${placed.contact?.name || ''}`,
      `Phone: ${placed.contact?.phone || ''}`,
    )
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`
  }

  return (
    <div className="checkout-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="checkout-modal" role="dialog" aria-label="Checkout">
        <div className="checkout-head">
          <h3>{placed ? 'Order Placed' : 'Checkout'}</h3>
          <button className="checkout-close" onClick={onClose} aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {placed ? (
          <div className="checkout-success">
            <div className="checkout-success-icon">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </div>
            <h4>Thank you, {placed.contact?.name?.split(' ')[0] || 'friend'}.</h4>
            <p className="checkout-success-sub">
              Your order <strong>{placed.orderNumber}</strong> has been received. Our atelier will reach out shortly to confirm and arrange delivery.
            </p>
            <a className="checkout-wa-btn" href={waLink()} target="_blank" rel="noopener noreferrer">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.6.1-.2.3-.7.9-.8 1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.1.2-.3.3-.4 0-.2 0-.3 0-.5 0-.1-.6-1.5-.8-2-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.3.3-1 .9-1 2.3 0 1.3 1 2.6 1.1 2.8.1.2 1.9 3 4.7 4.2.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.5-.3z"/><path d="M12 2a10 10 0 0 0-8.5 15.3L2 22l4.8-1.5A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-2.8.9.9-2.8-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>
              Send order on WhatsApp
            </a>
            <Link to="/account" className="checkout-orders-link" onClick={onClose}>View my orders &rarr;</Link>
          </div>
        ) : items.length === 0 ? (
          <div className="checkout-empty">
            <p>Your cart is empty.</p>
            <button className="checkout-submit" onClick={onClose}>Continue shopping</button>
          </div>
        ) : !isAuthenticated ? (
          <div className="checkout-empty">
            <p>Please sign in to place your order.</p>
            <button className="checkout-submit" onClick={() => { onClose(); openAuthModal('login') }}>Sign in to continue</button>
          </div>
        ) : (
          <form className="checkout-body" onSubmit={placeOrder}>
            <div className="checkout-summary">
              {items.map((i) => {
                const { effective } = computePrice(i, siteSale)
                return (
                  <div key={i._id || i.id} className="checkout-line">
                    <span className="checkout-line-name">{(i.brand ? i.brand + ' · ' : '') + (i.name || 'Item')} ×{i.quantity}</span>
                    <span className="checkout-line-price">&#8377;{formatPrice(effective * i.quantity)}</span>
                  </div>
                )
              })}
              <div className="checkout-line checkout-line--total">
                <span>Total</span>
                <span>&#8377;{formatPrice(total)}</span>
              </div>
            </div>

            <div className="checkout-fields">
              <div className="checkout-field">
                <label>Full Name *</label>
                <input type="text" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Your name" />
              </div>
              <div className="checkout-field">
                <label>Phone *</label>
                <input type="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="Mobile number" />
              </div>
              <div className="checkout-field checkout-field--full">
                <label>Address *</label>
                <input type="text" value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="House no, street, area" />
              </div>
              <div className="checkout-field">
                <label>City</label>
                <input type="text" value={form.city} onChange={(e) => set('city', e.target.value)} placeholder="City" />
              </div>
              <div className="checkout-field">
                <label>Pincode</label>
                <input type="text" value={form.pincode} onChange={(e) => set('pincode', e.target.value)} placeholder="6-digit pincode" />
              </div>
              <div className="checkout-field checkout-field--full">
                <label>Notes <span style={{ opacity: 0.5 }}>— optional</span></label>
                <input type="text" value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Anything we should know" />
              </div>
            </div>

            {error && <p className="checkout-error">{error}</p>}

            <button type="submit" className="checkout-submit" disabled={placing}>
              {placing ? 'Placing order…' : `Place Order — ₹${formatPrice(total)}`}
            </button>
            <p className="checkout-note">No online payment — our team confirms each order personally and arranges payment + delivery.</p>
          </form>
        )}
      </div>
    </div>
  )
}
