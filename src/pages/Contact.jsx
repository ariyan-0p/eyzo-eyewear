import { useState } from 'react'
import './Contact.css'

// ---- Hardcoded contact details ----
const WHATSAPP = '919885370770'
const WHATSAPP_DISPLAY = '+91 98853 70770'
const EMAIL = 'care@eyzo.in'
const INSTAGRAM = 'https://www.instagram.com/clearvisioneyewear'
const INSTAGRAM_HANDLE = '@clearvisioneyewear'
const GOOGLE_REVIEWS = 'https://g.page/r/CUWbZSP9qpAYEBE/review'
const WHATSAPP_CHANNEL = 'https://whatsapp.com/channel/0029VbBkCBnJENy87PhGXL0P'

export default function Contact() {
  const [form, setForm] = useState({ name: '', message: '' })

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }))

  const sendWhatsApp = (e) => {
    e.preventDefault()
    const lines = [
      'Hello EYZO,',
      form.name ? `My name is ${form.name}.` : '',
      form.message || 'I have an enquiry.',
    ].filter(Boolean)
    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const CHANNELS = [
    {
      label: 'WhatsApp',
      sub: WHATSAPP_DISPLAY,
      href: `https://wa.me/${WHATSAPP}`,
      accent: 'wa',
      icon: (
        <svg width="22" height="22" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
          <path d="M27 16c0-6.075-4.925-11-11-11S5 9.925 5 16c0 1.957.508 3.802 1.4 5.404L5 27l5.704-1.392A10.954 10.954 0 0 0 16 27c6.075 0 11-4.925 11-11zm-2 0c0 4.968-4.032 9-9 9-1.7 0-3.298-.473-4.66-1.297l-3.34.82.835-3.275A8.954 8.954 0 0 1 7 16c0-4.968 4.032-9 9-9s9 4.032 9 9z" />
          <path d="M19.11 17.205c-.372 0-1.088 1.39-1.518 1.39a.63.63 0 0 1-.315-.1c-.802-.402-1.504-.817-2.163-1.4-.545-.484-1.146-1.205-1.46-1.854-.046-.094-.07-.176-.07-.255 0-.213.279-.466.467-.6.184-.135.366-.225.473-.428.043-.083.07-.158.07-.252 0-.094-.062-.196-.124-.32-.183-.367-.366-.733-.55-1.1l-.07-.142c-.062-.124-.124-.196-.236-.32-.08-.094-.16-.196-.244-.196h-.78c-.124 0-.366.018-.55.18a3.18 3.18 0 0 0-.94 2.367c0 1.4.95 2.778 1.087 2.961 1.504 1.985 3.005 3.487 5.054 4.236.366.124.71.198 1.087.235.366.05.762 0 1.087-.075.314-.075.95-.388 1.087-.764.124-.34.124-.633.087-.764-.043-.124-.166-.196-.349-.292z" />
        </svg>
      ),
    },
    {
      label: 'Call Us',
      sub: WHATSAPP_DISPLAY,
      href: `tel:+${WHATSAPP}`,
      accent: 'gold',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      ),
    },
    {
      label: 'Email',
      sub: EMAIL,
      href: `mailto:${EMAIL}`,
      accent: 'gold',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-10 6L2 7" />
        </svg>
      ),
    },
    {
      label: 'Instagram',
      sub: INSTAGRAM_HANDLE,
      href: INSTAGRAM,
      accent: 'gold',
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
      sub: 'Read what patrons say',
      href: GOOGLE_REVIEWS,
      accent: 'gold',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ),
    },
    {
      label: 'WhatsApp Channel',
      sub: 'Follow for new arrivals',
      href: WHATSAPP_CHANNEL,
      accent: 'wa',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
          <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
        </svg>
      ),
    },
  ]

  return (
    <main className="contact-page">
      {/* Hero */}
      <section className="contact-hero">
        <div className="container">
          <p className="contact-eyebrow">We&apos;re Here</p>
          <h1 className="contact-title">Get in <em>Touch</em></h1>
          <p className="contact-sub">
            Questions on a frame, a prescription, or an order? Our atelier replies personally — fastest on WhatsApp.
          </p>
          <a className="contact-hero-wa" href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer">
            <svg width="20" height="20" viewBox="0 0 32 32" fill="currentColor"><path d="M27 16c0-6.075-4.925-11-11-11S5 9.925 5 16c0 1.957.508 3.802 1.4 5.404L5 27l5.704-1.392A10.954 10.954 0 0 0 16 27c6.075 0 11-4.925 11-11zm-2 0c0 4.968-4.032 9-9 9-1.7 0-3.298-.473-4.66-1.297l-3.34.82.835-3.275A8.954 8.954 0 0 1 7 16c0-4.968 4.032-9 9-9s9 4.032 9 9z" /><path d="M19.11 17.205c-.372 0-1.088 1.39-1.518 1.39a.63.63 0 0 1-.315-.1c-.802-.402-1.504-.817-2.163-1.4-.545-.484-1.146-1.205-1.46-1.854-.046-.094-.07-.176-.07-.255 0-.213.279-.466.467-.6.184-.135.366-.225.473-.428.043-.083.07-.158.07-.252 0-.094-.062-.196-.124-.32-.183-.367-.366-.733-.55-1.1l-.07-.142c-.062-.124-.124-.196-.236-.32-.08-.094-.16-.196-.244-.196h-.78c-.124 0-.366.018-.55.18a3.18 3.18 0 0 0-.94 2.367c0 1.4.95 2.778 1.087 2.961 1.504 1.985 3.005 3.487 5.054 4.236.366.124.71.198 1.087.235.366.05.762 0 1.087-.075.314-.075.95-.388 1.087-.764.124-.34.124-.633.087-.764-.043-.124-.166-.196-.349-.292z" /></svg>
            Chat with us on WhatsApp
          </a>
        </div>
      </section>

      {/* Channels grid */}
      <section className="contact-channels section">
        <div className="container">
          <div className="contact-grid">
            {CHANNELS.map((c) => (
              <a
                key={c.label}
                href={c.href}
                target={c.href.startsWith('http') ? '_blank' : undefined}
                rel="noopener noreferrer"
                className={`contact-card contact-card--${c.accent}`}
              >
                <span className="contact-card-icon">{c.icon}</span>
                <span className="contact-card-text">
                  <span className="contact-card-label">{c.label}</span>
                  <span className="contact-card-sub">{c.sub}</span>
                </span>
                <span className="contact-card-arrow">&rarr;</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Quick message form → WhatsApp */}
      <section className="contact-form-section section">
        <div className="container">
          <div className="contact-form-wrap">
            <div className="contact-form-intro">
              <p className="contact-eyebrow">Send a Message</p>
              <h2 className="contact-form-title">Tell us what you need</h2>
              <p className="contact-form-note">
                Fill this in and we&apos;ll continue the conversation on WhatsApp — no waiting on email.
              </p>
            </div>
            <form className="contact-form" onSubmit={sendWhatsApp}>
              <div className="contact-field">
                <label>Your Name</label>
                <input type="text" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Name" />
              </div>
              <div className="contact-field">
                <label>Message</label>
                <textarea value={form.message} onChange={(e) => set('message', e.target.value)} rows={4} placeholder="How can we help?" />
              </div>
              <button type="submit" className="contact-form-submit">
                Continue on WhatsApp
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  )
}
