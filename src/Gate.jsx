import React, { useEffect, useState } from 'react'
import { Icon, Logo } from './icons.jsx'

export function Toggle({ on, onChange }) {
  return (
    <button type="button" className={'toggle' + (on ? ' on' : '')} onClick={() => onChange(!on)} aria-pressed={on}>
      <i />
    </button>
  )
}

function Steps({ items, at }) {
  return (
    <div className="steps">
      {items.map((t, i) => (
        <div key={t} className={'step' + (i < at ? ' done' : i === at ? ' cur' : '')}>
          <span className="stepdot">{i < at ? <Icon name="check" size={11} stroke={3} color="#06101F" /> : i === at ? <i /> : null}</span>
          <span>{t}</span>
        </div>
      ))}
    </div>
  )
}
export { Steps }

export function Splash({ onDone }) {
  const [pct, setPct] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setPct((p) => Math.min(100, p + 4)), 80)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    if (pct >= 100) {
      const t = setTimeout(onDone, 300)
      return () => clearTimeout(t)
    }
  }, [pct, onDone])
  const at = pct < 34 ? 0 : pct < 70 ? 1 : 2
  return (
    <div className="gate splash">
      <div className="splash-mid">
        <Logo size={60} />
        <div className="brand">ANIMULA</div>
        <div className="muted small">Checking for updates...</div>
        <div className="bar"><i style={{ width: Math.max(8, pct) + '%' }} /></div>
        <Steps items={['Update check', 'Finding your account', 'Opening workspace']} at={at} />
        <div className="dim small foot">Signed-in accounts are remembered on this device.</div>
      </div>
      <div className="ver dim small">v0.1.0</div>
    </div>
  )
}

function PassField({ label, value, onChange, hint, autoFocus }) {
  const [show, setShow] = useState(false)
  return (
    <label className="fld">
      <span>{label}</span>
      <div className="inp">
        <input type={show ? 'text' : 'password'} value={value} onChange={onChange} autoFocus={autoFocus} />
        <button type="button" className="eye" onClick={() => setShow(!show)} aria-label="Show password">
          <Icon name={show ? 'eyeOff' : 'eye'} size={16} />
        </button>
      </div>
      {hint && <small className="dim">{hint}</small>}
    </label>
  )
}

export function CreateAccount({ onCreate, onLogin, canLogin }) {
  const [f, setF] = useState({ name: '', email: '', pass: '', pass2: '' })
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    if (!f.name.trim()) return setErr('Enter a username.')
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setErr('Enter a valid email.')
    if (f.pass.length < 8) return setErr('Password needs at least 8 characters.')
    if (f.pass !== f.pass2) return setErr('Passwords do not match.')
    onCreate({ name: f.name.trim(), email: f.email.trim(), pass: f.pass }, true)
  }
  return (
    <div className="gate">
      <form className="gate-card" onSubmit={submit}>
        <div className="gc-head">
          <Logo size={36} />
          <h1>Create your account</h1>
          <p className="muted small">You need an account to use ANIMULA.</p>
        </div>
        <label className="fld"><span>Username</span><div className="inp"><input autoFocus placeholder="username" value={f.name} onChange={set('name')} /></div></label>
        <label className="fld"><span>Email</span><div className="inp"><input placeholder="name@email.com" value={f.email} onChange={set('email')} /></div></label>
        <PassField label="Password" value={f.pass} onChange={set('pass')} hint="At least 8 characters." />
        <PassField label="Confirm password" value={f.pass2} onChange={set('pass2')} />
        {err && <div className="err small">{err}</div>}
        <button className="btn primary full tall" type="submit">Create account</button>
        <div className="muted small center">
          Already have an account?{' '}
          <button type="button" className="link" disabled={!canLogin} onClick={onLogin}>Log in</button>
        </div>
      </form>
    </div>
  )
}

export function Login({ account, onLogin, onCreate }) {
  const [id, setId] = useState('')
  const [pass, setPass] = useState('')
  const [stay, setStay] = useState(true)
  const [err, setErr] = useState('')
  const submit = (e) => {
    e.preventDefault()
    const k = id.trim().toLowerCase()
    const okId = k === account.email.toLowerCase() || k === account.name.toLowerCase()
    if (!okId || pass !== account.pass) return setErr('Wrong username or password.')
    onLogin(stay)
  }
  return (
    <div className="gate">
      <form className="gate-card" onSubmit={submit}>
        <div className="gc-head">
          <Logo size={36} />
          <h1>Welcome back</h1>
          <p className="muted small">Log in to continue.</p>
        </div>
        <label className="fld"><span>Email or username</span><div className="inp"><input autoFocus placeholder="username" value={id} onChange={(e) => setId(e.target.value)} /></div></label>
        <PassField label="Password" value={pass} onChange={(e) => setPass(e.target.value)} />
        <div className="row between stayrow">
          <span className="row gap8"><Toggle on={stay} onChange={setStay} /><span className="small">Stay signed in</span></span>
          <button type="button" className="link small" onClick={() => setErr('Password reset is not available yet.')}>Forgot password?</button>
        </div>
        {err && <div className="err small">{err}</div>}
        <button className="btn primary full tall" type="submit">Log in</button>
        <div className="muted small center">
          New here? <button type="button" className="link" onClick={onCreate}>Create account</button>
        </div>
      </form>
    </div>
  )
}
