import { useState, useRef, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useProducts } from '../../context/ProductContext'

const ACCEPTED_3D = '.glb,.gltf'

const EMPTY_PRODUCT = {
  name: '',
  tagline: '',
  brand: '',
  price: '',
  category: '',
  description: '',
  features: [''],
  isNew: false,
  isFeatured: false,
}

export default function AdminProductForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { products, categories, addProduct, updateProduct, uploadImage, uploadTryOnImage, uploadModel3d } = useProducts()
  const fileInputRef = useRef(null)
  const tryonInputRef = useRef(null)
  const modelInputRef = useRef(null)

  const existing = isEdit ? products.find(p => (p._id || p.id) == id) : null

  const [form, setForm] = useState(() => {
    if (existing) {
      return {
        ...existing,
        price: String(existing.price),
        features: existing.features.length ? existing.features : [''],
      }
    }
    return { ...EMPTY_PRODUCT, category: categories[0]?.slug || '' }
  })

  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(() => {
    if (!existing?.image) return ''
    if (existing.image.startsWith('http') || existing.image.startsWith('data:')) return existing.image
    return ''
  })
  const [tryonFile, setTryonFile] = useState(null)
  const [tryonPreview, setTryonPreview] = useState(() => {
    if (!existing?.tryOnImage) return ''
    if (existing.tryOnImage.startsWith('http') || existing.tryOnImage.startsWith('data:')) return existing.tryOnImage
    return ''
  })
  const [modelFile, setModelFile] = useState(null)
  const [modelName, setModelName] = useState(() => existing?.model3dName || '')
  const [dragActive, setDragActive] = useState(false)
  const [saved, setSaved] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const set = (field, value) => setForm(prev => ({ ...prev, [field]: value }))

  const handleImageSelect = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) return
    setImageFile(file)
    const reader = new FileReader()
    reader.onload = (e) => setImagePreview(e.target.result)
    reader.readAsDataURL(file)
  }, [])

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true)
    else if (e.type === 'dragleave') setDragActive(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files?.[0]) handleImageSelect(e.dataTransfer.files[0])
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

    try {
      const productData = {
        name: form.name,
        tagline: form.tagline,
        brand: form.brand,
        price: Number(form.price) || 0,
        category: form.category,
        description: form.description,
        features: form.features.filter(f => f.trim()),
        isNew: form.isNew,
        isFeatured: form.isFeatured,
        gradient: 'linear-gradient(145deg, #e8e6e1, #d5d2cc, #c8c5bf)',
      }

      let savedProduct
      if (isEdit) {
        savedProduct = updateProduct(id, productData)
      } else {
        savedProduct = addProduct(productData)
      }

      const pid = savedProduct?._id || savedProduct?.id
      if (imageFile && pid) {
        await uploadImage(pid, imageFile)
      }
      if (tryonFile && pid) {
        await uploadTryOnImage(pid, tryonFile)
      }
      if (modelFile && pid) {
        await uploadModel3d(pid, modelFile)
      }

      setSaved(true)
      setTimeout(() => navigate('/admin/products'), 800)
    } catch (err) {
      console.error('Save failed:', err.message)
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

      <form onSubmit={handleSubmit} className="admin-form">
        <div className="admin-form-grid">
          <div className="admin-form-main">
            <div className="admin-card">
              <div className="admin-card-header"><h3>Basic Information</h3></div>
              <div className="admin-card-body">
                <div className="admin-field">
                  <label>Product Name</label>
                  <input type="text" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Ray-Ban Aviator Classic" required />
                </div>
                <div className="admin-field">
                  <label>Brand</label>
                  <input type="text" value={form.brand} onChange={(e) => set('brand', e.target.value)} placeholder="e.g. Ray-Ban, Prada, Tom Ford" />
                </div>
                <div className="admin-field">
                  <label>Tagline</label>
                  <input type="text" value={form.tagline} onChange={(e) => set('tagline', e.target.value)} placeholder="e.g. Timeless Icon" required />
                </div>
                <div className="admin-field-row">
                  <div className="admin-field">
                    <label>Price (&#8377;)</label>
                    <input type="number" value={form.price} onChange={(e) => set('price', e.target.value)} placeholder="34999" min="0" required />
                  </div>
                  <div className="admin-field">
                    <label>Category</label>
                    <select value={form.category} onChange={(e) => set('category', e.target.value)}>
                      {categories.length === 0 && <option value="">No categories</option>}
                      {categories.map(c => (
                        <option key={c._id} value={c.slug}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="admin-field">
                  <label>Description</label>
                  <textarea value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Detailed product description..." rows={4} required />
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
              <div className="admin-card-header"><h3>Product Image</h3></div>
              <div className="admin-card-body">
                <div
                  className={`admin-dropzone ${dragActive ? 'active' : ''} ${imagePreview ? 'has-image' : ''}`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {imagePreview ? (
                    <div className="admin-dropzone-preview">
                      <img src={imagePreview} alt="Preview" />
                      <button
                        type="button"
                        className="admin-dropzone-remove"
                        onClick={(e) => { e.stopPropagation(); setImageFile(null); setImagePreview('') }}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                          <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <div className="admin-dropzone-empty">
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <polyline points="21 15 16 10 5 21" />
                      </svg>
                      <span>Drop image here or click to upload</span>
                      <span className="admin-dropzone-hint">PNG, JPG, WebP up to 5MB</span>
                    </div>
                  )}
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={(e) => handleImageSelect(e.target.files?.[0])} hidden />
                </div>
              </div>
            </div>

            <div className="admin-card">
              <div className="admin-card-header">
                <h3>Try-On Overlay</h3>
                <span className="admin-card-tag">AR Camera</span>
              </div>
              <div className="admin-card-body">
                <p className="admin-field-hint" style={{ marginBottom: 14 }}>
                  Upload a front-facing transparent PNG of the eyewear. This image overlays on the user's face during the live camera try-on.
                </p>
                {tryonPreview ? (
                  <div className="admin-tryon-preview">
                    <div className="admin-tryon-preview-img-wrap">
                      <img src={tryonPreview} alt="Try-on overlay" className="admin-tryon-preview-img" />
                    </div>
                    <div className="admin-tryon-preview-actions">
                      <label className="admin-btn admin-btn--outline admin-btn--sm">
                        Change
                        <input type="file" accept="image/png,image/webp" onChange={(e) => {
                          const f = e.target.files?.[0]
                          if (f) {
                            setTryonFile(f)
                            const reader = new FileReader()
                            reader.onload = (ev) => setTryonPreview(ev.target.result)
                            reader.readAsDataURL(f)
                          }
                        }} hidden />
                      </label>
                      <button type="button" className="admin-btn admin-btn--outline admin-btn--sm" style={{ color: '#ef4444' }}
                        onClick={() => { setTryonFile(null); setTryonPreview('') }}>
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="admin-model-upload" style={{ cursor: 'pointer' }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
                      <circle cx="12" cy="13" r="4" />
                    </svg>
                    <span>Upload PNG overlay image</span>
                    <span className="admin-model-upload-hint">Transparent background recommended</span>
                    <input
                      ref={tryonInputRef}
                      type="file"
                      accept="image/png,image/webp"
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        if (f) {
                          setTryonFile(f)
                          const reader = new FileReader()
                          reader.onload = (ev) => setTryonPreview(ev.target.result)
                          reader.readAsDataURL(f)
                        }
                      }}
                      hidden
                    />
                  </label>
                )}
              </div>
            </div>

            <div className="admin-card">
              <div className="admin-card-header">
                <h3>3D Model</h3>
                <span className="admin-card-tag">Hypereal AI</span>
              </div>
              <div className="admin-card-body">
                <p className="admin-field-hint" style={{ marginBottom: 14 }}>
                  Upload a GLB/glTF file to enable the 3D viewer on the storefront.
                  When the backend is connected, this will be auto-generated from the product image via Hypereal API.
                </p>
                {(modelName || existing?.model3d) ? (
                  <div className="admin-model-status">
                    <div className="admin-model-status-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 2L2 7l10 5 10-5-10-5z" />
                        <path d="M2 17l10 5 10-5" />
                        <path d="M2 12l10 5 10-5" />
                      </svg>
                    </div>
                    <div>
                      <span className="admin-model-filename">{modelFile ? modelFile.name : modelName || 'Model attached'}</span>
                      <span className="admin-model-ready">3D viewer active</span>
                    </div>
                    <button
                      type="button"
                      className="admin-feature-remove"
                      onClick={() => { setModelFile(null); setModelName('') }}
                      title="Remove model"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  </div>
                ) : (
                  <label className="admin-model-upload">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2L2 7l10 5 10-5-10-5z" />
                      <path d="M2 17l10 5 10-5" />
                      <path d="M2 12l10 5 10-5" />
                    </svg>
                    <span>Upload GLB / glTF file</span>
                    <span className="admin-model-upload-hint">or drag &amp; drop</span>
                    <input
                      ref={modelInputRef}
                      type="file"
                      accept={ACCEPTED_3D}
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        if (f) { setModelFile(f); setModelName(f.name) }
                      }}
                      hidden
                    />
                  </label>
                )}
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
                    <span className="admin-switch-hint">Shown on the homepage</span>
                  </div>
                </label>
                <label className="admin-switch-row">
                  <div className="admin-switch">
                    <input type="checkbox" checked={form.isNew} onChange={(e) => set('isNew', e.target.checked)} />
                    <span className="admin-switch-track" />
                  </div>
                  <div>
                    <span className="admin-switch-label">New Arrival</span>
                    <span className="admin-switch-hint">Shows "NEW" badge</span>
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
    </div>
  )
}
