import { useState } from 'react'
import { useProducts } from '../../context/ProductContext'
import { getImageUrl } from '../../utils/api'

const EMPTY = { name: '', description: '', gradient: 'linear-gradient(145deg, #1a1a1a, #2a2a2a, #1a1a1a)', order: 0, showOnHomepage: true }

export default function AdminCategories() {
  const { categories, addCategory, updateCategory, deleteCategory, uploadCategoryImage } = useProducts()
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ ...EMPTY })
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }))

  const resetForm = () => {
    setEditing(null)
    setForm({ ...EMPTY })
    setImageFile(null)
    setImagePreview('')
    setError('')
  }

  const startEdit = (cat) => {
    setEditing(cat._id)
    setForm({ name: cat.name, description: cat.description || '', gradient: cat.gradient || EMPTY.gradient, order: cat.order || 0, showOnHomepage: cat.showOnHomepage !== false })
    setImagePreview(getImageUrl(cat.image))
    setImageFile(null)
    setError('')
  }

  const handleImageSelect = (file) => {
    if (!file || !file.type.startsWith('image/')) return
    setImageFile(file)
    const reader = new FileReader()
    reader.onload = (e) => setImagePreview(e.target.result)
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return setError('Category name is required')
    setError('')
    setSaving(true)

    try {
      let saved
      if (editing) {
        saved = await updateCategory(editing, form)
      } else {
        saved = await addCategory(form)
      }
      if (imageFile && saved?._id) {
        await uploadCategoryImage(saved._id, imageFile)
      }
      resetForm()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category? Products assigned to it must be reassigned first.')) return
    try {
      await deleteCategory(id)
      if (editing === id) resetForm()
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div className="admin-categories">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Categories</h1>
          <p className="admin-page-sub">Manage product categories shown on the storefront</p>
        </div>
      </div>

      <div className="admin-cat-layout">
        {/* Form */}
        <div className="admin-card">
          <div className="admin-card-header">
            <h3>{editing ? 'Edit Category' : 'Add Category'}</h3>
            {editing && (
              <button className="admin-btn admin-btn--outline admin-btn--sm" onClick={resetForm}>Cancel</button>
            )}
          </div>
          <div className="admin-card-body">
            <form onSubmit={handleSubmit} className="admin-cat-form">
              <div className="admin-field">
                <label>Name</label>
                <input type="text" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Sunglasses" required />
              </div>
              <div className="admin-field">
                <label>Description</label>
                <input type="text" value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Short description for the storefront" />
              </div>
              <div className="admin-field-row">
                <div className="admin-field">
                  <label>Display Order</label>
                  <input type="number" value={form.order} onChange={(e) => set('order', Number(e.target.value))} min="0" />
                </div>
                <div className="admin-field">
                  <label>Image</label>
                  <div className="admin-cat-img-input">
                    {imagePreview && <img src={imagePreview} alt="" className="admin-cat-img-thumb" />}
                    <label className="admin-btn admin-btn--outline admin-btn--sm admin-cat-img-btn">
                      {imagePreview ? 'Change' : 'Upload'}
                      <input type="file" accept="image/*" onChange={(e) => handleImageSelect(e.target.files?.[0])} hidden />
                    </label>
                  </div>
                </div>
              </div>
              <label className="admin-switch-row">
                <div className="admin-switch">
                  <input type="checkbox" checked={form.showOnHomepage} onChange={(e) => set('showOnHomepage', e.target.checked)} />
                  <span className="admin-switch-track" />
                </div>
                <div>
                  <span className="admin-switch-label">Show on Homepage</span>
                  <span className="admin-switch-hint">Display this category in the homepage Collections grid</span>
                </div>
              </label>
              {error && <p className="admin-field-error">{error}</p>}
              <button type="submit" className="admin-btn admin-btn--primary" disabled={saving}>
                {saving ? 'Saving...' : editing ? 'Update Category' : 'Add Category'}
              </button>
            </form>
          </div>
        </div>

        {/* List */}
        <div className="admin-card">
          <div className="admin-card-header">
            <h3>All Categories ({categories.length})</h3>
          </div>
          <div className="admin-card-body admin-cat-list-body">
            {categories.length === 0 ? (
              <p className="admin-empty-hint">No categories yet. Add one above.</p>
            ) : (
              <div className="admin-cat-list">
                {categories.map((cat) => (
                  <div key={cat._id} className={`admin-cat-item ${editing === cat._id ? 'active' : ''}`}>
                    <div className="admin-cat-item-left">
                      {cat.image ? (
                        <img src={getImageUrl(cat.image)} alt={cat.name} className="admin-cat-item-img" />
                      ) : (
                        <div className="admin-cat-item-swatch" style={{ background: cat.gradient }} />
                      )}
                      <div>
                        <span className="admin-cat-item-name">
                          {cat.name}
                          {cat.showOnHomepage === false && <span className="admin-cat-hidden-badge">Hidden from homepage</span>}
                        </span>
                        <span className="admin-cat-item-slug">{cat.slug}</span>
                        {cat.description && <span className="admin-cat-item-desc">{cat.description}</span>}
                      </div>
                    </div>
                    <div className="admin-cat-item-right">
                      <span className="admin-cat-item-count">{cat.productCount ?? 0}</span>
                      <button className="admin-cat-action" title="Edit" onClick={() => startEdit(cat)}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button className="admin-cat-action admin-cat-action--danger" title="Delete" onClick={() => handleDelete(cat._id)}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
