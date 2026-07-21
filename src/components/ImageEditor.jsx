import { useState, useCallback, useEffect, useRef } from 'react'
import Cropper from 'react-easy-crop'
import './ImageEditor.css'

// Lazy-load the 23MB AI model bundle only when actually saving a photo
async function loadBgRemoval() {
  const mod = await import('@imgly/background-removal')
  return mod.removeBackground
}

const ASPECTS = [
  { value: 1, label: '1 : 1' },
  { value: 4 / 5, label: '4 : 5' },
  { value: 3 / 4, label: '3 : 4' },
  { value: 4 / 3, label: '4 : 3' },
  { value: 16 / 9, label: '16 : 9' },
]

const MAX_WIDTH = 1600
const JPEG_QUALITY = 0.85

function readFileAsDataURL(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target.result)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

// Step 1: crop the source image, returning a Blob (PNG so we keep alpha through bg removal)
async function cropToBlob(srcDataURL, croppedAreaPixels) {
  const img = await loadImage(srcDataURL)
  const { width, height, x, y } = croppedAreaPixels

  const scale = Math.min(1, MAX_WIDTH / width)
  const outW = Math.round(width * scale)
  const outH = Math.round(height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = outW
  canvas.height = outH
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, x, y, width, height, 0, 0, outW, outH)

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve({ blob, width: outW, height: outH }), 'image/png')
  })
}

// Step 2: composite a (possibly transparent) image onto pure white, output as JPEG
async function compositeOnWhite(transparentBlob, width, height) {
  const url = URL.createObjectURL(transparentBlob)
  const img = await loadImage(url)
  URL.revokeObjectURL(url)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, width, height)

  return new Promise((resolve) => {
    canvas.toBlob(
      async (blob) => {
        const dataUrl = await readFileAsDataURL(blob)
        resolve({ dataUrl, blob, width, height, size: blob.size })
      },
      'image/jpeg',
      JPEG_QUALITY
    )
  })
}

