import { useCart } from '../context/CartContext'
import { SpecsIcon } from './SpecsIcon'
import { formatPrice } from '../utils/formatPrice'
function getImageUrl(path) {
  if (!path) return ''
  if (path.startsWith('http') || path.startsWith('data:')) return path
  return ''
}
import './CartSidebar.css'

export default function CartSidebar() {
  const { items, isOpen, setCartOpen, removeItem, updateQuantity, total, itemCount } = useCart()

  return (
    <>
      <div className={`cart-overlay ${isOpen ? 'open' : ''}`} onClick={() => setCartOpen(false)} />
      <aside className={`cart-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <div>
            <h3 className="cart-title">Your Cart</h3>
            <span className="cart-count">{itemCount} {itemCount === 1 ? 'item' : 'items'}</span>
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
                <div className="cart-item-image" style={{ background: item.gradient }}>
                  {getImageUrl(item.image) ? (
                    <img src={getImageUrl(item.image)} alt={item.name} className="cart-item-img" />
                  ) : (
                    <SpecsIcon type={item.category} size={32} className="cart-item-specs" />
                  )}
                </div>
                <div className="cart-item-info">
                  <h4 className="cart-item-name">{item.name}</h4>
                  <p className="cart-item-tagline">{item.tagline}</p>
                  <div className="cart-item-bottom">
                    <div className="cart-qty">
                      <button onClick={() => updateQuantity(item._id || item.id, item.quantity - 1)}>−</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item._id || item.id, item.quantity + 1)}>+</button>
                    </div>
                    <span className="cart-item-price">&#8377;{formatPrice(item.price * item.quantity)}</span>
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
            <div className="cart-total">
              <span>Total</span>
              <span className="cart-total-price">&#8377;{formatPrice(total)}</span>
            </div>
            <button className="btn-primary cart-checkout">
              Checkout
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
          </div>
        )}
      </aside>
    </>
  )
}
