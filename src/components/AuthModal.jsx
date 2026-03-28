import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import './AuthModal.css'

export default function AuthModal() {
  const { authModal, closeAuthModal, setAuthView, login, signup, loading } = useAuth()
  const { open, view } = authModal

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) {
      setEmail('')
      setPassword('')
      setName('')
      setPhone('')
      setConfirmPassword('')
      setShowPassword(false)
      setError('')
    }
  }, [open])

  useEffect(() => {
    setError('')
  }, [view])

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await login(email, password)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    setError('')
    if (password !== confirmPassword) return setError('Passwords do not match')
    if (password.length < 6) return setError('Password must be at least 6 characters')
    try {
      await signup(name, email, password, phone)
    } catch (err) {
      setError(err.message)
    }
  }

  if (!open) return null

  const EyeToggle = (
    <button type="button" className="am-password-toggle" onClick={() => setShowPassword(!showPassword)}>
      {showPassword ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
          <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      )}
    </button>
  )

  return (
    <div className="am-overlay" onClick={closeAuthModal}>
      <div className="am-container" onClick={(e) => e.stopPropagation()}>
        <button className="am-close" onClick={closeAuthModal} aria-label="Close">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="am-brand">
          <svg className="am-specs" width="36" height="24" viewBox="-2 0 28 22" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="7" cy="11" r="5" />
            <circle cx="17" cy="11" r="5" />
            <path d="M12 11c-.2-1.2.5-2 1-2" />
            <path d="M12 11c.2-1.2-.5-2-1-2" />
            <path d="M2 9L0 7" /><path d="M22 9l2-2" />
          </svg>
          <span className="am-logo">EYZO</span>
        </div>

        <div className="am-tabs">
          <button className={`am-tab ${view === 'login' ? 'active' : ''}`} onClick={() => setAuthView('login')}>Sign In</button>
          <button className={`am-tab ${view === 'signup' ? 'active' : ''}`} onClick={() => setAuthView('signup')}>Create Account</button>
          <div className="am-tab-indicator" style={{ transform: view === 'signup' ? 'translateX(100%)' : 'translateX(0)' }} />
        </div>

        {view === 'login' ? (
          <form onSubmit={handleLogin} className="am-form" key="login">
            <div className="am-field">
              <label>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required autoFocus />
            </div>
            <div className="am-field">
              <label>Password</label>
              <div className="am-password-wrap">
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required />
                {EyeToggle}
              </div>
            </div>
            {error && <p className="am-error">{error}</p>}
            <button type="submit" className="am-submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
            <p className="am-switch">
              Don&apos;t have an account?{' '}
              <button type="button" className="am-switch-btn" onClick={() => setAuthView('signup')}>Create one</button>
            </p>
          </form>
        ) : (
          <form onSubmit={handleSignup} className="am-form" key="signup">
            <div className="am-field">
              <label>Full Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" required autoFocus />
            </div>
            <div className="am-field">
              <label>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            <div className="am-field">
              <label>Phone <span className="am-optional">(optional)</span></label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" />
            </div>
            <div className="am-field">
              <label>Password</label>
              <div className="am-password-wrap">
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min. 6 characters" required />
                {EyeToggle}
              </div>
            </div>
            <div className="am-field">
              <label>Confirm Password</label>
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Re-enter your password" required />
            </div>
            {error && <p className="am-error">{error}</p>}
            <button type="submit" className="am-submit" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
            <p className="am-switch">
              Already have an account?{' '}
              <button type="button" className="am-switch-btn" onClick={() => setAuthView('login')}>Sign in</button>
            </p>
          </form>
        )}
      </div>
    </div>
  )
}
