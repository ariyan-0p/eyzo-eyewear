import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Auth.css'

export default function Account() {
  const { user, logout, updateProfile, openAuthModal } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      await updateProfile({ name, phone })
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  useEffect(() => {
    if (!user) {
      navigate('/')
      openAuthModal('login')
    }
  }, [user, navigate, openAuthModal])

  if (!user) return null

  return (
    <main className="account-page">
      <div className="container">
        <div className="account-header">
          <p className="section-label" style={{ justifyContent: 'center' }}>My Account</p>
          <h1 className="account-title">Welcome, {user.name}</h1>
          <p className="account-email">{user.email}</p>
        </div>

        <div className="account-grid">
          <div className="account-card">
            <h3 className="account-card-title">Profile Details</h3>
            <form onSubmit={handleSave} className="account-form">
              <div className="auth-field">
                <label>Full Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="auth-field">
                <label>Email</label>
                <input type="email" value={user.email} disabled className="auth-input-disabled" />
              </div>
              <div className="auth-field">
                <label>Phone</label>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" />
              </div>
              {error && <p className="auth-error">{error}</p>}
              {saved && <p className="account-saved">Profile updated successfully</p>}
              <button type="submit" className="auth-submit" disabled={saving} style={{ marginTop: 8 }}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>

          <div className="account-side">
            <div className="account-card">
              <h3 className="account-card-title">Account</h3>
              <div className="account-info-row">
                <span className="account-info-label">Member since</span>
                <span className="account-info-value">{new Date().getFullYear()}</span>
              </div>
              <div className="account-info-row">
                <span className="account-info-label">Account type</span>
                <span className="account-info-value account-badge">{user.role}</span>
              </div>
            </div>

            <button className="account-logout" onClick={handleLogout}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
              </svg>
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}
