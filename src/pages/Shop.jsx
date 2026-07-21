import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useProducts } from '../context/ProductContext'
import ProductCard from '../components/ProductCard'
import { searchProducts } from '../utils/searchProducts'
import { getCreatedMs } from '../utils/productTime'
import './Shop.css'

const GENDERS = [
  { value: 'all', label: 'All' },
  { value: 'men', label: 'Men' },
  { value: 'women', label: 'Women' },
  { value: 'unisex', label: 'Unisex' },
  { value: 'kids', label: 'Kids' },
]

const SHAPES = [
  { value: 'all', label: 'All Shapes' },
  { value: 'aviator', label: 'Aviator' },
  { value: 'wayfarer', label: 'Wayfarer' },
  { value: 'round', label: 'Round' },
  { value: 'square', label: 'Square' },
  { value: 'cat-eye', label: 'Cat-eye' },
  { value: 'geometric', label: 'Geometric' },
  { value: 'oval', label: 'Oval' },
  { value: 'navigator', label: 'Navigator' },
  { value: 'rectangle', label: 'Rectangle' },
]

const FRAME_TYPES = ['full-frame', 'semi-frame', 'rimless', 'browline']
const LENS_TYPES = ['photochromic', 'polarized', 'tinted', 'gradient', 'mirrored', 'anti-reflective', 'blue-light', 'uv-400', 'clear']
const MATERIALS = ['acetate', 'titanium', 'metal', 'wood', 'stainless-steel', 'aluminum', 'tr-90']
// Fixed colour lists — mirror the admin product-form chips
const FRAME_COLORS = ['black', 'brown', 'crystal clear', 'gold']
const LENS_COLORS = ['black', 'brown', 'dark grey', 'dark brown', 'clear']

const cap = (s) => s ? s[0].toUpperCase() + s.slice(1).replace(/-/g, ' ') : ''
const arrField = (val) => Array.isArray(val) ? val : (val ? [val] : [])

