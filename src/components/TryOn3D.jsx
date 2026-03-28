import { useState, useEffect, Suspense, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Environment, ContactShadows, useGLTF, Center, Html } from '@react-three/drei'
import './TryOn3D.css'

function Model({ url }) {
  const { scene } = useGLTF(url)
  const ref = useRef()

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.15
    }
  })

  return (
    <Center>
      <primitive ref={ref} object={scene} scale={1} />
    </Center>
  )
}

function LoadingSpinner() {
  return (
    <Html center>
      <div className="tryon-canvas-loader">
        <div className="tryon-spinner" />
        <span>Loading 3D Model...</span>
      </div>
    </Html>
  )
}

function Scene({ modelUrl, autoRotate }) {
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 8, 5]} intensity={1.2} castShadow />
      <directionalLight position={[-3, 4, -5]} intensity={0.4} />
      <spotLight position={[0, 10, 0]} intensity={0.6} angle={0.3} penumbra={1} />
      <Suspense fallback={<LoadingSpinner />}>
        <Model url={modelUrl} />
        <ContactShadows position={[0, -1.2, 0]} opacity={0.4} scale={8} blur={2.5} far={4} />
        <Environment preset="studio" />
      </Suspense>
      <OrbitControls
        autoRotate={autoRotate}
        autoRotateSpeed={1.5}
        enablePan={false}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 1.8}
        minDistance={2}
        maxDistance={8}
      />
    </>
  )
}

export default function TryOn3D({ product, onClose }) {
  const [autoRotate, setAutoRotate] = useState(true)
  const modelUrl = product?.model3d || ''

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    const handleKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKey)
    }
  }, [onClose])

  return (
    <div className="tryon-overlay" onClick={onClose}>
      <div className="tryon-container" onClick={(e) => e.stopPropagation()}>
        <button className="tryon-close" onClick={onClose} aria-label="Close">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="tryon-header">
          <div className="tryon-header-info">
            <span className="tryon-brand">{product.brand || product.category}</span>
            <h2 className="tryon-name">{product.name}</h2>
          </div>
          <div className="tryon-badge-3d">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
            3D VIEW
          </div>
        </div>

        {modelUrl ? (
          <div className="tryon-canvas-wrap">
            <Canvas
              camera={{ position: [0, 1, 5], fov: 45 }}
              gl={{ antialias: true, alpha: true }}
              dpr={[1, 2]}
            >
              <Scene modelUrl={modelUrl} autoRotate={autoRotate} />
            </Canvas>

            <div className="tryon-controls">
              <button
                className={`tryon-ctrl-btn ${autoRotate ? 'active' : ''}`}
                onClick={() => setAutoRotate(!autoRotate)}
                title={autoRotate ? 'Stop rotation' : 'Auto rotate'}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M21.5 2v6h-6" />
                  <path d="M21.34 15.57a10 10 0 11-.57-8.38" />
                </svg>
              </button>
            </div>

            <div className="tryon-instructions">
              <span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                </svg>
                Drag to rotate &middot; Scroll to zoom
              </span>
            </div>
          </div>
        ) : (
          <div className="tryon-placeholder">
            <div className="tryon-placeholder-icon">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
              <div className="tryon-placeholder-pulse" />
            </div>
            <h3 className="tryon-placeholder-title">3D Model Coming Soon</h3>
            <p className="tryon-placeholder-text">
              The 3D model for this product is being generated.<br />
              Check back soon to explore it in full 360&deg; detail.
            </p>
            <div className="tryon-placeholder-steps">
              <div className="tryon-step">
                <div className="tryon-step-num">1</div>
                <span>Product image uploaded</span>
              </div>
              <div className="tryon-step-arrow">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                </svg>
              </div>
              <div className="tryon-step processing">
                <div className="tryon-step-num">2</div>
                <span>AI generates 3D model</span>
              </div>
              <div className="tryon-step-arrow">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                </svg>
              </div>
              <div className="tryon-step">
                <div className="tryon-step-num">3</div>
                <span>Interactive 3D viewer</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
