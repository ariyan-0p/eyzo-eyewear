import { useEffect } from 'react'
import './Connect.css'

// Update any link here when needed
const LINKS = [
  {
    label: 'Visit Our Website',
    sub: 'Shop the collection',
    href: 'https://eyzo.in/shop',
    variant: 'primary',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    sub: '@clearvisioneyewear',
    href: 'https://www.instagram.com/clearvisioneyewear',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    ),
  },
  {
    label: 'Google Reviews',
    sub: 'Read what our patrons say',
    href: 'https://g.page/r/CUWbZSP9qpAYEBE/review',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
  },
  {
    label: 'Join Our WhatsApp Channel',
    sub: 'Follow Clear Vision Eyewear',
    href: 'https://whatsapp.com/channel/0029VbBkCBnJENy87PhGXL0P',
    icon: (
      <svg width="22" height="22" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
        <path d="M27 16c0-6.075-4.925-11-11-11S5 9.925 5 16c0 1.957.508 3.802 1.4 5.404L5 27l5.704-1.392A10.954 10.954 0 0 0 16 27c6.075 0 11-4.925 11-11zm-2 0c0 4.968-4.032 9-9 9-1.7 0-3.298-.473-4.66-1.297l-3.34.82.835-3.275A8.954 8.954 0 0 1 7 16c0-4.968 4.032-9 9-9s9 4.032 9 9z" />
        <path d="M19.11 17.205c-.372 0-1.088 1.39-1.518 1.39a.63.63 0 0 1-.315-.1c-.802-.402-1.504-.817-2.163-1.4-.545-.484-1.146-1.205-1.46-1.854-.046-.094-.07-.176-.07-.255 0-.213.279-.466.467-.6.184-.135.366-.225.473-.428.043-.083.07-.158.07-.252 0-.094-.062-.196-.124-.32-.183-.367-.366-.733-.55-1.1-.183-.367-.366-.733-.549-1.1l-.07-.142c-.062-.124-.124-.196-.236-.32-.08-.094-.16-.196-.244-.196h-.78c-.124 0-.366.018-.55.18a3.18 3.18 0 0 0-.94 2.367c0 1.4.95 2.778 1.087 2.961 1.504 1.985 3.005 3.487 5.054 4.236.366.124.71.198 1.087.235.366.05.762 0 1.087-.075.314-.075.95-.388 1.087-.764.124-.34.124-.633.087-.764-.043-.124-.166-.196-.349-.292z" />
      </svg>
    ),
  },
]

export default function Connect() {
  useEffect(() => {
    const prev = document.title
    document.title = 'Eyzo — Connect'
    return () => { document.title = prev }
  }, [])

  return (
    <main className="connect-page">
      <div className="connect-bg" aria-hidden>
        <div className="connect-orb connect-orb--1" />
        <div className="connect-orb connect-orb--2" />
      </div>

      <div className="connect-card">
        <div className="connect-corner connect-corner--tl" />
        <div className="connect-corner connect-corner--br" />

        <span className="connect-logo">EYZO</span>
        <span className="connect-tagline">Maison d&apos;Eyewear</span>

        <div className="connect-rule" aria-hidden>
          <span />
          <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
            <polygon points="5,0 10,5 5,10 0,5" />
          </svg>
          <span />
        </div>

        <h1 className="connect-greeting">Welcome.</h1>
        <p className="connect-intro">
          One place for everything &mdash; the storefront, the conversations, the reviews.
        </p>

        <div className="connect-links">
          {LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`connect-link ${link.variant === 'primary' ? 'connect-link--primary' : ''}`}
            >
              <span className="connect-link-icon">{link.icon}</span>
              <span className="connect-link-text">
                <span className="connect-link-label">{link.label}</span>
                <span className="connect-link-sub">{link.sub}</span>
              </span>
              <span className="connect-link-arrow">&rarr;</span>
            </a>
          ))}
        </div>

        <p className="connect-foot">&copy; {new Date().getFullYear()} Eyzo &middot; All rights reserved</p>
      </div>
    </main>
  )
}
