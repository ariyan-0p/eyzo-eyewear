import { useState, useEffect } from 'react'
import { bannerApi, PLACEMENTS } from '../../utils/bannerApi'
import { getImageUrl } from '../../utils/api'

const EMPTY_BANNER = {
  placement: 'hero',
  title: '',
  subtitle: '',
  eyebrow: '',
  ctaLabel: '',
  ctaLink: '',
  videoUrl: '',
  align: 'left',
  theme: 'light',
  order: 0,
  active: true,
}

export default function AdminBanners() {
  const [banners, setBanners] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null) // banner being edited (or 'new')
  const [form, setForm] = useState({ ...EMPTY_BANNER })
  const [desktopFile, setDesktopFile] = useState(null)
  const [mobileFile, setMobileFile] = useState(null)
  const [videoFile, setVideoFile] = useState(null)
  const [videoObjectUrl, setVideoObjectUrl] = useState('') // stable blob URL for the staged video preview
  const [videoMeta, setVideoMeta] = useState(null) // { width, height, duration }
  const [desktopPreview, setDesktopPreview] = useState('')
  const [mobilePreview, setMobilePreview] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [activePlacement, setActivePlacement] = useState('hero')

  const refetch = async () => {
    setLoading(true)
    try {
      const data = await bannerApi.listAll()
      setBanners(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refetch()
  }, [])

  // Build ONE blob URL per staged video and revoke it on change/unmount, so the
  // preview doesn't reload (flicker) or leak memory on every form re-render.
  useEffect(() => {
    if (!videoFile) { setVideoObjectUrl(''); return }
    const url = URL.createObjectURL(videoFile)
    setVideoObjectUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [videoFile])

  const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }))

  const resetForm = () => {
    setEditing(null)
    setForm({ ...EMPTY_BANNER, placement: activePlacement })
    setDesktopFile(null)
    setMobileFile(null)
    setVideoFile(null)
    setVideoMeta(null)
    setDesktopPreview('')
    setMobilePreview('')
    setError('')
  }

  const startNew = () => {
    setEditing('new')
    setForm({ ...EMPTY_BANNER, placement: activePlacement })
    setDesktopFile(null)
    setMobileFile(null)
    setVideoFile(null)
    setVideoMeta(null)
    setDesktopPreview('')
    setMobilePreview('')
    setError('')
  }

  const startEdit = (b) => {
    setEditing(b._id)
    setForm({
      placement: b.placement,
      title: b.title || '',
      subtitle: b.subtitle || '',
      eyebrow: b.eyebrow || '',
      ctaLabel: b.ctaLabel || '',
      ctaLink: b.ctaLink || '',
      videoUrl: b.videoUrl || '',
      videoSize: b.videoSize || 0,
      videoMime: b.videoMime || '',
      align: b.align || 'left',
      theme: b.theme || 'light',
      order: b.order || 0,
      active: b.active !== false,
    })
    setDesktopFile(null)
    setMobileFile(null)
    setVideoFile(null)
    setVideoMeta(null)
    setDesktopPreview(getImageUrl(b.imageDesktop))
    setMobilePreview(getImageUrl(b.imageMobile))
    setError('')
  }

  const handleVideoFile = (file) => {
    if (!file || !file.type.startsWith('video/')) return
    setVideoFile(file)
    // Probe dimensions + duration client-side for the admin preview
    const url = URL.createObjectURL(file)
    const v = document.createElement('video')
    v.preload = 'metadata'
    v.onloadedmetadata = () => {
      setVideoMeta({
        width: v.videoWidth,
        height: v.videoHeight,
        duration: v.duration,
        size: file.size,
        type: file.type,
      })
      URL.revokeObjectURL(url)
    }
    v.src = url
  }

  const handleFile = (kind, file) => {
    if (!file || !file.type.startsWith('image/')) return
    if (kind === 'desktop') setDesktopFile(file)
    else setMobileFile(file)
    const reader = new FileReader()
    reader.onload = (e) => {
      if (kind === 'desktop') setDesktopPreview(e.target.result)
      else setMobilePreview(e.target.result)
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      let saved
      if (editing === 'new') {
        saved = await bannerApi.create(form)
      } else {
        saved = await bannerApi.update(editing, form)
      }

      if (desktopFile && saved?._id) {
        await bannerApi.uploadDesktop(saved._id, desktopFile)
      }
      if (mobileFile && saved?._id) {
        await bannerApi.uploadMobile(saved._id, mobileFile)
      }
      if (videoFile && saved?._id) {
        await bannerApi.uploadVideo(saved._id, videoFile)
      }

      await refetch()
      resetForm()
    } catch (err) {
      setError(err.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this banner?')) return
    try {
      await bannerApi.remove(id)
      await refetch()
      if (editing === id) resetForm()
    } catch (err) {
      alert(err.message)
    }
  }

  const handleToggleActive = async (b) => {
    try {
      await bannerApi.update(b._id, { active: !b.active })
      await refetch()
    } catch (err) {
      alert(err.message)
    }
  }

  const placementMeta = PLACEMENTS.find((p) => p.value === activePlacement)
  const placementBanners = banners.filter((b) => b.placement === activePlacement)

  return (
    <div className="admin-banners">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Banners &amp; Posters</h1>
          <p className="admin-page-sub">Manage every banner, promo, and hero across the storefront.</p>
        </div>
        <button className="admin-btn admin-btn--primary" onClick={startNew}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Banner
        </button>
      </div>

      {/* Placement tabs */}
      <div className="admin-banner-tabs">
        {PLACEMENTS.map((p) => {
          const count = banners.filter((b) => b.placement === p.value).length
          return (
            <button
              key={p.value}
              className={`admin-banner-tab ${activePlacement === p.value ? 'active' : ''}`}
              onClick={() => setActivePlacement(p.value)}
            >
              {p.label}
              <span className="admin-banner-tab-count">{count}</span>
            </button>
          )
        })}
      </div>

      <div className="admin-banner-layout">
        {/* List */}
        <div className="admin-card">
          <div className="admin-card-header">
            <h3>{placementMeta?.label} ({placementBanners.length})</h3>
            <span className="admin-card-tag">
              D: {placementMeta?.desktopHint} · M: {placementMeta?.mobileHint}
            </span>
          </div>
          <div className="admin-card-body admin-banner-list-body">
            {loading ? (
              <p className="admin-empty-hint">Loading…</p>
            ) : placementBanners.length === 0 ? (
              <p className="admin-empty-hint">No banners for this placement yet. Add one.</p>
            ) : (
              <div className="admin-banner-list">
                {placementBanners.map((b) => (
                  <div key={b._id} className={`admin-banner-item ${editing === b._id ? 'active' : ''}`}>
                    <div className="admin-banner-item-preview">
                      {b.imageDesktop ? (
                        <img src={getImageUrl(b.imageDesktop)} alt="" />
                      ) : (
                        <div className="admin-banner-item-fallback">no image</div>
                      )}
                    </div>
                    <div className="admin-banner-item-info">
                      <span className="admin-banner-item-title">{b.title || '(untitled)'}</span>
                      {b.subtitle && <span className="admin-banner-item-sub">{b.subtitle}</span>}
                      <div className="admin-banner-item-meta">
                        {!b.active && <span className="admin-banner-item-tag admin-banner-item-tag--inactive">Hidden</span>}
                        <span className="admin-banner-item-tag">Order {b.order || 0}</span>
                        {b.imageMobile && <span className="admin-banner-item-tag">Mobile ✓</span>}
                      </div>
                    </div>
                    <div className="admin-banner-item-actions">
                      <button
                        className="admin-cat-action"
                        onClick={() => handleToggleActive(b)}
                        title={b.active ? 'Hide' : 'Show'}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          {b.active ? (
                            <>
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </>
                          ) : (
                            <>
                              <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                              <line x1="1" y1="1" x2="23" y2="23" />
                            </>
                          )}
                        </svg>
                      </button>
                      <button className="admin-cat-action" onClick={() => startEdit(b)} title="Edit">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button className="admin-cat-action admin-cat-action--danger" onClick={() => handleDelete(b._id)} title="Delete">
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

        {/* Form */}
        {editing && (
          <div className="admin-card">
            <div className="admin-card-header">
              <h3>{editing === 'new' ? 'Add Banner' : 'Edit Banner'}</h3>
              <button className="admin-btn admin-btn--outline admin-btn--sm" onClick={resetForm}>Cancel</button>
            </div>
            <div className="admin-card-body">
              <form onSubmit={handleSubmit} className="admin-banner-form">
                <div className="admin-field-row">
                  <div className="admin-field">
                    <label>Placement</label>
                    <select value={form.placement} onChange={(e) => set('placement', e.target.value)}>
                      {PLACEMENTS.map((p) => (
                        <option key={p.value} value={p.value}>{p.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="admin-field">
                    <label>Display Order</label>
                    <input type="number" value={form.order} onChange={(e) => set('order', Number(e.target.value))} min="0" />
                  </div>
                </div>

                <div className="admin-field">
                  <label>Eyebrow <span style={{ opacity: 0.5, fontWeight: 400 }}>— small label above title</span></label>
                  <input type="text" value={form.eyebrow} onChange={(e) => set('eyebrow', e.target.value)} placeholder="e.g. New Collection" />
                </div>

                <div className="admin-field">
                  <label>Title</label>
                  <input type="text" value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="The main headline" />
                </div>

                <div className="admin-field">
                  <label>Subtitle</label>
                  <input type="text" value={form.subtitle} onChange={(e) => set('subtitle', e.target.value)} placeholder="One line of supporting copy" />
                </div>

                <div className="admin-field-row">
                  <div className="admin-field">
                    <label>CTA Label</label>
                    <input type="text" value={form.ctaLabel} onChange={(e) => set('ctaLabel', e.target.value)} placeholder="Shop the Collection" />
                  </div>
                  <div className="admin-field">
                    <label>CTA Link</label>
                    <input type="text" value={form.ctaLink} onChange={(e) => set('ctaLink', e.target.value)} placeholder="/shop or /shop?brand=Ray-Ban" />
                  </div>
                </div>

                <div className="admin-field-row">
                  <div className="admin-field">
                    <label>Text Align</label>
                    <select value={form.align} onChange={(e) => set('align', e.target.value)}>
                      <option value="left">Left</option>
                      <option value="center">Center</option>
                      <option value="right">Right</option>
                    </select>
                  </div>
                  <div className="admin-field">
                    <label>Text Theme</label>
                    <select value={form.theme} onChange={(e) => set('theme', e.target.value)}>
                      <option value="light">Light text (over dark image)</option>
                      <option value="dark">Dark text (over light image)</option>
                    </select>
                  </div>
                </div>

                <div className="admin-field">
                  <label>Video <span style={{ opacity: 0.5, fontWeight: 400 }}>— optional · upload an MP4/WebM/MOV OR paste a URL · max 50 MB. When set, the video plays instead of the image (the desktop image becomes the poster/fallback).</span></label>

                    <div className="admin-video-upload">
                      {(videoFile || form.videoUrl) && (
                        <div className="admin-video-preview">
                          <video
                            src={videoFile ? videoObjectUrl : (form.videoUrl.startsWith('http') || form.videoUrl.startsWith('/') ? form.videoUrl : '')}
                            controls
                            muted
                            playsInline
                            preload="metadata"
                            style={{ width: '100%', maxHeight: 240, background: '#000' }}
                          />
                          <div className="admin-video-meta">
                            {videoMeta ? (
                              <>
                                <span><strong>{videoMeta.width}&times;{videoMeta.height}</strong> px</span>
                                <span>{(videoMeta.duration || 0).toFixed(1)}s</span>
                                <span>{(videoMeta.size / 1024 / 1024).toFixed(2)} MB</span>
                                <span style={{ opacity: 0.6 }}>{videoMeta.type}</span>
                              </>
                            ) : form.videoSize ? (
                              <>
                                <span>{(form.videoSize / 1024 / 1024).toFixed(2)} MB on server</span>
                                <span style={{ opacity: 0.6 }}>{form.videoMime || 'video'}</span>
                              </>
                            ) : (
                              <span style={{ opacity: 0.6 }}>Metadata loads after preview ready</span>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="admin-video-actions">
                        <label className="admin-btn admin-btn--outline admin-btn--sm">
                          {videoFile || form.videoUrl ? 'Replace video' : 'Upload video file'}
                          <input type="file" accept="video/mp4,video/webm,video/quicktime" hidden onChange={(e) => handleVideoFile(e.target.files?.[0])} />
                        </label>
                        <span style={{ fontSize: '0.75rem', opacity: 0.6 }}>or paste a URL below</span>
                      </div>

                      <input
                        type="text"
                        value={form.videoUrl}
                        onChange={(e) => set('videoUrl', e.target.value)}
                        placeholder="https://… or /uploads/file.mp4"
                        style={{ marginTop: 8 }}
                      />
                    </div>
                </div>

                <div className="admin-banner-images">
                  <div className="admin-banner-image-slot">
                    <label className="admin-banner-image-label">Desktop Image <span>{placementMeta?.desktopHint}</span></label>
                    <div className="admin-banner-image-preview">
                      {desktopPreview ? (
                        <img src={desktopPreview} alt="Desktop preview" />
                      ) : (
                        <span className="admin-banner-image-empty">No desktop image</span>
                      )}
                    </div>
                    <label className="admin-btn admin-btn--outline admin-btn--sm">
                      {desktopPreview ? 'Replace desktop image' : 'Upload desktop image'}
                      <input type="file" accept="image/*" hidden onChange={(e) => handleFile('desktop', e.target.files?.[0])} />
                    </label>
                  </div>

                  <div className="admin-banner-image-slot">
                    <label className="admin-banner-image-label">Mobile Image <span>{placementMeta?.mobileHint}</span></label>
                    <div className="admin-banner-image-preview admin-banner-image-preview--mobile">
                      {mobilePreview ? (
                        <img src={mobilePreview} alt="Mobile preview" />
                      ) : (
                        <span className="admin-banner-image-empty">No mobile image</span>
                      )}
                    </div>
                    <label className="admin-btn admin-btn--outline admin-btn--sm">
                      {mobilePreview ? 'Replace mobile image' : 'Upload mobile image'}
                      <input type="file" accept="image/*" hidden onChange={(e) => handleFile('mobile', e.target.files?.[0])} />
                    </label>
                  </div>
                </div>

                <label className="admin-switch-row">
                  <div className="admin-switch">
                    <input type="checkbox" checked={form.active} onChange={(e) => set('active', e.target.checked)} />
                    <span className="admin-switch-track" />
                  </div>
                  <div>
                    <span className="admin-switch-label">Active</span>
                    <span className="admin-switch-hint">Hidden banners are excluded from the storefront</span>
                  </div>
                </label>

                {error && <p className="admin-field-error">{error}</p>}

                <button type="submit" className="admin-btn admin-btn--primary admin-btn--full" disabled={saving}>
                  {saving ? 'Saving…' : editing === 'new' ? 'Create Banner' : 'Save Changes'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
