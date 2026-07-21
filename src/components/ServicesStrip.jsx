import './ServicesStrip.css'

const SERVICES = [
  {
    title: '100% Authentic',
    sub: 'Sealed by the house, traceable to source.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2 L4 6 V12 C4 17 7.5 21 12 22 C16.5 21 20 17 20 12 V6 Z" />
        <polyline points="9 12 11 14 15 10" />
      </svg>
    ),
  },
  {
    title: 'White-Glove Delivery',
    sub: 'Complimentary, insured, all of India.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="14" height="10" rx="1" />
        <path d="M16 10h4l2 3v4h-6z" />
        <circle cx="6" cy="19" r="2" />
        <circle cx="18" cy="19" r="2" />
      </svg>
    ),
  },
  {
    title: '14-Day Exchange',
    sub: 'Reconsider quietly, return gracefully.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 12a9 9 0 0 1 15.5-6.3L21 8" />
        <polyline points="21 3 21 8 16 8" />
        <path d="M21 12a9 9 0 0 1-15.5 6.3L3 16" />
        <polyline points="3 21 3 16 8 16" />
      </svg>
    ),
  },
  {
    title: 'Private Concierge',
    sub: 'A discreet line to our atelier, always.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 21l2-5.5A8.5 8.5 0 1 1 21 11.5z" />
      </svg>
    ),
  },
]

export default function ServicesStrip() {
  return (
    <section className="services-strip">
      <div className="container">
        <div className="services-grid">
          {SERVICES.map((s) => (
            <div key={s.title} className="service-card">
              <div className="service-card-icon">{s.icon}</div>
              <h4 className="service-card-title">{s.title}</h4>
              <p className="service-card-sub">{s.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
