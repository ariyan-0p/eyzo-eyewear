import { useState, useRef, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useProducts } from '../../context/ProductContext'
import ImageEditor from '../../components/ImageEditor'

const EMPTY_PRODUCT = {
  name: '',
  tagline: '',
  brand: '',
  modelNumber: '',
  price: '',
  discountedPrice: '',
  category: [],
  gender: ['unisex'],
  shape: [],
  materials: [],
  frameType: [],
  lensType: [],
  frameColors: [],
  lensColors: [],
  description: '',
  features: [''],
  isNew: false,
  isFeatured: false,
  inStock: true,
}

const SHAPES = ['aviator', 'wayfarer', 'round', 'square', 'cat-eye', 'geometric', 'oval', 'navigator', 'rectangle']
const GENDERS = ['men', 'women', 'unisex', 'kids']
const MATERIALS = ['acetate', 'titanium', 'metal', 'wood', 'stainless-steel', 'aluminum', 'tr-90']
const FRAME_TYPES = ['full-frame', 'semi-frame', 'rimless', 'browline']
const LENS_TYPES = ['photochromic', 'polarized', 'tinted', 'gradient', 'mirrored', 'anti-reflective', 'blue-light', 'uv-400', 'clear']
const FRAME_COLORS = ['black', 'brown', 'crystal clear', 'gold']
const LENS_COLORS = ['black', 'brown', 'dark grey', 'dark brown', 'clear']

// Coerce legacy single-string values into arrays for the form state.
const toArr = (v) => (Array.isArray(v) ? v : v ? [v] : [])
const cap = (s) => s ? s[0].toUpperCase() + s.slice(1).replace(/-/g, ' ') : ''

function initialImages(existing) {
  if (!existing) return []
  if (Array.isArray(existing.images) && existing.images.length) return existing.images
  if (existing.image) return [existing.image]
  return []
}

