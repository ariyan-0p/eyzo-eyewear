import { useState, useRef, useCallback, useEffect } from 'react'
import { createTryOn, getTryOnStatus, resolveUrl, dataUrlToFile } from '../utils/tryonApi'
import './TryOnPanel.css'

const POLL_INTERVAL = 3000
const MAX_POLLS = 40

function getImageUrl(path) {
  if (!path) return ''
  if (path.startsWith('http') || path.startsWith('data:') || path.startsWith('blob:')) return path
  return ''
}

export default function TryOnPanel({ product }) {
  const [open, setOpen] = useState(false)
  const [selfie, setSelfie] = useState(null)
  const [selfiePreview, setSelfiePreview] = useState('')
  const [cameraActive, setCameraActive] = useState(false)
  const [status, setStatus] = useState('idle')
  const [resultUrl, setResultUrl] = useState('')
  const [error, setError] = useState('')
  const [sessionId, setSessionId] = useState('')

  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const fileRef = useRef(null)
  const pollRef = useRef(null)

  const pid = product._id || product.id

  const cleanup = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    if (pollRef.current) {
      clearInterval(pollRef.current)
      pollRef.current = null
    }
  }, [])

  useEffect(() => cleanup, [cleanup])

  const handleFileSelect = (file) => {
    if (!file || !file.type.startsWith('image/')) return
    setSelfie(file)
    const reader = new FileReader()
    reader.onload = (e) => setSelfiePreview(e.target.result)
    reader.readAsDataURL(file)
    stopCamera()
  }

  const startCamera = async () => {
    setError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
      })
      streamRef.current = stream
      setCameraActive(true)
      if (videoRef.current) videoRef.current.srcObject = stream
    } catch {
      setError('Camera access denied. Please allow camera permissions.')
    }
  }

  const capturePhoto = () => {
    if (!videoRef.current) return
    const canvas = document.createElement('canvas')
    canvas.width = videoRef.current.videoWidth
    canvas.height = videoRef.current.videoHeight
    canvas.getContext('2d').drawImage(videoRef.current, 0, 0)
    canvas.toBlob(
      (blob) => {
        if (!blob) return
        const file = new File([blob], 'selfie-capture.jpg', { type: 'image/jpeg' })
        setSelfie(file)
        setSelfiePreview(canvas.toDataURL('image/jpeg', 0.92))
        stopCamera()
      },
      'image/jpeg',
      0.92
    )
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    setCameraActive(false)
  }

  const pollForResult = (sid) => {
    let count = 0
    pollRef.current = setInterval(async () => {
      count++
      if (count > MAX_POLLS) {
        clearInterval(pollRef.current)
        setStatus('failed')
        setError('Try-on is taking too long. Please try again.')
        return
      }
      try {
        const data = await getTryOnStatus(sid)
        if (data.status === 'completed' && data.resultImageUrl) {
          clearInterval(pollRef.current)
          setResultUrl(resolveUrl(data.resultImageUrl))
          setStatus('done')
        } else if (data.status === 'failed') {
          clearInterval(pollRef.current)
          setStatus('failed')
          setError(data.errorMessage || 'Try-on failed. Please try again.')
        }
      } catch {
        // network hiccup — keep polling
      }
    }, POLL_INTERVAL)
  }

  const handleTryOn = async () => {
    if (!selfie) return
    setError('')
    setStatus('loading')
    setResultUrl('')

    try {
      let productImageFile = null
      const imgSrc = getImageUrl(product.image)
      if (imgSrc && imgSrc.startsWith('data:')) {
        productImageFile = dataUrlToFile(imgSrc, 'product.jpg')
      } else if (imgSrc && imgSrc.startsWith('blob:')) {
        const resp = await fetch(imgSrc)
        const blob = await resp.blob()
        productImageFile = new File([blob], 'product.jpg', { type: blob.type })
      } else if (imgSrc) {
        const resp = await fetch(imgSrc)
        const blob = await resp.blob()
        productImageFile = new File([blob], 'product.jpg', { type: blob.type })
      }

      if (!productImageFile) {
        setStatus('failed')
        setError('No product image available for try-on.')
        return
      }

      const session = await createTryOn(selfie, productImageFile, pid)
      setSessionId(session._id)

      if (session.status === 'completed' && session.resultImageUrl) {
        setResultUrl(resolveUrl(session.resultImageUrl))
        setStatus('done')
      } else if (session.status === 'failed') {
        setStatus('failed')
        setError(session.errorMessage || 'Try-on failed.')
      } else {
        pollForResult(session._id)
      }
    } catch (err) {
      setStatus('failed')
      setError(err.message || 'Something went wrong. Check that the backend is running.')
    }
  }

  const reset = () => {
    cleanup()
    setSelfie(null)
    setSelfiePreview('')
    setStatus('idle')
    setResultUrl('')
    setError('')
    setSessionId('')
  }

  if (!open) {
    return (
      <button className="tryon-panel-trigger" onClick={() => setOpen(true)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4" />
          <polyline points="10 17 15 12 10 7" />
          <line x1="15" y1="12" x2="3" y2="12" />
        </svg>
        Virtual Try-On
      </button>
    )
  }

  return (
    <div className="tryon-panel">
      <div className="tryon-panel-header">
        <div>
          <h3 className="tryon-panel-title">Virtual Try-On</h3>
          <p className="tryon-panel-sub">See how this eyewear looks on you</p>
        </div>
        <button className="tryon-panel-close" onClick={() => { cleanup(); setOpen(false) }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* ── RESULT ─────────────────────── */}
      {status === 'done' && resultUrl && (
        <div className="tryon-result">
          <img src={resultUrl} alt="Virtual try-on result" className="tryon-result-img" />
          <div className="tryon-result-actions">
            <a href={resultUrl} download={`eyzo-tryon-${pid}.jpg`} className="tryon-btn tryon-btn--outline">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                <polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Save
            </a>
            <button className="tryon-btn tryon-btn--primary" onClick={reset}>Try Another</button>
          </div>
        </div>
      )}

      {/* ── LOADING ────────────────────── */}
      {status === 'loading' && (
        <div className="tryon-loading">
          <div className="tryon-loading-ring" />
          <p className="tryon-loading-text">Generating your try-on...</p>
          <p className="tryon-loading-hint">This may take a few moments</p>
        </div>
      )}

      {/* ── FAILED ─────────────────────── */}
      {status === 'failed' && (
        <div className="tryon-error">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
          </svg>
          <p className="tryon-error-msg">{error || 'Something went wrong.'}</p>
          <button className="tryon-btn tryon-btn--primary" onClick={reset}>Retry</button>
        </div>
      )}

      {/* ── UPLOAD / CAPTURE ───────────── */}
      {status === 'idle' && (
        <>
          {cameraActive ? (
            <div className="tryon-camera">
              <video ref={videoRef} autoPlay playsInline muted className="tryon-camera-video" />
              <div className="tryon-camera-actions">
                <button className="tryon-btn tryon-btn--primary" onClick={capturePhoto}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                  </svg>
                  Capture
                </button>
                <button className="tryon-btn tryon-btn--outline" onClick={stopCamera}>Cancel</button>
              </div>
            </div>
          ) : selfiePreview ? (
            <div className="tryon-preview">
              <img src={selfiePreview} alt="Your selfie" className="tryon-preview-img" />
              <div className="tryon-preview-actions">
                <button className="tryon-btn tryon-btn--primary" onClick={handleTryOn}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4" />
                    <polyline points="10 17 15 12 10 7" />
                    <line x1="15" y1="12" x2="3" y2="12" />
                  </svg>
                  Try On
                </button>
                <button className="tryon-btn tryon-btn--outline" onClick={reset}>Change Photo</button>
              </div>
            </div>
          ) : (
            <div className="tryon-upload">
              <div className="tryon-upload-zone" onClick={() => fileRef.current?.click()}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
                <span className="tryon-upload-label">Upload a selfie</span>
                <span className="tryon-upload-hint">JPG, PNG or WebP</span>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleFileSelect(e.target.files?.[0])}
                  hidden
                />
              </div>
              <div className="tryon-divider">
                <span>or</span>
              </div>
              <button className="tryon-btn tryon-btn--outline tryon-btn--full" onClick={startCamera}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
                Use Camera
              </button>
              <p className="tryon-consent">
                Your photo is sent securely to our AI provider to generate the preview and isn&apos;t shared with anyone else.
              </p>
            </div>
          )}

          {error && <p className="tryon-inline-error">{error}</p>}
        </>
      )}
    </div>
  )
}
