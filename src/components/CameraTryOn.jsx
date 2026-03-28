import { useState, useEffect, useRef, useCallback } from 'react'
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'
import './CameraTryOn.css'

const WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'

// Landmark indices for glasses placement
const L_EYE_OUTER = 33
const R_EYE_OUTER = 263
const NOSE_BRIDGE = 6

function getOverlaySrc(product) {
  const src = product.tryOnImage || product.image || ''
  if (!src) return ''
  if (src.startsWith('data:') || src.startsWith('http') || src.startsWith('blob:')) return src
  return ''
}

export default function CameraTryOn({ product, onClose }) {
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [captured, setCaptured] = useState(null)
  const [facingMode, setFacingMode] = useState('user')

  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const overlayImgRef = useRef(null)
  const landmarkerRef = useRef(null)
  const streamRef = useRef(null)
  const rafRef = useRef(null)

  const overlaySrc = getOverlaySrc(product)

  const stopCamera = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
  }, [])

  const startCamera = useCallback(async (facing) => {
    stopCamera()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
    } catch {
      setError('Camera access denied. Please allow camera permissions and reload.')
      setStatus('error')
    }
  }, [stopCamera])

  // Load MediaPipe + camera on mount
  useEffect(() => {
    let alive = true

    async function init() {
      try {
        const vision = await FilesetResolver.forVisionTasks(WASM_URL)
        const lm = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' },
          runningMode: 'VIDEO',
          numFaces: 1,
        })
        if (!alive) return
        landmarkerRef.current = lm
        await startCamera(facingMode)
        if (alive) setStatus('ready')
      } catch (err) {
        if (alive) {
          setError('Failed to load face detection. Check your connection.')
          setStatus('error')
        }
      }
    }

    // Pre-load the overlay image
    if (overlaySrc) {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => { overlayImgRef.current = img }
      img.src = overlaySrc
    }

    init()

    return () => {
      alive = false
      stopCamera()
      landmarkerRef.current?.close()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Render loop
  useEffect(() => {
    if (status !== 'ready' || captured) return

    let lastTime = -1

    function renderFrame() {
      const video = videoRef.current
      const canvas = canvasRef.current
      const landmarker = landmarkerRef.current
      const overlayImg = overlayImgRef.current

      if (!video || !canvas || !landmarker || video.readyState < 2) {
        rafRef.current = requestAnimationFrame(renderFrame)
        return
      }

      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext('2d')

      // Mirror the canvas for front camera
      ctx.save()
      if (facingMode === 'user') {
        ctx.translate(canvas.width, 0)
        ctx.scale(-1, 1)
      }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      ctx.restore()

      const now = performance.now()
      if (now !== lastTime) {
        lastTime = now
        const results = landmarker.detectForVideo(video, now)

        if (results.faceLandmarks?.length > 0 && overlayImg) {
          const face = results.faceLandmarks[0]
          const w = canvas.width
          const h = canvas.height

          let lx = face[L_EYE_OUTER].x * w
          let rx = face[R_EYE_OUTER].x * w
          const ly = face[L_EYE_OUTER].y * h
          const ry = face[R_EYE_OUTER].y * h
          const ny = face[NOSE_BRIDGE].y * h

          // Mirror coordinates for front-facing camera
          if (facingMode === 'user') {
            lx = w - lx
            rx = w - rx
          }

          const eyeDist = Math.sqrt((rx - lx) ** 2 + (ry - ly) ** 2)
          const angle = Math.atan2(ry - ly, rx - lx)

          // Scale glasses wider than eye distance for realistic fit
          const glassesWidth = eyeDist * 2.1
          const aspectRatio = overlayImg.naturalHeight / overlayImg.naturalWidth
          const glassesHeight = glassesWidth * aspectRatio

          const cx = (lx + rx) / 2
          const cy = (ly + ry) / 2
          // Shift down slightly toward nose bridge
          const offsetY = (ny - cy) * 0.15

          ctx.save()
          ctx.translate(cx, cy + offsetY)
          ctx.rotate(angle)
          ctx.drawImage(
            overlayImg,
            -glassesWidth / 2,
            -glassesHeight / 2,
            glassesWidth,
            glassesHeight
          )
          ctx.restore()
        }
      }

      rafRef.current = requestAnimationFrame(renderFrame)
    }

    rafRef.current = requestAnimationFrame(renderFrame)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [status, captured, facingMode])

  const handleCapture = () => {
    if (!canvasRef.current) return
    const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.92)
    setCaptured(dataUrl)
    stopCamera()
  }

  const handleRetake = async () => {
    setCaptured(null)
    setStatus('loading')
    await startCamera(facingMode)
    setStatus('ready')
  }

  const handleFlip = async () => {
    const next = facingMode === 'user' ? 'environment' : 'user'
    setFacingMode(next)
    setStatus('loading')
    await startCamera(next)
    setStatus('ready')
  }

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div className="cam-tryon-overlay" onClick={onClose}>
      <div className="cam-tryon" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="cam-tryon-header">
          <div className="cam-tryon-header-info">
            <span className="cam-tryon-brand">{product.brand || product.category}</span>
            <h2 className="cam-tryon-name">{product.name}</h2>
          </div>
          <button className="cam-tryon-close" onClick={onClose} aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Viewport */}
        <div className="cam-tryon-viewport">
          {/* Hidden video for MediaPipe input */}
          <video
            ref={videoRef}
            playsInline
            muted
            style={{ position: 'absolute', opacity: 0, pointerEvents: 'none', width: 0, height: 0 }}
          />

          {captured ? (
            <img src={captured} alt="Try-on capture" className="cam-tryon-captured" />
          ) : (
            <canvas ref={canvasRef} className="cam-tryon-canvas" />
          )}

          {status === 'loading' && (
            <div className="cam-tryon-loader">
              <div className="cam-tryon-spinner" />
              <span>Initializing face detection...</span>
            </div>
          )}

          {status === 'error' && (
            <div className="cam-tryon-loader">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round">
                <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {!overlaySrc && status === 'ready' && (
            <div className="cam-tryon-no-overlay">
              <p>No try-on overlay image uploaded for this product yet.</p>
              <p>Upload a transparent PNG of the eyewear from the admin panel.</p>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="cam-tryon-controls">
          {!captured ? (
            <>
              <button className="cam-ctrl-btn" onClick={handleFlip} title="Flip camera" disabled={status !== 'ready'}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M21.5 2v6h-6" /><path d="M2.5 22v-6h6" />
                  <path d="M2.67 15.57a10 10 0 0017.66-2.93" /><path d="M21.33 8.43A10 10 0 003.67 11.36" />
                </svg>
              </button>
              <button className="cam-capture-btn" onClick={handleCapture} disabled={status !== 'ready'} title="Capture">
                <span />
              </button>
              <div style={{ width: 44 }} />
            </>
          ) : (
            <>
              <button className="cam-ctrl-text" onClick={handleRetake}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M21.5 2v6h-6" /><path d="M21.34 15.57a10 10 0 11-.57-8.38" />
                </svg>
                Retake
              </button>
              <a
                href={captured}
                download={`eyzo-tryon-${product.name?.replace(/\s+/g, '-')}.jpg`}
                className="cam-ctrl-text cam-ctrl-text--primary"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                Save Photo
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