export default function ImageEditor({ file, initialSrc, onSave, onCancel }) {
  const [src, setSrc] = useState('')
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [aspect, setAspect] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null)
  const [busy, setBusy] = useState(false)
  const [stage, setStage] = useState('') // '', 'cropping', 'removing-bg', 'finalising'
  const [origSize, setOrigSize] = useState(0)
  const [removeBg, setRemoveBg] = useState(true) // OFF skips AI bg removal — useful for translucent/tinted sunglasses that fade
  const swapInputRef = useRef(null)

  useEffect(() => {
    if (file) {
      setOrigSize(file.size)
      readFileAsDataURL(file).then(setSrc)
    } else if (initialSrc) {
      setOrigSize(0)
      setSrc(initialSrc)
    }
  }, [file, initialSrc])

  const handleSwapFile = (e) => {
    const f = e.target.files?.[0]
    if (!f || !f.type.startsWith('image/')) return
    setOrigSize(f.size)
    readFileAsDataURL(f).then(setSrc)
    // Reset crop position when swapping the source
    setCrop({ x: 0, y: 0 })
    setZoom(1)
  }

  const onCropComplete = useCallback((_, areaPx) => {
    setCroppedAreaPixels(areaPx)
  }, [])

  const handleSave = async () => {
    if (!croppedAreaPixels || !src) return
    setBusy(true)
    try {
      // 1) Crop
      setStage('cropping')
      const { blob: croppedBlob, width, height } = await cropToBlob(src, croppedAreaPixels)

      // 2) Optionally remove background (~15s on first call, then 2-5s).
      // Skip for translucent/tinted lenses (sunglasses) where the AI can fade them.
      let toComposite = croppedBlob
      if (removeBg) {
        setStage('removing-bg')
        const removeBackground = await loadBgRemoval()
        toComposite = await removeBackground(croppedBlob)
      }

      // 3) Composite onto white + compress (works for both transparent + opaque inputs)
      setStage('finalising')
      const result = await compositeOnWhite(toComposite, width, height)

      onSave(result)
    } catch (err) {
      console.error('Image processing failed:', err)
      alert('Image processing failed: ' + (err?.message || 'unknown error'))
    } finally {
      setBusy(false)
      setStage('')
    }
  }

  const fmtKB = (b) => (b / 1024).toFixed(0) + ' KB'

  const stageLabel = {
    'cropping': 'Cropping…',
    'removing-bg': 'Removing background… (first photo takes ~15s)',
    'finalising': 'Finalising white background…',
  }[stage] || 'Save Photo'

  return (
    <div className="ie-overlay" onClick={(e) => e.target === e.currentTarget && !busy && onCancel()}>
      <div className="ie-modal">

        {/* Header */}
        <div className="ie-header">
          <h3>Edit Photo</h3>
          <button className="ie-close" onClick={onCancel} aria-label="Close" disabled={busy}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Cropper — drag to position, pinch / scroll to zoom */}
        <div className="ie-cropper">
          {src && (
            <Cropper
              image={src}
              crop={crop}
              zoom={zoom}
              aspect={aspect}
              minZoom={0.4}
              maxZoom={5}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
              objectFit="contain"
              restrictPosition={false}
            />
          )}
          {busy && (
            <div className="ie-busy-overlay">
              <div className="ie-busy-spinner" />
              <span className="ie-busy-label">{stageLabel}</span>
            </div>
          )}
        </div>

        {/* Toolbar — labelled rows */}
        <div className="ie-toolbar">
          <div className="ie-row">
            <span className="ie-row-label">Crop</span>
            <div className="ie-chips">
              {ASPECTS.map((a) => (
                <button
                  key={a.label}
                  type="button"
                  className={`ie-chip ${aspect === a.value ? 'active' : ''}`}
                  onClick={() => setAspect(a.value)}
                  disabled={busy}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          <div className="ie-row">
            <span className="ie-row-label">Zoom</span>
            <div className="ie-zoom-control">
              <button
                type="button"
                className="ie-zoom-btn"
                onClick={() => setZoom((z) => Math.max(0.4, +(z - 0.1).toFixed(2)))}
                disabled={busy || zoom <= 0.4}
                aria-label="Zoom out"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </button>
              <input
                type="range"
                min="0.4"
                max="5"
                step="0.01"
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                disabled={busy}
                aria-label="Zoom"
              />
              <button
                type="button"
                className="ie-zoom-btn"
                onClick={() => setZoom((z) => Math.min(5, +(z + 0.1).toFixed(2)))}
                disabled={busy || zoom >= 5}
                aria-label="Zoom in"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </button>
              <span className="ie-zoom-val">{Math.round(zoom * 100)}%</span>
            </div>
          </div>

          <div className="ie-row">
            <span className="ie-row-label">Background</span>
            <div className="ie-bg-segment">
              <button
                type="button"
                className={`ie-bg-opt ${removeBg ? 'active' : ''}`}
                onClick={() => setRemoveBg(true)}
                disabled={busy}
              >
                Remove (AI)
              </button>
              <button
                type="button"
                className={`ie-bg-opt ${!removeBg ? 'active' : ''}`}
                onClick={() => setRemoveBg(false)}
                disabled={busy}
              >
                Keep original
              </button>
            </div>
            {!removeBg && (
              <span className="ie-bg-hint">Recommended for tinted sunglasses (AI can fade lenses)</span>
            )}
          </div>

          <div className="ie-row ie-row--secondary">
            <button
              type="button"
              className="ie-change-image"
              onClick={() => swapInputRef.current?.click()}
              disabled={busy}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a9 9 0 0 1-9 9 9 9 0 0 1-6.7-3" />
                <polyline points="21 21 21 14 14 14" />
                <path d="M3 12a9 9 0 0 1 9-9 9 9 0 0 1 6.7 3" />
                <polyline points="3 3 3 10 10 10" />
              </svg>
              Choose different image
            </button>
            <input
              ref={swapInputRef}
              type="file"
              accept="image/*"
              onChange={handleSwapFile}
              hidden
            />
            {origSize > 0 && (
              <span className="ie-size-note">Original {fmtKB(origSize)} · saved as JPEG</span>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="ie-footer">
          <button type="button" className="ie-btn ie-btn-outline" onClick={onCancel} disabled={busy}>Cancel</button>
          <button type="button" className="ie-btn ie-btn-primary" onClick={handleSave} disabled={busy || !croppedAreaPixels}>
            {busy ? stageLabel : 'Save Photo'}
          </button>
        </div>
      </div>
    </div>
  )
}
