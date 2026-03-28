import { Link } from 'react-router-dom'
import './Hero.css'

function EyeglassesSVG() {
  return (
    <svg
      className="glasses-svg"
      viewBox="0 0 480 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="lensL" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor="#1a2340" stopOpacity="0.9"/>
          <stop offset="40%"  stopColor="#111827" stopOpacity="0.95"/>
          <stop offset="100%" stopColor="#0d1117" stopOpacity="1"/>
        </linearGradient>
        <linearGradient id="lensR" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%"   stopColor="#1a2340" stopOpacity="0.9"/>
          <stop offset="40%"  stopColor="#111827" stopOpacity="0.95"/>
          <stop offset="100%" stopColor="#0d1117" stopOpacity="1"/>
        </linearGradient>

        {/* Blue-tinted frame gradients matching --accent-gold (#2563eb) */}
        <linearGradient id="frameBlue" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%"   stopColor="#60a5fa"/>
          <stop offset="35%"  stopColor="#3b82f6"/>
          <stop offset="70%"  stopColor="#1d4ed8"/>
          <stop offset="100%" stopColor="#3b82f6"/>
        </linearGradient>
        <linearGradient id="frameBlue2" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%"   stopColor="#93c5fd"/>
          <stop offset="50%"  stopColor="#2563eb"/>
          <stop offset="100%" stopColor="#3b82f6"/>
        </linearGradient>
        <linearGradient id="templeBlueL" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%"   stopColor="#3b82f6"/>
          <stop offset="40%"  stopColor="#2563eb"/>
          <stop offset="100%" stopColor="#1e3a8a"/>
        </linearGradient>
        <linearGradient id="templeBlueR" x1="100%" y1="0%" x2="0%" y2="0%">
          <stop offset="0%"   stopColor="#3b82f6"/>
          <stop offset="40%"  stopColor="#2563eb"/>
          <stop offset="100%" stopColor="#1e3a8a"/>
        </linearGradient>

        <radialGradient id="catchL" cx="28%" cy="22%" r="38%">
          <stop offset="0%"   stopColor="rgba(255,255,255,0.13)"/>
          <stop offset="100%" stopColor="transparent"/>
        </radialGradient>
        <radialGradient id="catchR" cx="72%" cy="22%" r="38%">
          <stop offset="0%"   stopColor="rgba(255,255,255,0.10)"/>
          <stop offset="100%" stopColor="transparent"/>
        </radialGradient>

        <clipPath id="clipL">
          <path d="M 30 85 Q 30 48 68 44 L 195 44 Q 230 44 230 85 L 230 130 Q 230 162 195 162 L 68 162 Q 30 162 30 130 Z"/>
        </clipPath>
        <clipPath id="clipR">
          <path d="M 250 85 Q 250 48 285 44 L 412 44 Q 448 44 448 85 L 448 130 Q 448 162 412 162 L 285 162 Q 250 162 250 130 Z"/>
        </clipPath>

        <filter id="rimGlow" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="1.5" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>

      {/* Temples */}
      <path d="M 30 103 Q 16 103 8 106 L 4 109" stroke="url(#templeBlueL)" strokeWidth="5.5" strokeLinecap="round" fill="none"/>
      <path d="M 30 101 Q 16 101 8 104" stroke="rgba(96,165,250,0.45)" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
      <path d="M 450 103 Q 464 103 472 106 L 476 109" stroke="url(#templeBlueR)" strokeWidth="5.5" strokeLinecap="round" fill="none"/>
      <path d="M 450 101 Q 464 101 472 104" stroke="rgba(96,165,250,0.45)" strokeWidth="1.5" strokeLinecap="round" fill="none"/>

      {/* Lens fills */}
      <path d="M 30 85 Q 30 48 68 44 L 195 44 Q 230 44 230 85 L 230 130 Q 230 162 195 162 L 68 162 Q 30 162 30 130 Z" fill="url(#lensL)"/>
      <path d="M 250 85 Q 250 48 285 44 L 412 44 Q 448 44 448 85 L 448 130 Q 448 162 412 162 L 285 162 Q 250 162 250 130 Z" fill="url(#lensR)"/>

      {/* Lens reflections */}
      <rect x="30" y="44" width="200" height="118" fill="url(#catchL)" clipPath="url(#clipL)"/>
      <path d="M 55 48 L 92 44 L 115 54 L 60 80 Z" fill="rgba(255,255,255,0.05)" clipPath="url(#clipL)"/>
      <rect x="250" y="44" width="198" height="118" fill="url(#catchR)" clipPath="url(#clipR)"/>
      <path d="M 365 44 L 412 44 L 430 58 L 388 78 Z" fill="rgba(255,255,255,0.05)" clipPath="url(#clipR)"/>

      {/* Blue frames */}
      <path d="M 30 85 Q 30 48 68 44 L 195 44 Q 230 44 230 85 L 230 130 Q 230 162 195 162 L 68 162 Q 30 162 30 130 Z"
            fill="none" stroke="url(#frameBlue)" strokeWidth="5" filter="url(#rimGlow)"/>
      <path d="M 34 86 Q 34 51 69 47.5 L 194 47.5 Q 226 48 226 86 L 226 129 Q 226 158 194 158.5 L 69 158.5 Q 34 158 34 129 Z"
            fill="none" stroke="rgba(96,165,250,0.35)" strokeWidth="1.2"/>

      <path d="M 250 85 Q 250 48 285 44 L 412 44 Q 448 44 448 85 L 448 130 Q 448 162 412 162 L 285 162 Q 250 162 250 130 Z"
            fill="none" stroke="url(#frameBlue2)" strokeWidth="5" filter="url(#rimGlow)"/>
      <path d="M 254 86 Q 254 48 285 47.5 L 411 47.5 Q 444 48 444 86 L 444 129 Q 444 158 411 158.5 L 285 158.5 Q 254 158 254 129 Z"
            fill="none" stroke="rgba(96,165,250,0.35)" strokeWidth="1.2"/>

      {/* Bridge */}
      <path d="M 230 100 C 234 92 238 90 240 90 C 242 90 246 92 250 100" stroke="url(#frameBlue)" strokeWidth="4.5" fill="none" strokeLinecap="round"/>
      <path d="M 232 98 C 235 92 240 90.5 248 98" stroke="rgba(96,165,250,0.4)" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
      <circle cx="240" cy="94" r="2.8" fill="url(#frameBlue)" opacity="0.9"/>
      <circle cx="240" cy="94" r="1.2" fill="#bfdbfe" opacity="0.8"/>

      {/* Nose pads */}
      <path d="M 230 106 C 226 106 223 108 223 112 C 223 115 225 117 228 117 C 231 117 233 115 233 112 L 233 108 Z" fill="rgba(59,130,246,0.4)" stroke="rgba(59,130,246,0.6)" strokeWidth="0.8"/>
      <path d="M 250 106 C 254 106 257 108 257 112 C 257 115 255 117 252 117 C 249 117 247 115 247 112 L 247 108 Z" fill="rgba(59,130,246,0.4)" stroke="rgba(59,130,246,0.6)" strokeWidth="0.8"/>

      {/* Hinges */}
      <rect x="26" y="91" width="10" height="24" rx="2" fill="url(#frameBlue)" opacity="0.9"/>
      <rect x="27.5" y="93" width="7" height="20" rx="1.5" fill="rgba(96,165,250,0.3)"/>
      <line x1="31" y1="95" x2="31" y2="111" stroke="rgba(37,99,235,0.6)" strokeWidth="0.8"/>
      <circle cx="31" cy="98" r="1.8" fill="rgba(147,197,253,0.7)"/>
      <circle cx="31" cy="108" r="1.8" fill="rgba(147,197,253,0.7)"/>

      <rect x="444" y="91" width="10" height="24" rx="2" fill="url(#frameBlue2)" opacity="0.9"/>
      <rect x="445.5" y="93" width="7" height="20" rx="1.5" fill="rgba(96,165,250,0.3)"/>
      <line x1="449" y1="95" x2="449" y2="111" stroke="rgba(37,99,235,0.6)" strokeWidth="0.8"/>
      <circle cx="449" cy="98" r="1.8" fill="rgba(147,197,253,0.7)"/>
      <circle cx="449" cy="108" r="1.8" fill="rgba(147,197,253,0.7)"/>

      {/* Top edge highlights */}
      <path d="M 33 78 Q 55 46 130 44 L 165 44 Q 220 44 227 75" stroke="rgba(147,197,253,0.3)" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <path d="M 253 75 Q 260 46 320 44 L 375 44 Q 430 44 447 78" stroke="rgba(147,197,253,0.3)" strokeWidth="1.5" fill="none" strokeLinecap="round"/>

      {/* EYZO engraving */}
      <text x="130" y="108" textAnchor="middle" fontFamily="'Orbitron', sans-serif" fontSize="9" fontWeight="400" letterSpacing="5" fill="rgba(59,130,246,0.3)">EYZO</text>

      {/* Decorative brand mark on right lens */}
      <g transform="translate(349, 103)" opacity="0.2">
        <line x1="-7" y1="0" x2="7" y2="0" stroke="#3b82f6" strokeWidth="0.8"/>
        <line x1="0" y1="-7" x2="0" y2="7" stroke="#3b82f6" strokeWidth="0.8"/>
        <line x1="-5" y1="-5" x2="5" y2="5" stroke="#3b82f6" strokeWidth="0.5"/>
        <line x1="5" y1="-5" x2="-5" y2="5" stroke="#3b82f6" strokeWidth="0.5"/>
        <circle cx="0" cy="0" r="2" fill="none" stroke="#3b82f6" strokeWidth="0.6"/>
      </g>
    </svg>
  )
}

