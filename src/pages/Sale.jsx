import { useMemo, useState } from 'react'
import { useProducts } from '../context/ProductContext'
import { useSiteSale } from '../context/SiteSaleContext'
import { computePrice } from '../utils/pricing'
import ProductCard from '../components/ProductCard'
import './Sale.css'

export default function Sale() {
  const { products } = useProducts()
  const { siteSale } = useSiteSale()
  const [sortBy, setSortBy] = useState('discount')

  const onSale = useMemo(() => {
    // Only per-product discounts qualify here — a sitewide markup is NOT a sale.
    const list = products.filter((p) => computePrice(p, siteSale).discountPct > 0)

    const discountPct = (p) => computePrice(p, siteSale).discountPct
    const effective = (p) => computePrice(p, siteSale).effective

    switch (sortBy) {
      case 'price-low':
        return [...list].sort((a, b) => effective(a) - effective(b))
      case 'price-high':
        return [...list].sort((a, b) => effective(b) - effective(a))
      case 'newest':
        return [...list].sort(
          (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        )
      case 'discount':
      default:
        return [...list].sort((a, b) => discountPct(b) - discountPct(a))
    }
  }, [products, sortBy, siteSale])

  return (
    <main className="sale-page">
      <section className="sale-hero">
        <div className="container">
          <p className="sale-eyebrow">Limited Edit</p>
          <h1 className="sale-title">The <em>Sale</em></h1>
          <p className="sale-sub">
            A curated edit of pieces at house-direct prices. While stocks last.
          </p>
        </div>
      </section>

      <section className="sale-body section">
        <div className="container">
          <div className="sale-toolbar">
            <span className="sale-count">
              On offer
            </span>
            <div className="sale-sort">
              <label className="sale-sort-label">Sort</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="sale-sort-select"
              >
                <option value="discount">Biggest Discount</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="newest">Newest</option>
              </select>
            </div>
          </div>

          {onSale.length === 0 ? (
            <div className="sale-empty">
              <p>No pieces on sale at the moment. Come back soon — new offers go up weekly.</p>
            </div>
          ) : (
            <div className="sale-grid">
              {onSale.map((p) => (
                <ProductCard key={p._id || p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