export default function Shop() {
  const { products, categoryFilterList } = useProducts()
  const [searchParams, setSearchParams] = useSearchParams()

  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || 'all')
  const [activeGender, setActiveGender] = useState(searchParams.get('gender') || 'all')
  const [activeShape, setActiveShape] = useState(searchParams.get('shape') || 'all')
  const [activeMaterial, setActiveMaterial] = useState(searchParams.get('material') || 'all')
  const [activeFrameType, setActiveFrameType] = useState(searchParams.get('frameType') || 'all')
  const [activeLensType, setActiveLensType] = useState(searchParams.get('lensType') || 'all')
  const [activeFrameColor, setActiveFrameColor] = useState(searchParams.get('frameColor') || 'all')
  const [activeLensColor, setActiveLensColor] = useState(searchParams.get('lensColor') || 'all')
  const [activeBrand, setActiveBrand] = useState(searchParams.get('brand') || '')
  const [activeAvailability, setActiveAvailability] = useState(searchParams.get('availability') || 'all') // all | instock | outofstock
  const [newOnly, setNewOnly] = useState(searchParams.get('new') === '1')
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '')
  const [sortBy, setSortBy] = useState('featured')
  const [drawerOpen, setDrawerOpen] = useState(false)

  // Keep filters in sync if URL changes externally (e.g., mega-menu clicks)
  useEffect(() => {
    setActiveCategory(searchParams.get('category') || 'all')
    setActiveGender(searchParams.get('gender') || 'all')
    setActiveShape(searchParams.get('shape') || 'all')
    setActiveMaterial(searchParams.get('material') || 'all')
    setActiveFrameType(searchParams.get('frameType') || 'all')
    setActiveLensType(searchParams.get('lensType') || 'all')
    setActiveFrameColor(searchParams.get('frameColor') || 'all')
    setActiveLensColor(searchParams.get('lensColor') || 'all')
    setActiveBrand(searchParams.get('brand') || '')
    setActiveAvailability(searchParams.get('availability') || 'all')
    setNewOnly(searchParams.get('new') === '1')
    setSearchQuery(searchParams.get('q') || '')
  }, [searchParams])

  // Lock body scroll while drawer open
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [drawerOpen])

  const filtered = useMemo(() => {
    let list = [...products]

    if (activeCategory !== 'all') {
      list = list.filter(p => arrField(p.category).includes(activeCategory))
    }
    if (activeGender !== 'all') {
      list = list.filter(p => {
        const g = arrField(p.gender)
        if (g.length === 0) return activeGender === 'unisex'
        // Unisex products show up in men, women AND unisex filters.
        if (activeGender === 'men' || activeGender === 'women') {
          return g.includes(activeGender) || g.includes('unisex')
        }
        return g.includes(activeGender)
      })
    }
    if (activeShape !== 'all') {
      list = list.filter(p => arrField(p.shape).includes(activeShape))
    }
    if (activeMaterial !== 'all') {
      list = list.filter(p => arrField(p.materials).includes(activeMaterial))
    }
    if (activeFrameType !== 'all') {
      list = list.filter(p => arrField(p.frameType).includes(activeFrameType))
    }
    if (activeLensType !== 'all') {
      list = list.filter(p => arrField(p.lensType).includes(activeLensType))
    }
    if (activeFrameColor !== 'all') {
      list = list.filter(p => {
        const fc = arrField(p.frameColors).length ? arrField(p.frameColors) : arrField(p.colors)
        return fc.includes(activeFrameColor)
      })
    }
    if (activeLensColor !== 'all') {
      list = list.filter(p => arrField(p.lensColors).includes(activeLensColor))
    }
    if (activeBrand) {
      list = list.filter(p => (p.brand || '').toLowerCase() === activeBrand.toLowerCase())
    }
    if (activeAvailability === 'instock') {
      list = list.filter(p => p.inStock !== false)
    } else if (activeAvailability === 'outofstock') {
      list = list.filter(p => p.inStock === false)
    }
    if (newOnly) {
      list = list.filter(p => p.isNew === true)
    }
    if (searchQuery.trim()) {
      // Use the shared comprehensive search (matches colours, materials, features, etc.)
      list = searchProducts(list, searchQuery)
    }

    switch (sortBy) {
      case 'price-low': return list.sort((a, b) => (a.discountedPrice ?? a.price) - (b.discountedPrice ?? b.price))
      case 'price-high': return list.sort((a, b) => (b.discountedPrice ?? b.price) - (a.discountedPrice ?? a.price))
      // "Newest" shows ONLY products tagged as New (admin-controlled), ordered
      // most-recent first — not the whole catalogue sorted by date.
      case 'newest': return list
        .filter((p) => p.isNew)
        .sort((a, b) => getCreatedMs(b) - getCreatedMs(a))
      default: return list.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0))
    }
  }, [products, activeCategory, activeGender, activeShape, activeMaterial, activeFrameType, activeLensType, activeFrameColor, activeLensColor, activeBrand, activeAvailability, newOnly, searchQuery, sortBy])

  // Build dynamic option lists — union of the canonical preset + whatever is present on real products
  const buildOptions = (preset, key) => {
    const set = new Set(preset)
    for (const p of products) for (const v of arrField(p[key])) if (v) set.add(v)
    return [{ value: 'all', label: `All ${cap(key)}` }, ...[...set].sort().map(v => ({ value: v, label: cap(v) }))]
  }

  const materialOptions = useMemo(() => buildOptions(MATERIALS, 'materials'), [products])
  const frameTypeOptions = useMemo(() => buildOptions(FRAME_TYPES, 'frameType'), [products])
  const lensTypeOptions = useMemo(() => buildOptions(LENS_TYPES, 'lensType'), [products])

  const availableBrands = useMemo(() => {
    const set = new Set()
    for (const p of products) if (p.brand) set.add(p.brand.trim())
    return [...set].sort()
  }, [products])

  // Filter colours come from the fixed admin lists (not every value typed on a product)
  const availableFrameColors = FRAME_COLORS
  const availableLensColors = LENS_COLORS

  const updateParam = (key, value, defaultValue = 'all') => {
    const next = new URLSearchParams(searchParams)
    if (!value || value === defaultValue) next.delete(key)
    else next.set(key, value)
    // replace:true → filter changes don't pollute history, scroll stays put
    setSearchParams(next, { replace: true })
  }

  const clearAll = () => setSearchParams({}, { replace: true })

  const activeCount =
    (activeCategory !== 'all' ? 1 : 0) +
    (activeGender !== 'all' ? 1 : 0) +
    (activeShape !== 'all' ? 1 : 0) +
    (activeMaterial !== 'all' ? 1 : 0) +
    (activeFrameType !== 'all' ? 1 : 0) +
    (activeLensType !== 'all' ? 1 : 0) +
    (activeFrameColor !== 'all' ? 1 : 0) +
    (activeLensColor !== 'all' ? 1 : 0) +
    (activeBrand ? 1 : 0) +
    (activeAvailability !== 'all' ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0)

  const hasAnyFilter = activeCount > 0

  // Render helper for a chip-row inside the drawer
  const ChipRow = ({ label, options, value, onPick, valueKey = 'value', labelKey = 'label' }) => (
    <div className="shop-drawer-section">
      <span className="shop-drawer-section-title">{label}</span>
      <div className="shop-drawer-chips">
        {options.map((o) => {
          const v = typeof o === 'string' ? o : o[valueKey]
          const l = typeof o === 'string' ? cap(o) : o[labelKey]
          return (
            <button
              key={v}
              type="button"
              className={`shop-drawer-chip ${value === v ? 'active' : ''}`}
              onClick={() => onPick(v)}
            >
              {l}
            </button>
          )
        })}
      </div>
    </div>
  )

  return (
    <main className="shop">
      <section className="shop-content section">
        <div className="container">
          {/* Category / context heading — shows what slice user is browsing */}
          {(() => {
            const cat = activeCategory !== 'all' ? categoryFilterList.find((c) => c.slug === activeCategory) : null
            const heading =
              newOnly && cat?.name
                ? `New ${cat.name}`
                : newOnly
                ? 'New Arrivals'
                : activeBrand
                ? activeBrand
                : cat?.name
                ? cat.name
                : activeGender !== 'all'
                ? `${cap(activeGender)} Eyewear`
                : 'The Collection'
            const sub =
              newOnly
                ? 'The latest silhouettes added to the atelier this season.'
                : activeBrand
                ? 'Every piece from this house, in one place.'
                : cat?.description
                ? cat.description
                : 'Authenticated by hand, presented in good faith.'
            return (
              <header className="shop-heading">
                <p className="shop-heading-eyebrow">Curated by Eyzo</p>
                <h1 className="shop-heading-title">{heading}</h1>
                <p className="shop-heading-sub">{sub}</p>
              </header>
            )
          })()}

          {/* Compact toolbar — Filters button + sort + count */}
          <div className="shop-topbar">
            <button
              type="button"
              className="shop-filters-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open filters"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
              <span>Filters</span>
              {activeCount > 0 && <span className="shop-filters-count">{activeCount}</span>}
            </button>

            <div className="shop-sort">
              <label className="shop-sort-label">Sort</label>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="shop-sort-select">
                <option value="featured">Relevance</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="newest">Newest</option>
              </select>
            </div>
          </div>

          {/* Active-filter pills (compact, in-page) */}
          {hasAnyFilter && (
            <div className="shop-active-pills">
              {activeCategory !== 'all' && (
                <button className="shop-pill" onClick={() => updateParam('category', 'all')}>
                  {cap(activeCategory)} &times;
                </button>
              )}
              {activeGender !== 'all' && (
                <button className="shop-pill" onClick={() => updateParam('gender', 'all')}>
                  {cap(activeGender)} &times;
                </button>
              )}
              {activeShape !== 'all' && (
                <button className="shop-pill" onClick={() => updateParam('shape', 'all')}>
                  {cap(activeShape)} &times;
                </button>
              )}
              {activeFrameType !== 'all' && (
                <button className="shop-pill" onClick={() => updateParam('frameType', 'all')}>
                  {cap(activeFrameType)} &times;
                </button>
              )}
              {activeLensType !== 'all' && (
                <button className="shop-pill" onClick={() => updateParam('lensType', 'all')}>
                  {cap(activeLensType)} &times;
                </button>
              )}
              {activeMaterial !== 'all' && (
                <button className="shop-pill" onClick={() => updateParam('material', 'all')}>
                  {cap(activeMaterial)} &times;
                </button>
              )}
              {activeFrameColor !== 'all' && (
                <button className="shop-pill" onClick={() => updateParam('frameColor', 'all')}>
                  {cap(activeFrameColor)} &times;
                </button>
              )}
              {activeLensColor !== 'all' && (
                <button className="shop-pill" onClick={() => updateParam('lensColor', 'all')}>
                  {cap(activeLensColor)} &times;
                </button>
              )}
              {activeBrand && (
                <button className="shop-pill" onClick={() => updateParam('brand', '', '')}>
                  {activeBrand} &times;
                </button>
              )}
              {activeAvailability !== 'all' && (
                <button className="shop-pill" onClick={() => updateParam('availability', 'all')}>
                  {activeAvailability === 'instock' ? 'In stock' : 'On request'} &times;
                </button>
              )}
              {searchQuery.trim() && (
                <button className="shop-pill" onClick={() => updateParam('q', '')}>
                  &ldquo;{searchQuery}&rdquo; &times;
                </button>
              )}
              <button className="shop-clear-btn" onClick={clearAll}>Clear all</button>
            </div>
          )}

          <div className="shop-grid">
            {filtered.map((product, i) => (
              <div key={product._id || product.id} style={{ animationDelay: `${i * 0.08}s` }} className="shop-grid-item">
                <ProductCard product={product} />
              </div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="shop-empty">
              <p>No pieces match these filters.</p>
              {hasAnyFilter && <button className="btn-outline" onClick={clearAll} style={{ marginTop: '20px' }}>Clear filters</button>}
            </div>
          )}
        </div>
      </section>

      {/* Filters drawer */}
      {drawerOpen && (
        <>
          <div className="shop-drawer-backdrop" onClick={() => setDrawerOpen(false)} />
          <aside className="shop-drawer" role="dialog" aria-label="Filters">
            <div className="shop-drawer-head">
              <span className="shop-drawer-title">Filters {activeCount > 0 && <em>· {activeCount}</em>}</span>
              <button className="shop-drawer-close" onClick={() => setDrawerOpen(false)} aria-label="Close">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="shop-drawer-body">
              <ChipRow
                label="Category"
                options={categoryFilterList.map(c => ({ value: c.slug, label: c.label }))}
                value={activeCategory}
                onPick={(v) => updateParam('category', v)}
              />

              <ChipRow
                label="Gender"
                options={GENDERS}
                value={activeGender}
                onPick={(v) => updateParam('gender', v)}
              />

              {availableBrands.length > 0 && (
                <ChipRow
                  label="Brand"
                  options={[{ value: '', label: 'All Brands' }, ...availableBrands.map(b => ({ value: b, label: b }))]}
                  value={activeBrand}
                  onPick={(v) => updateParam('brand', v, '')}
                />
              )}

              <ChipRow
                label="Shape"
                options={SHAPES}
                value={activeShape}
                onPick={(v) => updateParam('shape', v)}
              />

              <ChipRow
                label="Frame Type"
                options={frameTypeOptions}
                value={activeFrameType}
                onPick={(v) => updateParam('frameType', v)}
              />

              <ChipRow
                label="Lens Type"
                options={lensTypeOptions}
                value={activeLensType}
                onPick={(v) => updateParam('lensType', v)}
              />

              <ChipRow
                label="Material"
                options={materialOptions}
                value={activeMaterial}
                onPick={(v) => updateParam('material', v)}
              />

              {availableFrameColors.length > 0 && (
                <ChipRow
                  label="Frame Colour"
                  options={[{ value: 'all', label: 'All Frame Colours' }, ...availableFrameColors.map(c => ({ value: c, label: cap(c) }))]}
                  value={activeFrameColor}
                  onPick={(v) => updateParam('frameColor', v)}
                />
              )}

              {availableLensColors.length > 0 && (
                <ChipRow
                  label="Lens Colour"
                  options={[{ value: 'all', label: 'All Lens Colours' }, ...availableLensColors.map(c => ({ value: c, label: cap(c) }))]}
                  value={activeLensColor}
                  onPick={(v) => updateParam('lensColor', v)}
                />
              )}

              <ChipRow
                label="Availability"
                options={[
                  { value: 'all', label: 'All' },
                  { value: 'instock', label: 'In stock' },
                  { value: 'outofstock', label: 'On request' },
                ]}
                value={activeAvailability}
                onPick={(v) => updateParam('availability', v)}
              />
            </div>

            <div className="shop-drawer-foot">
              <button className="shop-drawer-clear" onClick={clearAll} disabled={!hasAnyFilter}>Clear all</button>
              <button className="shop-drawer-apply" onClick={() => setDrawerOpen(false)}>
                Show Results
              </button>
            </div>
          </aside>
        </>
      )}
    </main>
  )
}