export default function Hero() {
  return (
    <section className="hero">
      <div className="grid-lines">
        <div className="gl" />
        <div className="gl" />
        <div className="gl" />
      </div>
      <div className="ambient amb1" />
      <div className="ambient amb2" />

      <div className="hero-inner">
        {/* LEFT */}
        <div className="hero-left">
          <div className="badge">
            <span className="badge-dot" />
            <span>New Arrivals — Spring 2026</span>
          </div>

          <h1 className="hero-title">
            The Finest Eyewear,<br />
            <em>Curated</em> for You
          </h1>

          <p className="hero-sub">
            Ray-Ban. Burberry. Prada. Tom Ford. Versace. Gucci.<br />
            India&apos;s premier destination for luxury eyewear —<br />
            every pair authentic, every brand iconic.
          </p>

          <div className="hero-actions">
            <Link to="/shop" className="btn-primary">
              Explore Collection
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
            <Link to="/about" className="btn-outline">Why EYZO</Link>
          </div>
        </div>

        {/* RIGHT */}
        <div className="hero-right">
          <div className="glasses-wrap">
            <div className="glow-orb glow-l" />
            <div className="glow-orb glow-r" />
            <div className="orbit-ring">
              <div className="orbit-dot" />
            </div>
            <div className="shimmer-wrap" />
            <EyeglassesSVG />
          </div>
        </div>
      </div>

      {/* STATS BAR */}
      <div className="stats-bar">
        <div className="stats-inner">
          <div className="stat-item">
            <span className="stat-val">25<span>+</span></span>
            <span className="stat-lbl">Premium Brands</span>
          </div>
          <div className="stat-item">
            <span className="stat-val">100<span>%</span></span>
            <span className="stat-lbl">Authentic Guarantee</span>
          </div>
          <div className="stat-item">
            <span className="stat-val">50<span>K+</span></span>
            <span className="stat-lbl">Happy Customers</span>
          </div>
          <div className="stat-item">
            <span className="stat-val">4.9<span>★</span></span>
            <span className="stat-lbl">Customer Rating</span>
          </div>
        </div>
      </div>

      {/* SCROLL INDICATOR */}
      <div className="scroll-hint">
        <span>Explore</span>
        <div className="scroll-line">
          <div className="scroll-dot" />
        </div>
      </div>
    </section>
  )
}