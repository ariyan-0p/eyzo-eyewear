import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useProducts } from '../context/ProductContext'
import { getImageUrl } from '../utils/api'
import { formatPrice } from '../utils/formatPrice'
import { answer, greeting, QUICK_CHIPS } from '../utils/chatLogic'
import './ChatBot.css'

const STORAGE_KEY = 'eyzo-chat-history'

export default function ChatBot() {
  const { products } = useProducts()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY)
      if (raw) return JSON.parse(raw)
    } catch {}
    return [{ from: 'bot', blocks: greeting(), ts: Date.now() }]
  })
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const scrollerRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages)) } catch {}
  }, [messages])

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        inputRef.current?.focus()
        scrollerRef.current?.scrollTo({ top: scrollerRef.current.scrollHeight, behavior: 'smooth' })
      }, 80)
    }
  }, [open, messages])

  const send = (text) => {
    const value = text.trim()
    if (!value) return
    const userMsg = { from: 'user', blocks: [{ kind: 'text', body: value }], ts: Date.now() }
    setMessages((m) => [...m, userMsg])
    setInput('')
    setTyping(true)

    // Tiny delay for "typing…" feel
    setTimeout(() => {
      const reply = answer(value, { products })
      setMessages((m) => [...m, { from: 'bot', blocks: reply, ts: Date.now() }])
      setTyping(false)
    }, 280)
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send(input)
    }
  }

  const reset = () => {
    setMessages([{ from: 'bot', blocks: greeting(), ts: Date.now() }])
  }

  return (
    <>
      <button
        type="button"
        className={`chatbot-fab ${open ? 'open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close chat' : 'Open chat assistant'}
      >
        {open ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            <line x1="8" y1="10" x2="8.01" y2="10" />
            <line x1="12" y1="10" x2="12.01" y2="10" />
            <line x1="16" y1="10" x2="16.01" y2="10" />
          </svg>
        )}
      </button>

      {open && (
        <div className="chatbot-panel" role="dialog" aria-label="Chat assistant">
          <div className="chatbot-header">
            <div className="chatbot-header-left">
              <div className="chatbot-avatar">EY</div>
              <div className="chatbot-header-text">
                <span className="chatbot-title">Eyzo Concierge</span>
                <span className="chatbot-sub"><span className="chatbot-dot" /> Atelier assistant</span>
              </div>
            </div>
            <div className="chatbot-header-actions">
              <button className="chatbot-header-btn" onClick={reset} title="Start over" aria-label="Reset conversation">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 12a9 9 0 1 0 3.5-7.1" />
                  <polyline points="3 4 3 10 9 10" />
                </svg>
              </button>
              <button className="chatbot-header-btn" onClick={() => setOpen(false)} title="Close" aria-label="Close chat">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>

          <div className="chatbot-scroll" ref={scrollerRef}>
            {messages.map((m, i) => (
              <Message key={i} msg={m} onChipClick={send} onLinkClick={() => setOpen(false)} />
            ))}
            {typing && (
              <div className="chatbot-msg bot">
                <div className="chatbot-bubble">
                  <span className="chatbot-typing">
                    <span /><span /><span />
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="chatbot-input-wrap">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ask about a frame, brand or policy…"
              className="chatbot-input"
            />
            <button
              type="button"
              className="chatbot-send"
              onClick={() => send(input)}
              disabled={!input.trim()}
              aria-label="Send"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  )
}

function Message({ msg, onChipClick, onLinkClick }) {
  return (
    <div className={`chatbot-msg ${msg.from}`}>
      <div className="chatbot-bubble">
        {msg.blocks.map((b, i) => {
          if (b.kind === 'text') {
            return <p key={i} className="chatbot-text">{b.body}</p>
          }
          if (b.kind === 'chips') {
            return (
              <div key={i} className="chatbot-chips">
                {b.items.map((chip) => (
                  <button key={chip} type="button" className="chatbot-chip" onClick={() => onChipClick(chip)}>
                    {chip}
                  </button>
                ))}
              </div>
            )
          }
          if (b.kind === 'products') {
            return (
              <div key={i} className="chatbot-products">
                {b.items.map((p) => {
                  const pid = p._id || p.id
                  const img = getImageUrl((p.images && p.images[0]) || p.image)
                  const price = p.discountedPrice != null && p.discountedPrice < p.price ? p.discountedPrice : p.price
                  return (
                    <Link key={pid} to={`/product/${pid}`} className="chatbot-product" onClick={onLinkClick}>
                      <div className="chatbot-product-img">
                        {img ? <img src={img} alt={p.name} /> : <div className="chatbot-product-fallback" />}
                      </div>
                      <div className="chatbot-product-info">
                        <span className="chatbot-product-brand">{p.brand || ''}</span>
                        <span className="chatbot-product-name">{p.name}</span>
                        <span className="chatbot-product-price">&#8377;{formatPrice(price)}</span>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )
          }
          if (b.kind === 'link') {
            const isExternal = /^https?:\/\//.test(b.href)
            if (isExternal) {
              return (
                <a key={i} href={b.href} target="_blank" rel="noopener noreferrer" className="chatbot-link">
                  {b.label}
                </a>
              )
            }
            return (
              <Link key={i} to={b.href} className="chatbot-link" onClick={onLinkClick}>
                {b.label}
              </Link>
            )
          }
          return null
        })}
      </div>
    </div>
  )
}
