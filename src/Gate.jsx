import React, { useEffect, useState } from 'react'

export function Logo({ size = 64 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect x="2" y="2" width="60" height="60" rx="16" fill="var(--raised)" stroke="var(--accent)" strokeWidth="2" />
      <path d="M20 46L32 16l12 30M24.5 37h15" fill="none" stroke="var(--soft)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Splash({ onDone }) {
  const [pct, setPct] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setPct((p) => Math.min(100, p + 5)), 70)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    if (pct >= 100) {
      const t = setTimeout(onDone, 350)
      return () => clearTimeout(t)
    }
  }, [pct, onDone])
  return (
    <div className="gate">
      <div className="splash">
        <Logo size={84} />
        <div className="brand">ANIMULA</div>
        <div className="muted">Lua / Luau scripting workspace</div>
        <div className="bar"><i style={{ width: pct + '%' }} /></div>
        <div className="dim small">{pct < 100 ? 'Checking for updates…' : 'Up to date'}</div>
      </div>
    </div>
  )
}

function Toggle({ on, onChange }) {
  return (
    <button type="button" className={'toggle' + (on ? ' on' : '')} onClick={() => onChange(!on)} aria-pressed={on}>
      <i />
    </button>
  )
}
export { Toggle }

export function CreateAccount({ onCreate, onHaveAccount, hasAccount }) {
  const [f, setF] = useState({ name: 'Kiyo', email: 'kiyo@mail.com', pass: '', pass2: '' })
  const [stay, setStay] = useState(true)
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    if (!f.name.trim()) return setErr('Enter a username.')
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setErr('Enter a valid email.')
    if (f.pass.length < 6) return setErr('Password needs at least 6 characters.')
    if (f.pass !== f.pass2) return setErr('Passwords do not match.')
    onCreate({ name: f.name.trim(), email: f.email.trim(), pass: f.pass }, stay)
  }
  return (
    <div className="gate">
      <form className="gate-card" onSubmit={submit}>
        <Logo size={48} />
        <h1>Create your account</h1>
        <p className="muted">One ANIMULA account for this PC. It stays on this device.</p>
        <label>Username<input value={f.name} onChange={set('name')} /></label>
        <label>Email<input value={f.email} onChange={set('email')} /></label>
        <label>Password<input type="password" value={f.pass} onChange={set('pass')} /></label>
        <label>Confirm password<input type="password" value={f.pass2} onChange={set('pass2')} /></label>
        <div className="row between">
          <span>Stay signed in</span>
          <Toggle on={stay} onChange={setStay} />
        </div>
        {err && <div className="err small">{err}</div>}
        <button className="btn primary wide" type="submit">Create account</button>
        {hasAccount && (
          <button type="button" className="link" onClick={onHaveAccount}>I already have an account</button>
        )}
      </form>
    </div>
  )
}

export function Login({ account, onLogin }) {
  const [id, setId] = useState(account.email)
  const [pass, setPass] = useState('')
  const [stay, setStay] = useState(true)
  const [err, setErr] = useState('')
  const submit = (e) => {
    e.preventDefault()
    const okId = id.trim().toLowerCase() === account.email.toLowerCase() || id.trim().toLowerCase() === account.name.toLowerCase()
    if (!okId || pass !== account.pass) return setErr('Wrong email or password.')
    onLogin(stay)
  }
  return (
    <div className="gate">
      <form className="gate-card" onSubmit={submit}>
        <Logo size={48} />
        <h1>Welcome back, {account.name}</h1>
        <p className="muted">Sign in to open your workspace.</p>
        <label>Email or username<input value={id} onChange={(e) => setId(e.target.value)} /></label>
        <label>Password<input type="password" autoFocus value={pass} onChange={(e) => setPass(e.target.value)} /></label>
        <div className="row between">
          <span>Stay signed in</span>
          <Toggle on={stay} onChange={setStay} />
        </div>
        {err && <div className="err small">{err}</div>}
        <button className="btn primary wide" type="submit">Log in</button>
      </form>
    </div>
  )
}
