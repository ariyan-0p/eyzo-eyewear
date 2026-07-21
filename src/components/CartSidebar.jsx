import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useSiteSale } from '../context/SiteSaleContext'
import { computePrice } from '../utils/pricing'
import { SpecsIcon } from './SpecsIcon'
import { formatPrice } from '../utils/formatPrice'
import { getImageUrl } from '../utils/api'
import CheckoutModal from './CheckoutModal'
import './CartSidebar.css'

export default function CartSidebar() {
  const { items, isOpen, setCartOpen, removeItem, updateQuantity, total, totalOriginal, savings, itemCount } = useCart()
  const { siteSale } = useSiteSale()
  const [checkoutOpen, setCheckoutOpen] = useState(false)

  const priceFor = (item) => computePrice(item, siteSale)
  const hasDiscount = (item) => priceFor(item).discountPct > 0
  const effective = (item) => priceFor(item).effective

  return (
    <>
      <div className={`cart-overlay ${isOpen ? 'open' : ''}`} onClick={() => setCartOpen(false)} />
      <aside className={`cart-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <div>
            <h3 className="cart-title">Your Selections</h3>
            <span className="cart-count">{itemCount} {itemCount === 1 ? 'piece' : 'pieces'}</span>
          </div>
          <button className="cart-close" onClick={() => setCartOpen(false)} aria-label="Close cart">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="cart-items">
          {items.length === 0 ? (
            <div className="cart-empty">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--text-muted)' }}>
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 01-8 0" />
              </svg>
              <p>Your cart is empty</p>
              <span>Explore our collection to find your perfect pair</span>
            </div>
          ) : (
            items.map(item => (
              <div key={item._id || item.id} className="cart-item">
                <Link
                  to={`/product/${item._id || item.id}`}
                  className="cart-item-image"
                  style={{ background: item.gradient }}
                  onClick={() => setCartOpen(false)}
                >
                  {getImageUrl(item.image) ? (
                    <img src={getImageUrl(item.image)} alt={item.name} className="cart-item-img" />
                  ) : (
                    <SpecsIcon type={item.category} size={32} className="cart-item-specs" />
                  )}
                </Link>
                <div className="cart-item-info">
                  <Link
                    to={`/product/${item._id || item.id}`}
                    className="cart-item-name"
                    onClick={() => setCartOpen(false)}
                  >
                    {item.name}
                  </Link>
                  {item.tint && (
                    <span className="cart-item-tint">
                      <span className="cart-item-tint-dot" style={{ background: item.tint.swatch }} />
                      Lens: {item.tint.name}
                    </span>
                  )}
                  <p className="cart-item-tagline">{item.tagline}</p>
                  <div className="cart-item-bottom">
                    <div className="cart-qty">
                      <button onClick={() => updateQuantity(item._id || item.id, item.quantity - 1)}>−</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item._id || item.id, item.quantity + 1)}>+</button>
                    </div>
                    <div className="cart-item-prices">
                      {hasDiscount(item) && (
                        <span className="cart-item-price-old">&#8377;{formatPrice(item.price * item.quantity)}</span>
                      )}
                      <span className="cart-item-price">&#8377;{formatPrice(effective(item) * item.quantity)}</span>
                    </div>
                  </div>
                </div>
                <button className="cart-item-remove" onClick={() => removeItem(item._id || item.id)} aria-label="Remove item">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-footer">
            {savings > 0 && (
              <>
                <div className="cart-subtotal-row">
                  <span>Subtotal</span>
                  <span className="cart-subtotal-old">&#8377;{formatPrice(totalOriginal)}</span>
                </div>
                <div className="cart-subtotal-row cart-subtotal-row--savings">
                  <span>You save</span>
                  <span>&minus;&#8377;{formatPrice(savings)}</span>
                </div>
              </>
            )}
            <div className="cart-total">
              <span>Total</span>
              <span className="cart-total-price">&#8377;{formatPrice(total)}</span>
            </div>
            <button
              className="btn-primary cart-checkout"
              onClick={() => { setCartOpen(false); setCheckoutOpen(true) }}
            >
              Checkout
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
          </div>
        )}
      </aside>

      <CheckoutModal open={checkoutOpen} onClose={() => setCheckoutOpen(false)} />
    </>
  )
}
