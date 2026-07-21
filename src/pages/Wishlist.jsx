import { Link } from 'react-router-dom'
import { useWishlist } from '../context/WishlistContext'
import ProductCard from '../components/ProductCard'
import './Wishlist.css'

export default function Wishlist() {
  const { items, count, clearWishlist } = useWishlist()

  return (
    <main className="wishlist-page">
      <section className="wishlist-head">
        <div className="container">
          <p className="wishlist-eyebrow">Saved Pieces</p>
          <h1 className="wishlist-title">Your <em>Wishlist</em></h1>
          <p className="wishlist-sub">
            {count > 0
              ? 'The pieces you’ve set aside. They stay here until you’re ready.'
              : 'Tap the heart on any piece to save it here for later.'}
          </p>
          {count > 0 && (
            <button className="wishlist-clear" onClick={clearWishlist}>Clear wishlist</button>
          )}
        </div>
      </section>

      <section className="wishlist-body section">
        <div className="container">
          {count === 0 ? (
            <div className="wishlist-empty">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              <p>Your wishlist is empty.</p>
              <Link to="/shop" className="wishlist-shop-btn">Browse the collection &rarr;</Link>
            </div>
          ) : (
            <div className="wishlist-grid">
              {items.map((p) => (
                <ProductCard key={p._id || p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