export default function AdminProductForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { products, categories, addProduct, updateProduct, setProductImages, uploadProductMedia } = useProducts()
  const fileInputRef = useRef(null)

  const existing = isEdit ? products.find(p => (p._id || p.id) == id) : null

  const [form, setForm] = useState(() => {
    if (existing) {
      return {
        ...existing,
        brand: (existing.brand || '').toUpperCase(),
        price: String(existing.price),
        discountedPrice: existing.discountedPrice != null ? String(existing.discountedPrice) : '',
        features: existing.features.length ? existing.features : [''],
        category: toArr(existing.category),
        gender: toArr(existing.gender).length ? toArr(existing.gender) : ['unisex'],
        shape: toArr(existing.shape),
        materials: toArr(existing.materials),
        frameType: toArr(existing.frameType),
        lensType: toArr(existing.lensType),
        // Back-compat: if a legacy product only has `colors`, prefill it as frameColors
        frameColors: toArr(existing.frameColors).length
          ? toArr(existing.frameColors)
          : toArr(existing.colors),
        lensColors: toArr(existing.lensColors),
        inStock: existing.inStock !== false,
      }
    }
    return {
      ...EMPTY_PRODUCT,
      category: categories[0]?.slug ? [categories[0].slug] : [],
    }
  })

  // Toggle a value in an array form field
  const toggleArrayValue = (field, value) => {
    setForm((prev) => {
      const current = toArr(prev[field])
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value]
      return { ...prev, [field]: next }
    })
  }

  // Free-form tag-input (used for frameColors, lensColors)
  const [tagInputs, setTagInputs] = useState({ frameColors: '', lensColors: '' })
  const setTagInput = (field, value) => setTagInputs((p) => ({ ...p, [field]: value }))
  const addTag = (field) => {
    const v = (tagInputs[field] || '').trim().toLowerCase()
    if (!v) return
    setForm((prev) => {
      const current = toArr(prev[field])
      if (current.includes(v)) return prev
      return { ...prev, [field]: [...current, v] }
    })
    setTagInput(field, '')
  }
  const removeTag = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: toArr(prev[field]).filter((c) => c !== value) }))
  }
  const tagKeyDown = (field) => (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addTag(field)
    } else if (e.key === 'Backspace' && !(tagInputs[field] || '')) {
      const current = toArr(form[field])
      if (current.length) removeTag(field, current[current.length - 1])
    }
  }

  // Images live as cropped+compressed data URLs in order; first is hero.
  const [images, setImages] = useState(() => initialImages(existing))
  // Pending video / GIF files (uploaded after product save). { preview: blobURL, file: File, kind: 'video'|'image' }
  const [pendingMedia, setPendingMedia] = useState([])
  const mediaInputRef = useRef(null)
  const [editingFile, setEditingFile] = useState(null)
  const [fileQueue, setFileQueue] = useState([]) // pending files picked in multi-select
  const [replacingIndex, setReplacingIndex] = useState(null) // index being replaced, or null = append
  const [dragOverIndex, setDragOverIndex] = useState(null)
  const [draggingIndex, setDraggingIndex] = useState(null)

  const [saved, setSaved] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const set = (field, value) => setForm(prev => ({ ...prev, [field]: value }))

  // ---- Bulk auto-process: resize + composite-on-white to JPEG data URL ----
  // No crop UI, no per-file editor — used when picking many photos at once.
  const MAX_W = 1600
  const JPEG_Q = 0.85
  const readImage = (file) => new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = (e) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = reject
      img.src = e.target.result
    }
    r.onerror = reject
    r.readAsDataURL(file)
  })
  const processSingleFile = useCallback(async (file) => {
    const img = await readImage(file)
    const scale = Math.min(1, MAX_W / img.naturalWidth)
    const w = Math.round(img.naturalWidth * scale)
    const h = Math.round(img.naturalHeight * scale)
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, w, h)
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, w, h)
    return canvas.toDataURL('image/jpeg', JPEG_Q)
  }, [])

  const [bulkBusy, setBulkBusy] = useState(false)
  const handleFilesPicked = useCallback(async (fileList) => {
    if (!fileList || !fileList.length) return
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'))
    if (!files.length) return

    // Single file → open the full editor (crop + bg-removal + tweaks).
    if (files.length === 1) {
      setEditingFile(files[0])
      setFileQueue([])
      return
    }

    // Multiple files → auto-process in parallel, no editor.
    setBulkBusy(true)
    try {
      const results = await Promise.all(files.map((f) => processSingleFile(f).catch(() => null)))
      const good = results.filter(Boolean)
      setImages((prev) => [...prev, ...good])
    } catch (err) {
      console.error('Bulk image processing failed:', err)
      setSubmitError('Could not process one or more photos — try again with smaller files.')
    } finally {
      setBulkBusy(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }, [processSingleFile])

  const handleEditorSave = ({ dataUrl, size }) => {
    setImages((prev) => {
      if (replacingIndex != null) {
        const next = [...prev]
        next[replacingIndex] = dataUrl
        return next
      }
      return [...prev, dataUrl]
    })
    setEditingExistingSrc(null)
    setReplacingIndex(null)
    console.info(`[image-editor] saved ${(size / 1024).toFixed(0)}KB`)
    // If more files were queued from a multi-pick, open the next one.
    setFileQueue((queue) => {
      if (queue.length > 0) {
        const [next, ...rest] = queue
        setEditingFile(next)
        return rest
      }
      setEditingFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      return []
    })
  }

  const cancelEditor = () => {
    setEditingFile(null)
    setEditingExistingSrc(null)
    setReplacingIndex(null)
    setFileQueue([])
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  // Open editor with the EXISTING image loaded for re-crop / re-zoom.
  // User can also click "Change image" inside the editor to swap the source.
  const [editingExistingSrc, setEditingExistingSrc] = useState(null)
  const startReplace = (index) => {
    setReplacingIndex(index)
    setEditingExistingSrc(images[index] || null)
  }

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index))
  }

  const makeHero = (index) => {
    if (index === 0) return
    setImages(prev => {
      const next = [...prev]
      const [pulled] = next.splice(index, 1)
      next.unshift(pulled)
      return next
    })
  }

  const onThumbDragStart = (index) => setDraggingIndex(index)
  const onThumbDragOver = (e, index) => {
    e.preventDefault()
    setDragOverIndex(index)
  }
  const onThumbDrop = (e, index) => {
    e.preventDefault()
    if (draggingIndex === null || draggingIndex === index) {
      setDraggingIndex(null)
      setDragOverIndex(null)
      return
    }
    setImages(prev => {
      const next = [...prev]
      const [pulled] = next.splice(draggingIndex, 1)
      next.splice(index, 0, pulled)
      return next
    })
    setDraggingIndex(null)
    setDragOverIndex(null)
  }
  const onThumbDragEnd = () => {
    setDraggingIndex(null)
    setDragOverIndex(null)
  }

  const handleFeatureChange = (index, value) => {
    const next = [...form.features]
    next[index] = value
    set('features', next)
  }
  const addFeature = () => set('features', [...form.features, ''])
  const removeFeature = (index) => {
    if (form.features.length <= 1) return
    set('features', form.features.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setSubmitError('')

    try {
      const productData = {
        name: form.name,
        tagline: form.tagline,
        brand: (form.brand || '').trim().toUpperCase(),
        modelNumber: form.modelNumber || '',
        price: Number(form.price) || 0,
        discountedPrice: form.discountedPrice ? Number(form.discountedPrice) : null,
        category: toArr(form.category),
        gender: toArr(form.gender).length ? toArr(form.gender) : ['unisex'],
        shape: toArr(form.shape),
        materials: toArr(form.materials),
        frameType: toArr(form.frameType),
        lensType: toArr(form.lensType),
        frameColors: toArr(form.frameColors),
        lensColors: toArr(form.lensColors),
        inStock: form.inStock !== false,
        description: form.description,
        features: form.features.filter(f => f.trim()),
        isNew: form.isNew,
        isFeatured: form.isFeatured,
        gradient: 'linear-gradient(145deg, #e8e6e1, #d5d2cc, #c8c5bf)',
      }

      let savedProduct
      if (isEdit) {
        savedProduct = await updateProduct(id, productData)
      } else {
        savedProduct = await addProduct(productData)
      }

      const pid = savedProduct?._id || savedProduct?.id
      if (pid && images.length > 0) {
        try {
          await setProductImages(pid, images)
          // Then upload any pending video / GIF files — they get appended to the product's images array
          for (const m of pendingMedia) {
            try { await uploadProductMedia(pid, m.file) } catch (mErr) { console.error('media upload failed:', mErr) }
          }
          if (pendingMedia.length) {
            // Revoke blob URLs to free memory; the server URLs are now in the product record
            pendingMedia.forEach((m) => { try { URL.revokeObjectURL(m.preview) } catch {} })
            setPendingMedia([])
          }
        } catch (imgErr) {
          console.error('Image upload failed:', imgErr)
          throw new Error(`Product saved but some photos failed to upload: ${imgErr?.message || imgErr}`)
        }
      }

      setSaved(true)
      setTimeout(() => navigate('/admin/products'), 800)
    } catch (err) {
      console.error('Save failed:', err)
      const msg = err?.message || 'Save failed'
      if (msg.toLowerCase().includes('not authorized') || msg.toLowerCase().includes('invalid token')) {
        setSubmitError('Your session expired. Please log out and log in again.')
      } else {
        setSubmitError(msg)
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (isEdit && !existing) {
    return (
      <div className="admin-empty-state">
        <h2>Product not found</h2>
        <button className="admin-btn admin-btn--primary" onClick={() => navigate('/admin/products')}>
          Back to Products
        </button>
      </div>
    )
  }

  return (
    <div className="admin-product-form">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
          <p className="admin-page-sub">{isEdit ? `Editing ${existing?.name}` : 'Create a new product listing'}</p>
        </div>
        <button className="admin-btn admin-btn--outline" onClick={() => navigate('/admin/products')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
          </svg>
          Back
        </button>
      </div>

      {saved && (
        <div className="admin-toast">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          Product {isEdit ? 'updated' : 'created'} successfully
        </div>
      )}

      {submitError && (
        <div className="admin-toast admin-toast--error" role="alert">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="admin-form">
        <div className="admin-form-grid">
          <div className="admin-form-main">
            <div className="admin-card">
              <div className="admin-card-header"><h3>Basic Information</h3></div>
              <div className="admin-card-body">
                <div className="admin-field">
                  <label>Product Name <span style={{ opacity: 0.5, fontWeight: 400 }}>— optional</span></label>
                  <input type="text" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Ray-Ban Aviator Classic" />
                </div>
                <div className="admin-field-row">
                  <div className="admin-field">
                    <label>Brand <span style={{ opacity: 0.5, fontWeight: 400 }}>— optional · auto uppercase</span></label>
                    <input type="text" value={form.brand} onChange={(e) => set('brand', e.target.value.toUpperCase())} placeholder="e.g. RAY-BAN, PRADA, TOM FORD" style={{ textTransform: 'uppercase' }} />
                  </div>
                  <div className="admin-field">
                    <label>Model Number <span style={{ opacity: 0.5, fontWeight: 400 }}>— optional</span></label>
                    <input type="text" value={form.modelNumber} onChange={(e) => set('modelNumber', e.target.value)} placeholder="e.g. RB3025, TF5523" />
                  </div>
                </div>
                <div className="admin-field-row">
                  <div className="admin-field">
                    <label>Price (&#8377;)</label>
                    <input type="number" value={form.price} onChange={(e) => set('price', e.target.value)} placeholder="34999" min="0" required />
                  </div>
                  <div className="admin-field">
                    <label>Discounted Price (&#8377;) <span style={{ opacity: 0.5, fontWeight: 400 }}>— optional</span></label>
                    <input type="number" value={form.discountedPrice} onChange={(e) => set('discountedPrice', e.target.value)} placeholder="Leave blank for no discount" min="0" />
                  </div>
                </div>
                <div className="admin-field">
                  <label>Categories <span style={{ opacity: 0.5, fontWeight: 400 }}>— pick one or more</span></label>
                  <div className="admin-chip-group">
                    {categories.length === 0 && <span className="admin-empty-hint">No categories — add some first.</span>}
                    {categories.map(c => {
                      const active = toArr(form.category).includes(c.slug)
                      return (
                        <button
                          key={c._id}
                          type="button"
                          className={`admin-chip ${active ? 'active' : ''}`}
                          onClick={() => toggleArrayValue('category', c.slug)}
                        >
                          {c.name}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="admin-field">
                  <label>Gender <span style={{ opacity: 0.5, fontWeight: 400 }}>— pick one or more</span></label>
                  <div className="admin-chip-group">
                    {GENDERS.map(g => {
                      const active = toArr(form.gender).includes(g)
                      return (
                        <button
                          key={g}
                          type="button"
                          className={`admin-chip ${active ? 'active' : ''}`}
                          onClick={() => toggleArrayValue('gender', g)}
                        >
                          {cap(g)}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="admin-field">
                  <label>Shape <span style={{ opacity: 0.5, fontWeight: 400 }}>— pick zero, one or more</span></label>
                  <div className="admin-chip-group">
                    {SHAPES.map(s => {
                      const active = toArr(form.shape).includes(s)
                      return (
                        <button
                          key={s}
                          type="button"
                          className={`admin-chip ${active ? 'active' : ''}`}
                          onClick={() => toggleArrayValue('shape', s)}
                        >
                          {cap(s)}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="admin-field">
                  <label>Frame Type <span style={{ opacity: 0.5, fontWeight: 400 }}>— pick zero, one or more</span></label>
                  <div className="admin-chip-group">
                    {FRAME_TYPES.map((f) => {
                      const active = toArr(form.frameType).includes(f)
                      return (
                        <button
                          key={f}
                          type="button"
                          className={`admin-chip ${active ? 'active' : ''}`}
                          onClick={() => toggleArrayValue('frameType', f)}
                        >
                          {cap(f)}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="admin-field">
                  <label>Lens Type <span style={{ opacity: 0.5, fontWeight: 400 }}>— pick zero, one or more</span></label>
                  <div className="admin-chip-group">
                    {LENS_TYPES.map((l) => {
                      const active = toArr(form.lensType).includes(l)
                      return (
                        <button
                          key={l}
                          type="button"
                          className={`admin-chip ${active ? 'active' : ''}`}
                          onClick={() => toggleArrayValue('lensType', l)}
                        >
                          {cap(l)}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="admin-field">
                  <label>Materials <span style={{ opacity: 0.5, fontWeight: 400 }}>— pick zero, one or more</span></label>
                  <div className="admin-chip-group">
                    {MATERIALS.map((m) => {
                      const active = toArr(form.materials).includes(m)
                      return (
                        <button
                          key={m}
                          type="button"
                          className={`admin-chip ${active ? 'active' : ''}`}
                          onClick={() => toggleArrayValue('materials', m)}
                        >
                          {cap(m)}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="admin-field">
                  <label>Frame Colour <span style={{ opacity: 0.5, fontWeight: 400 }}>— pick from chips OR type a custom one</span></label>
                  <div className="admin-chip-group" style={{ marginBottom: 8 }}>
                    {FRAME_COLORS.map((c) => {
                      const active = toArr(form.frameColors).includes(c)
                      return (
                        <button
                          key={c}
                          type="button"
                          className={`admin-chip ${active ? 'active' : ''}`}
                          onClick={() => toggleArrayValue('frameColors', c)}
                        >
                          {cap(c)}
                        </button>
                      )
                    })}
                  </div>
                  <div className="admin-tag-input">
                    {toArr(form.frameColors).filter((c) => !FRAME_COLORS.includes(c)).map((c) => (
                      <span key={c} className="admin-tag">
                        {cap(c)}
                        <button type="button" className="admin-tag-remove" onClick={() => removeTag('frameColors', c)} aria-label={`Remove ${c}`}>×</button>
                      </span>
                    ))}
                    <input
                      type="text"
                      value={tagInputs.frameColors}
                      onChange={(e) => setTagInput('frameColors', e.target.value)}
                      onKeyDown={tagKeyDown('frameColors')}
                      onBlur={() => addTag('frameColors')}
                      placeholder="Add a custom colour (e.g. Tortoise) and press Enter"
                      className="admin-tag-input-field"
                    />
                  </div>
                </div>

                <div className="admin-field">
                  <label>Lens Colour <span style={{ opacity: 0.5, fontWeight: 400 }}>— pick from chips OR type a custom one</span></label>
                  <div className="admin-chip-group" style={{ marginBottom: 8 }}>
                    {LENS_COLORS.map((c) => {
                      const active = toArr(form.lensColors).includes(c)
                      return (
                        <button
                          key={c}
                          type="button"
                          className={`admin-chip ${active ? 'active' : ''}`}
                          onClick={() => toggleArrayValue('lensColors', c)}
                        >
                          {cap(c)}
                        </button>
                      )
                    })}
                  </div>
                  <div className="admin-tag-input">
                    {toArr(form.lensColors).filter((c) => !LENS_COLORS.includes(c)).map((c) => (
                      <span key={c} className="admin-tag">
                        {cap(c)}
                        <button type="button" className="admin-tag-remove" onClick={() => removeTag('lensColors', c)} aria-label={`Remove ${c}`}>×</button>
                      </span>
                    ))}
                    <input
                      type="text"
                      value={tagInputs.lensColors}
                      onChange={(e) => setTagInput('lensColors', e.target.value)}
                      onKeyDown={tagKeyDown('lensColors')}
                      onBlur={() => addTag('lensColors')}
                      placeholder="Add a custom colour (e.g. Gradient Brown) and press Enter"
                      className="admin-tag-input-field"
                    />
                  </div>
                </div>
                <div className="admin-field">
                  <label>Description <span style={{ opacity: 0.5, fontWeight: 400 }}>— optional</span></label>
                  <textarea value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Detailed product description..." rows={4} />
                </div>
              </div>
            </div>

            <div className="admin-card">
              <div className="admin-card-header"><h3>Features</h3></div>
              <div className="admin-card-body">
                {form.features.map((feat, i) => (
                  <div key={i} className="admin-feature-row">
                    <input type="text" value={feat} onChange={(e) => handleFeatureChange(i, e.target.value)} placeholder={`Feature ${i + 1}`} />
                    <button type="button" className="admin-feature-remove" onClick={() => removeFeature(i)} disabled={form.features.length <= 1}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  </div>
                ))}
                <button type="button" className="admin-btn admin-btn--outline admin-btn--sm" onClick={addFeature}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  Add Feature
                </button>
              </div>
            </div>
          </div>

          <div className="admin-form-side">
            <div className="admin-card">
              <div className="admin-card-header">
                <h3>Product Photos</h3>
                <span className="admin-card-tag">{images.length}</span>
              </div>
              <div className="admin-card-body">
                <p className="admin-field-hint" style={{ marginBottom: 14 }}>
                  First photo is the hero shown on cards. Drag to reorder. Each photo is cropped and compressed before saving — originals are never stored.
                </p>

                {images.length > 0 && (
                  <div className="admin-img-grid">
                    {images.map((src, i) => (
                      <div
                        key={i}
                        className={`admin-img-thumb ${i === 0 ? 'is-hero' : ''} ${dragOverIndex === i ? 'is-drag-over' : ''}`}
                        draggable
                        onDragStart={() => onThumbDragStart(i)}
                        onDragOver={(e) => onThumbDragOver(e, i)}
                        onDrop={(e) => onThumbDrop(e, i)}
                        onDragEnd={onThumbDragEnd}
                      >
                        <img src={src} alt={`Photo ${i + 1}`} />
                        {i === 0 && <span className="admin-img-hero-tag">Hero</span>}
                        <div className="admin-img-thumb-actions">
                          {i !== 0 && (
                            <button type="button" className="admin-img-thumb-btn" onClick={() => makeHero(i)} title="Set as hero">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                              </svg>
                            </button>
                          )}
                          <button type="button" className="admin-img-thumb-btn" onClick={() => startReplace(i)} title="Edit this photo">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M21 12a9 9 0 0 1-9 9 9 9 0 0 1-6.7-3" />
                              <polyline points="21 21 21 14 14 14" />
                              <path d="M3 12a9 9 0 0 1 9-9 9 9 0 0 1 6.7 3" />
                              <polyline points="3 3 3 10 10 10" />
                            </svg>
                          </button>
                          <button type="button" className="admin-img-thumb-btn admin-img-thumb-btn--danger" onClick={() => removeImage(i)} title="Remove">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                              <line x1="18" y1="6" x2="6" y2="18" />
                              <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  className="admin-img-add"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={bulkBusy}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                  <span>{bulkBusy ? 'Processing photos…' : images.length === 0 ? 'Add photos' : 'Add more photos'}</span>
                  <span className="admin-img-add-hint">Pick one for full editor · many for instant upload</span>
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => handleFilesPicked(e.target.files)}
                  hidden
                />

                {/* Pending video / GIF previews — uploaded on Save */}
                {pendingMedia.length > 0 && (
                  <div className="admin-img-grid" style={{ marginTop: 12 }}>
                    {pendingMedia.map((m, i) => (
                      <div key={`pm-${i}`} className="admin-img-thumb admin-img-thumb--media">
                        {m.kind === 'video' ? (
                          <video src={m.preview} muted playsInline preload="metadata" />
                        ) : (
                          <img src={m.preview} alt="Pending media" />
                        )}
                        <span className="admin-img-media-tag">{m.kind === 'video' ? 'Video' : 'GIF'}</span>
                        <div className="admin-img-thumb-actions">
                          <button
                            type="button"
                            className="admin-img-thumb-btn admin-img-thumb-btn--danger"
                            onClick={() => {
                              try { URL.revokeObjectURL(m.preview) } catch {}
                              setPendingMedia((prev) => prev.filter((_, idx) => idx !== i))
                            }}
                            title="Remove"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add video / GIF button */}
                <button
                  type="button"
                  className="admin-img-add admin-img-add--media"
                  onClick={() => mediaInputRef.current?.click()}
                  style={{ marginTop: 10 }}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="23 7 16 12 23 17 23 7" />
                    <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                  </svg>
                  <span>Add Video / GIF</span>
                  <span className="admin-img-add-hint">MP4, WebM, MOV, or animated GIF · uploaded on Save</span>
                </button>

                <input
                  ref={mediaInputRef}
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,image/gif"
                  multiple
                  onChange={(e) => {
                    const files = Array.from(e.target.files || [])
                    const added = files
                      .filter((f) => f.type.startsWith('video/') || f.type === 'image/gif')
                      .map((f) => ({
                        preview: URL.createObjectURL(f),
                        file: f,
                        kind: f.type.startsWith('video/') ? 'video' : 'image',
                      }))
                    setPendingMedia((prev) => [...prev, ...added])
                    if (mediaInputRef.current) mediaInputRef.current.value = ''
                  }}
                  hidden
                />
              </div>
            </div>

            <div className="admin-card">
              <div className="admin-card-header"><h3>Visibility</h3></div>
              <div className="admin-card-body">
                <label className="admin-switch-row">
                  <div className="admin-switch">
                    <input type="checkbox" checked={form.isFeatured} onChange={(e) => set('isFeatured', e.target.checked)} />
                    <span className="admin-switch-track" />
                  </div>
                  <div>
                    <span className="admin-switch-label">Featured Product</span>
                    <span className="admin-switch-hint">Appears in the homepage <strong>Bestsellers</strong> shelf</span>
                  </div>
                </label>
                <label className="admin-switch-row">
                  <div className="admin-switch">
                    <input type="checkbox" checked={form.isNew} onChange={(e) => set('isNew', e.target.checked)} />
                    <span className="admin-switch-track" />
                  </div>
                  <div>
                    <span className="admin-switch-label">New Arrival</span>
                    <span className="admin-switch-hint">Shows "NEW" badge · appears in the homepage <strong>New Arrivals</strong> shelf (takes priority over Bestsellers)</span>
                  </div>
                </label>
                <label className="admin-switch-row">
                  <div className="admin-switch">
                    <input type="checkbox" checked={form.inStock !== false} onChange={(e) => set('inStock', e.target.checked)} />
                    <span className="admin-switch-track" />
                  </div>
                  <div>
                    <span className="admin-switch-label">In Stock</span>
                    <span className="admin-switch-hint">Customers can add to cart</span>
                  </div>
                </label>
              </div>
            </div>

            <button type="submit" className="admin-btn admin-btn--primary admin-btn--full" disabled={submitting}>
              {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </div>
      </form>

      {(editingFile || editingExistingSrc) && (
        <ImageEditor
          file={editingFile}
          initialSrc={editingExistingSrc}
          onSave={handleEditorSave}
          onCancel={cancelEditor}
        />
      )}
    </div>
  )
}
