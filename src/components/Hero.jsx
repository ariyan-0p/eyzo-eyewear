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
        {/* Smoky lens — midnight tinted */}
        <linearGradient id="lensL" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor="#1a2240" stopOpacity="0.88"/>
          <stop offset="55%"  stopColor="#0e1322" stopOpacity="0.94"/>
          <stop offset="100%" stopColor="#070a14" stopOpacity="1"/>
        </linearGradient>
        <linearGradient id="lensR" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%"   stopColor="#1a2240" stopOpacity="0.88"/>
          <stop offset="55%"  stopColor="#0e1322" stopOpacity="0.94"/>
          <stop offset="100%" stopColor="#070a14" stopOpacity="1"/>
        </linearGradient>

        {/* Gold frame — antique with deep highlights */}
        <linearGradient id="goldFrame" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%"   stopColor="#f0d98c"/>
          <stop offset="30%"  stopColor="#d4af37"/>
          <stop offset="65%"  stopColor="#a8842a"/>
          <stop offset="100%" stopColor="#e4c869"/>
        </linearGradient>
        <linearGradient id="goldFrame2" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%"   stopColor="#f5e3a4"/>
          <stop offset="50%"  stopColor="#c9a961"/>
          <stop offset="100%" stopColor="#a8842a"/>
        </linearGradient>
        <linearGradient id="templeGoldL" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%"   stopColor="#d4af37"/>
          <stop offset="50%"  stopColor="#b8964a"/>
          <stop offset="100%" stopColor="#8a6f2e"/>
        </linearGradient>
        <linearGradient id="templeGoldR" x1="100%" y1="0%" x2="0%" y2="0%">
          <stop offset="0%"   stopColor="#d4af37"/>
          <stop offset="50%"  stopColor="#b8964a"/>
          <stop offset="100%" stopColor="#8a6f2e"/>
        </linearGradient>

        <radialGradient id="catchL" cx="28%" cy="22%" r="38%">
          <stop offset="0%"   stopColor="rgba(245,225,165,0.14)"/>
          <stop offset="100%" stopColor="transparent"/>
        </radialGradient>
        <radialGradient id="catchR" cx="72%" cy="22%" r="38%">
          <stop offset="0%"   stopColor="rgba(245,225,165,0.12)"/>
          <stop offset="100%" stopColor="transparent"/>
        </radialGradient>

        <clipPath id="clipL">
          <path d="M 30 85 Q 30 48 68 44 L 195 44 Q 230 44 230 85 L 230 130 Q 230 162 195 162 L 68 162 Q 30 162 30 130 Z"/>
        </clipPath>
        <clipPath id="clipR">
          <path d="M 250 85 Q 250 48 285 44 L 412 44 Q 448 44 448 85 L 448 130 Q 448 162 412 162 L 285 162 Q 250 162 250 130 Z"/>
        </clipPath>

        <filter id="rimGlow" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="1.2" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>

      {/* Temples */}
      <path d="M 30 103 Q 16 103 8 106 L 4 109" stroke="url(#templeGoldL)" strokeWidth="5" strokeLinecap="round" fill="none"/>
      <path d="M 30 101 Q 16 101 8 104" stroke="rgba(240,217,140,0.4)" strokeWidth="1.2" strokeLinecap="round" fill="none"/>
      <path d="M 450 103 Q 464 103 472 106 L 476 109" stroke="url(#templeGoldR)" strokeWidth="5" strokeLinecap="round" fill="none"/>
      <path d="M 450 101 Q 464 101 472 104" stroke="rgba(240,217,140,0.4)" strokeWidth="1.2" strokeLinecap="round" fill="none"/>

      {/* Lens fills */}
      <path d="M 30 85 Q 30 48 68 44 L 195 44 Q 230 44 230 85 L 230 130 Q 230 162 195 162 L 68 162 Q 30 162 30 130 Z" fill="url(#lensL)"/>
      <path d="M 250 85 Q 250 48 285 44 L 412 44 Q 448 44 448 85 L 448 130 Q 448 162 412 162 L 285 162 Q 250 162 250 130 Z" fill="url(#lensR)"/>

      {/* Lens reflections */}
      <rect x="30" y="44" width="200" height="118" fill="url(#catchL)" clipPath="url(#clipL)"/>
      <path d="M 55 48 L 92 44 L 115 54 L 60 80 Z" fill="rgba(245,225,165,0.06)" clipPath="url(#clipL)"/>
      <rect x="250" y="44" width="198" height="118" fill="url(#catchR)" clipPath="url(#clipR)"/>
      <path d="M 365 44 L 412 44 L 430 58 L 388 78 Z" fill="rgba(245,225,165,0.06)" clipPath="url(#clipR)"/>

      {/* Gold frames */}
      <path d="M 30 85 Q 30 48 68 44 L 195 44 Q 230 44 230 85 L 230 130 Q 230 162 195 162 L 68 162 Q 30 162 30 130 Z"
            fill="none" stroke="url(#goldFrame)" strokeWidth="4.5" filter="url(#rimGlow)"/>
      <path d="M 34 86 Q 34 51 69 47.5 L 194 47.5 Q 226 48 226 86 L 226 129 Q 226 158 194 158.5 L 69 158.5 Q 34 158 34 129 Z"
            fill="none" stroke="rgba(245,225,165,0.42)" strokeWidth="1"/>

      <path d="M 250 85 Q 250 48 285 44 L 412 44 Q 448 44 448 85 L 448 130 Q 448 162 412 162 L 285 162 Q 250 162 250 130 Z"
            fill="none" stroke="url(#goldFrame2)" strokeWidth="4.5" filter="url(#rimGlow)"/>
      <path d="M 254 86 Q 254 48 285 47.5 L 411 47.5 Q 444 48 444 86 L 444 129 Q 444 158 411 158.5 L 285 158.5 Q 254 158 254 129 Z"
            fill="none" stroke="rgba(245,225,165,0.42)" strokeWidth="1"/>

      {/* Bridge with ornate detail */}
      <path d="M 230 100 C 234 92 238 90 240 90 C 242 90 246 92 250 100" stroke="url(#goldFrame)" strokeWidth="4" fill="none" strokeLinecap="round"/>
      <path d="M 232 98 C 235 92 240 90.5 248 98" stroke="rgba(245,225,165,0.5)" strokeWidth="1" fill="none" strokeLinecap="round"/>
      <circle cx="240" cy="94" r="2.6" fill="url(#goldFrame)"/>
      <circle cx="240" cy="94" r="1" fill="#fff4d4" opacity="0.95"/>

      {/* Nose pads */}
      <path d="M 230 106 C 226 106 223 108 223 112 C 223 115 225 117 228 117 C 231 117 233 115 233 112 L 233 108 Z" fill="rgba(212,175,55,0.35)" stroke="rgba(212,175,55,0.6)" strokeWidth="0.7"/>
      <path d="M 250 106 C 254 106 257 108 257 112 C 257 115 255 117 252 117 C 249 117 247 115 247 112 L 247 108 Z" fill="rgba(212,175,55,0.35)" stroke="rgba(212,175,55,0.6)" strokeWidth="0.7"/>

      {/* Hinges */}
      <rect x="26" y="91" width="10" height="24" rx="1.5" fill="url(#goldFrame)" opacity="0.95"/>
      <rect x="27.5" y="93" width="7" height="20" rx="1" fill="rgba(245,225,165,0.32)"/>
      <line x1="31" y1="95" x2="31" y2="111" stroke="rgba(138,111,46,0.7)" strokeWidth="0.7"/>
      <circle cx="31" cy="98" r="1.6" fill="rgba(255,244,212,0.85)"/>
      <circle cx="31" cy="108" r="1.6" fill="rgba(255,244,212,0.85)"/>

      <rect x="444" y="91" width="10" height="24" rx="1.5" fill="url(#goldFrame2)" opacity="0.95"/>
      <rect x="445.5" y="93" width="7" height="20" rx="1" fill="rgba(245,225,165,0.32)"/>
      <line x1="449" y1="95" x2="449" y2="111" stroke="rgba(138,111,46,0.7)" strokeWidth="0.7"/>
      <circle cx="449" cy="98" r="1.6" fill="rgba(255,244,212,0.85)"/>
      <circle cx="449" cy="108" r="1.6" fill="rgba(255,244,212,0.85)"/>

      {/* Top edge highlights */}
      <path d="M 33 78 Q 55 46 130 44 L 165 44 Q 220 44 227 75" stroke="rgba(255,244,212,0.32)" strokeWidth="1.3" fill="none" strokeLinecap="round"/>
      <path d="M 253 75 Q 260 46 320 44 L 375 44 Q 430 44 447 78" stroke="rgba(255,244,212,0.32)" strokeWidth="1.3" fill="none" strokeLinecap="round"/>

      {/* EYZO engraving in serif */}
      <text x="130" y="110" textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontSize="11" fontWeight="500" letterSpacing="4" fill="rgba(212,175,55,0.42)" fontStyle="italic">eyzo</text>

      {/* Fleur-de-lis style mark on right lens */}
      <g transform="translate(349, 103)" opacity="0.32">
        <path d="M 0 -8 L 0 8 M -6 -4 Q 0 -10 6 -4 M -5 4 Q 0 10 5 4" stroke="#d4af37" strokeWidth="0.8" fill="none" strokeLinecap="round"/>
        <circle cx="0" cy="0" r="1.4" fill="#d4af37"/>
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
            <span>Maison Eyzo — Spring Collection MMXXVI</span>
          </div>

          <h1 className="hero-title">
            The Art of <em>Seeing,</em><br />
            Refined Through<br />
            <em>Generations.</em>
          </h1>

          <p className="hero-sub">
            An atelier of curated eyewear — Ray-Ban, Cartier, Tom Ford, Persol,<br />
            Bvlgari and beyond. Each pair sourced, authenticated, and presented<br />
            with the reverence it deserves.
          </p>

          <div className="hero-actions">
            <Link to="/shop" className="btn-primary">
              Discover the Collection
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
            <Link to="/about" className="btn-outline">The Maison</Link>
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
            <span className="stat-lbl">Heritage Houses</span>
          </div>
          <div className="stat-item">
            <span className="stat-val">100<span>%</span></span>
            <span className="stat-lbl">Authenticity Assured</span>
          </div>
          <div className="stat-item">
            <span className="stat-val">50<span>K+</span></span>
            <span className="stat-lbl">Devoted Patrons</span>
          </div>
          <div className="stat-item">
            <span className="stat-val">4.9<span>★</span></span>
            <span className="stat-lbl">Connoisseur Rating</span>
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
