const SPECS = {
  sunglasses: (
    <g>
      <circle cx="7" cy="11" r="5" />
      <circle cx="17" cy="11" r="5" />
      <path d="M12 11c-.2-1.2.5-2 1-2" />
      <path d="M12 11c.2-1.2-.5-2-1-2" />
      <path d="M2 9L0 7" /><path d="M22 9l2-2" />
    </g>
  ),
  optical: (
    <g>
      <rect x="1" y="7" width="9" height="8" rx="2" />
      <rect x="14" y="7" width="9" height="8" rx="2" />
      <path d="M10 11c.5-1 1.5-1.5 2-1.5s1.5.5 2 1.5" />
      <path d="M1 10L-1 8" /><path d="M23 10l2-2" />
    </g>
  ),
  sport: (
    <g>
      <path d="M1 10c0-2 2-4 5-4h3c1 0 2 .5 3 1.5 1-1 2-1.5 3-1.5h3c3 0 5 2 5 4v1c0 3-2 5-5.5 5h-2c-1 0-2-.5-2.5-1.5-.5 1-1.5 1.5-2.5 1.5h-2C3 16 1 14 1 11z" />
    </g>
  ),
  luxury: (
    <g>
      <rect x="2" y="8" width="8" height="6" rx="1" />
      <rect x="14" y="8" width="8" height="6" rx="1" />
      <path d="M10 11h4" />
      <path d="M2 11L0 9" /><path d="M22 11l2-2" />
    </g>
  ),
}

export function SpecsIcon({ type = 'sunglasses', size = 64, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-2 0 28 22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`specs-icon ${className}`}
    >
      {SPECS[type] || SPECS.sunglasses}
    </svg>
  )
}

export function HeroSpecs({ className = '' }) {
  return (
    <svg
      viewBox="0 0 400 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`hero-specs ${className}`}
    >
      {/* Left lens */}
      <rect x="30" y="30" width="140" height="100" rx="20" stroke="currentColor" strokeWidth="1.5" />
      <rect x="38" y="38" width="124" height="84" rx="14" stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
      {/* Lens shine */}
      <ellipse cx="75" cy="60" rx="30" ry="18" fill="currentColor" opacity="0.03" />
      <line x1="50" y1="50" x2="80" y2="45" stroke="currentColor" strokeWidth="0.5" opacity="0.15" />
      <line x1="55" y1="58" x2="75" y2="54" stroke="currentColor" strokeWidth="0.3" opacity="0.1" />

      {/* Right lens */}
      <rect x="230" y="30" width="140" height="100" rx="20" stroke="currentColor" strokeWidth="1.5" />
      <rect x="238" y="38" width="124" height="84" rx="14" stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
      {/* Lens shine */}
      <ellipse cx="275" cy="60" rx="30" ry="18" fill="currentColor" opacity="0.03" />
      <line x1="250" y1="50" x2="280" y2="45" stroke="currentColor" strokeWidth="0.5" opacity="0.15" />
      <line x1="255" y1="58" x2="275" y2="54" stroke="currentColor" strokeWidth="0.3" opacity="0.1" />

      {/* Bridge */}
      <path d="M170 65 C180 45 220 45 230 65" stroke="currentColor" strokeWidth="1.5" />

      {/* Left temple */}
      <path d="M30 55 L8 40" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="6" cy="38" r="2" fill="currentColor" opacity="0.2" />

      {/* Right temple */}
      <path d="M370 55 L392 40" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="394" cy="38" r="2" fill="currentColor" opacity="0.2" />

      {/* Decorative nose pads */}
      <ellipse cx="175" cy="78" rx="4" ry="6" stroke="currentColor" strokeWidth="0.8" opacity="0.4" />
      <ellipse cx="225" cy="78" rx="4" ry="6" stroke="currentColor" strokeWidth="0.8" opacity="0.4" />
    </svg>
  )
}

export function LensFlare({ className = '' }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" className={`lens-flare ${className}`}>
      <circle cx="50" cy="50" r="48" stroke="currentColor" strokeWidth="0.5" opacity="0.1" />
      <circle cx="50" cy="50" r="35" stroke="currentColor" strokeWidth="0.3" opacity="0.08" />
      <circle cx="50" cy="50" r="20" stroke="currentColor" strokeWidth="0.3" opacity="0.06" />
      <ellipse cx="38" cy="38" rx="12" ry="8" fill="currentColor" opacity="0.03" transform="rotate(-20 38 38)" />
    </svg>
  )
}
