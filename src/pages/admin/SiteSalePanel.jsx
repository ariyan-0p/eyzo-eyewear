import { useState } from 'react'
import { useSiteSale, formatRemaining } from '../../context/SiteSaleContext'

const PERCENTAGES = [10, 20, 30, 40, 50]
const DURATIONS = [
  { mins: 15, label: '15 min' },
  { mins: 30, label: '30 min' },
  { mins: 60, label: '1 hour' },
  { mins: 120, label: '2 hours' },
]

export default function SiteSalePanel() {
  const { globalSale, isActive, msRemaining, startSale, endSale } = useSiteSale()
  const siteSale = globalSale
  const [mode, setMode] = useState('markup') // 'markup' | 'discount'
  const [pickedPct, setPickedPct] = useState(10)
  const [customPctMode, setCustomPctMode] = useState(false)
  const [customPctValue, setCustomPctValue] = useState('')
  const [pickedMins, setPickedMins] = useState(30)
  const [customMode, setCustomMode] = useState(false)
  const [customValue, setCustomValue] = useState('')
  const [customUnit, setCustomUnit] = useState('min') // 'min' | 'hr' | 'day'
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // Custom percentage (1–90), used when the "Custom" percent chip is selected
  const customPct = (() => {
    const n = Number(customPctValue)
    if (!Number.isFinite(n) || n <= 0) return 0
    return Math.min(90, Math.round(n))
  })()
  const effectivePct = customPctMode ? customPct : pickedPct

  // Translate custom input → minutes (capped to 24h to match backend)
  const customMinutes = (() => {
    const n = Number(customValue)
    if (!Number.isFinite(n) || n <= 0) return 0
    const mins = customUnit === 'hr' ? n * 60 : customUnit === 'day' ? n * 60 * 24 : n
    return Math.min(1440, Math.round(mins))
  })()

  const effectiveMins = customMode ? customMinutes : pickedMins

  const start = async () => {
    if (customPctMode && (!customPct || customPct < 1)) {
      setError('Enter a percentage between 1 and 90')
      return
    }
    if (customMode && (!customMinutes || customMinutes < 1)) {
      setError('Enter a positive duration (max 24 hours)')
      return
    }
    setBusy(true)
    setError('')
    try {
      await startSale({ percentage: effectivePct, durationMinutes: effectiveMins, label: '', mode })
    } catch (e) {
      setError(e?.message || 'Could not apply')
    } finally {
      setBusy(false)
    }
  }

  const end = async () => {
    const word = (siteSale?.mode || 'markup') === 'discount' ? 'discount' : 'markup'
    if (!confirm(`Stop the ${word} now? Storefront prices will revert to normal immediately.`)) return
    setBusy(true)
    try {
      await endSale()
    } finally {
      setBusy(false)
    }
  }

  const activeMode = siteSale?.mode || 'markup'
  const activeWord = activeMode === 'discount' ? 'discount' : 'markup'
  const activeSign = activeMode === 'discount' ? '−' : '+'

  return (
    <div className={`ssp-panel ${isActive ? `ssp-panel--${activeMode}` : ''}`}>
      <div className="ssp-head">
        <div>
          <span className="ssp-eyebrow">Sitewide Price {isActive ? (activeMode === 'discount' ? 'Discount' : 'Markup') : 'Adjustment'}</span>
          <h3 className="ssp-title">
            {isActive
              ? `Active — ${activeSign}${siteSale.percentage}% on every product`
              : 'Nothing running'}
          </h3>
          <p className="ssp-sub">
            {isActive
              ? <>Reverts in <strong>{formatRemaining(msRemaining)}</strong> · all storefront prices are temporarily {activeMode === 'discount' ? 'reduced' : 'increased'} by {siteSale.percentage}%.</>
              : 'Pick a mode, percentage, and duration. Every product on the storefront, cart, and chat reflects the change for that window — then auto-reverts.'}
          </p>
        </div>
        {isActive && (
          <button className="ssp-end" onClick={end} disabled={busy}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <rect x="6" y="6" width="12" height="12" />
            </svg>
            Stop
          </button>
        )}
      </div>

      {isActive && (
        <div className="ssp-actions">
          <button className="ssp-stop" onClick={end} disabled={busy}>
            {busy ? 'Stopping…' : `Stop ${activeWord} · revert prices to normal`}
          </button>
        </div>
      )}

      {!isActive && (
        <>
          <div className="ssp-row">
            <span className="ssp-row-label">Mode</span>
            <div className="ssp-mode-toggle">
              <button
                type="button"
                className={`ssp-mode-btn ${mode === 'markup' ? 'active' : ''}`}
                onClick={() => setMode('markup')}
                disabled={busy}
              >
                <span className="ssp-mode-sign">+</span> Price Increase
              </button>
              <button
                type="button"
                className={`ssp-mode-btn ssp-mode-btn--discount ${mode === 'discount' ? 'active' : ''}`}
                onClick={() => setMode('discount')}
                disabled={busy}
              >
                <span className="ssp-mode-sign">−</span> Discount
              </button>
            </div>
          </div>

          <div className="ssp-row">
            <span className="ssp-row-label">{mode === 'discount' ? 'Discount' : 'Increase'}</span>
            <div className="ssp-chips">
              {PERCENTAGES.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`ssp-chip ${!customPctMode && pickedPct === p ? 'active' : ''}`}
                  onClick={() => { setCustomPctMode(false); setPickedPct(p) }}
                  disabled={busy}
                >
                  {mode === 'discount' ? `−${p}%` : `+${p}%`}
                </button>
              ))}
              <button
                type="button"
                className={`ssp-chip ${customPctMode ? 'active' : ''}`}
                onClick={() => setCustomPctMode(true)}
                disabled={busy}
              >
                Custom
              </button>
            </div>
          </div>

          {customPctMode && (
            <div className="ssp-row">
              <span className="ssp-row-label">&nbsp;</span>
              <div className="ssp-custom-input">
                <span className="ssp-custom-sign">{mode === 'discount' ? '−' : '+'}</span>
                <input
                  type="number"
                  min="1"
                  max="90"
                  step="1"
                  placeholder="e.g. 15"
                  value={customPctValue}
                  onChange={(e) => setCustomPctValue(e.target.value)}
                  disabled={busy}
                  autoFocus
                />
                <span>%</span>
              </div>
            </div>
          )}

          <div className="ssp-row">
            <span className="ssp-row-label">Duration</span>
            <div className="ssp-chips">
              {DURATIONS.map((d) => (
                <button
                  key={d.mins}
                  type="button"
                  className={`ssp-chip ${!customMode && pickedMins === d.mins ? 'active' : ''}`}
                  onClick={() => { setCustomMode(false); setPickedMins(d.mins) }}
                  disabled={busy}
                >
                  {d.label}
                </button>
              ))}
              <button
                type="button"
                className={`ssp-chip ${customMode ? 'active' : ''}`}
                onClick={() => setCustomMode(true)}
                disabled={busy}
              >
                Custom
              </button>
            </div>
          </div>

          {customMode && (
            <div className="ssp-row">
              <span className="ssp-row-label">&nbsp;</span>
              <div className="ssp-custom-input">
                <input
                  type="number"
                  min="1"
                  max={customUnit === 'min' ? 1440 : customUnit === 'hr' ? 24 : 1}
                  step="1"
                  placeholder="e.g. 45"
                  value={customValue}
                  onChange={(e) => setCustomValue(e.target.value)}
                  disabled={busy}
                  autoFocus
                />
                <div className="ssp-custom-unit">
                  {['min', 'hr', 'day'].map((u) => (
                    <button
                      key={u}
                      type="button"
                      className={`ssp-unit-btn ${customUnit === u ? 'active' : ''}`}
                      onClick={() => setCustomUnit(u)}
                      disabled={busy}
                    >
                      {u === 'min' ? 'Min' : u === 'hr' ? 'Hr' : 'Day'}
                    </button>
                  ))}
                </div>
                <span className="ssp-custom-hint">
                  {customMinutes > 0
                    ? `= ${customMinutes} min${customMinutes > 60 ? ` (${Math.floor(customMinutes / 60)}h ${customMinutes % 60}m)` : ''}`
                    : 'Max 24h'}
                </span>
              </div>
            </div>
          )}

          <div className="ssp-actions">
            <button
              className={`ssp-start ${mode === 'discount' ? 'ssp-start--discount' : ''}`}
              onClick={start}
              disabled={busy || (customMode && customMinutes < 1) || (customPctMode && customPct < 1)}
            >
              {(() => {
                if (busy) return 'Applying…'
                const sign = mode === 'discount' ? '−' : '+'
                const pctLabel = effectivePct > 0 ? `${sign}${effectivePct}%` : 'custom %'
                let durLabel
                if (customMode) {
                  if (customMinutes < 1) durLabel = 'custom duration'
                  else if (customMinutes >= 60 && customMinutes % 60 === 0) durLabel = `${customMinutes / 60} hour${customMinutes / 60 === 1 ? '' : 's'}`
                  else if (customMinutes > 60) durLabel = `${Math.floor(customMinutes / 60)}h ${customMinutes % 60}m`
                  else durLabel = `${customMinutes} min`
                } else {
                  durLabel = DURATIONS.find((d) => d.mins === pickedMins)?.label
                }
                return `Apply ${pctLabel} for ${durLabel}`
              })()}
            </button>
          </div>
        </>
      )}

      {error && <p className="ssp-error">{error}</p>}
    </div>
  )
}
