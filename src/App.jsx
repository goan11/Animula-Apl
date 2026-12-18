import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { THEMES, customTheme } from './data.js'
import { Icon } from './icons.jsx'
import { CreateAccount, Login, Splash } from './Gate.jsx'
import Editor from './Editor.jsx'
import { Accounts, Client, Dex, Home, ScriptHub, Settings } from './screens.jsx'
import { useWorkspace } from './workspace.js'

const store = {
  get(k) { try { return window.localStorage.getItem(k) } catch { return null } },
  set(k, v) { try { window.localStorage.setItem(k, v) } catch { /* storage unavailable */ } },
  del(k) { try { window.localStorage.removeItem(k) } catch { /* storage unavailable */ } },
}

const TOP = [
  ['home', 'Home', 'home'],
  ['editor', 'Editor', 'editor'],
  ['hub', 'Script Hub', 'hub'],
  ['client', 'Client', 'client'],
  ['account', 'Account', 'account'],
]
const BOTTOM = [
  ['dex', 'Dex', 'dex'],
  ['settings', 'Settings', 'settings'],
]

const INFO = { name: 'BlueFox', handle: '@bluefox_92', userId: '4829174035', pid: '18244', placeId: '920587237' }

function useClient(pushLog) {
  const [state, setState] = useState('none')
  const [since, setSince] = useState('')
  const ref = useRef('none')
  const timer = useRef(null)
  const attach = useCallback(() => {
    if (ref.current !== 'none') return
    ref.current = 'waiting'
    setState('waiting')
    timer.current = setTimeout(() => {
      ref.current = 'attached'
      setSince(new Date().toLocaleTimeString('en-GB'))
      setState('attached')
      pushLog('Client attached: ' + INFO.name, 'ok')
    }, 2200)
  }, [pushLog])
  const detach = useCallback(() => {
    clearTimeout(timer.current)
    const was = ref.current
    ref.current = 'none'
    setState('none')
    if (was === 'attached') pushLog('Client closed')
  }, [pushLog])
  useEffect(() => () => clearTimeout(timer.current), [])
  return { state, since, info: INFO, attach, detach }
}

function useAccounts() {
  const [multi, setMulti] = useState(true)
  const [launcher, setLauncher] = useState('Default launcher')
  const [groups, setGroups] = useState([
    { id: 'g1', name: 'Main', ids: ['a1', 'a2'] },
    { id: 'g2', name: 'Alts', ids: ['a3', 'a4', 'a5'] },
  ])
  const [running, setRunning] = useState({ a1: true, a2: true, a3: true })

  const only = (ids) => Object.fromEntries(ids.map((id) => [id, true]))
  const toggleGroup = (g, on) => {
    setRunning((r) => {
      const base = multi ? { ...r } : {}
      if (on) return { ...base, ...only(g.ids) }
      const next = { ...r }
      g.ids.forEach((id) => delete next[id])
      return next
    })
  }
  const toggleOne = (id) => {
    setRunning((r) => {
      if (r[id]) { const n = { ...r }; delete n[id]; return n }
      return multi ? { ...r, [id]: true } : { [id]: true }
    })
  }
  const addGroup = (name, ids) => setGroups((g) => [...g, { id: 'g' + (g.length + 1) + Date.now(), name, ids }])
  const changeMulti = (v) => {
    setMulti(v)
    if (!v) setRunning((r) => { const first = Object.keys(r)[0]; return first ? { [first]: true } : {} })
  }
  return { multi, setMulti: changeMulti, launcher, setLauncher, groups, running, toggleGroup, toggleOne, addGroup }
}

export default function App() {
  const [account, setAccountState] = useState(() => {
    const raw = store.get('animula_account')
    try { return raw ? JSON.parse(raw) : null } catch { return null }
  })
  const [phase, setPhase] = useState('splash')
  const [stay, setStayState] = useState(true)
  const [screen, setScreen] = useState('home')

  const [theme, setTheme] = useState('furina')
  const [custom, setCustom] = useState('#C084FC')
  const [wallpaper, setWallpaper] = useState(null)
  const [showOnTop, setShowOnTop] = useState(true)
  const [autoInject, setAutoInject] = useState(false)

  const [log, setLog] = useState([])
  const pushLog = useCallback((text, kind = '') => setLog((l) => [...l, { text, kind }]), [])
  const client = useClient(pushLog)
  const acc = useAccounts()
  const ws = useWorkspace()

  const setAccount = (a) => { setAccountState(a); store.set('animula_account', JSON.stringify(a)) }
  const setStay2 = (v) => { setStayState(v); if (v) store.set('animula_session', '1'); else store.del('animula_session') }

  const afterSplash = () => {
    if (account && store.get('animula_session') === '1') setPhase('app')
    else setPhase(account ? 'login' : 'create')
  }

  const enter = (keep) => {
    setStayState(keep)
    if (keep) store.set('animula_session', '1'); else store.del('animula_session')
    setScreen('home')
    setPhase('app')
  }

  const logout = () => {
    store.del('animula_session')
    client.detach()
    setPhase('login')
  }

  const onAutoInject = (v) => {
    setAutoInject(v)
    if (v) client.attach()
  }

  const t = theme === 'custom' ? customTheme(custom) : THEMES[theme]
  const vars = {
    '--accent': t.accent, '--soft': t.soft, '--code': t.code,
    '--bg': t.bg, '--panel': t.panel, '--editor': t.editor, '--raised': t.raised, '--border': t.border,
    ...(wallpaper ? { '--wall': `url("${wallpaper}")` } : {}),
  }
  useEffect(() => {
    document.body.style.background = t.bg
  }, [t.bg])

  // Show On Top: only does something inside the desktop (Tauri) app.
  useEffect(() => {
    if (!window.__TAURI_INTERNALS__) return
    import('@tauri-apps/api/window')
      .then(({ getCurrentWindow }) => getCurrentWindow().setAlwaysOnTop(showOnTop))
      .catch(() => {})
  }, [showOnTop])

  const st = useMemo(
    () => ({ theme, setTheme, custom, setCustom, wallpaper, setWallpaper, showOnTop, setShowOnTop, autoInject, setAutoInject: onAutoInject }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme, custom, wallpaper, showOnTop, autoInject]
  )

  let body
  if (phase === 'splash') body = <Splash onDone={afterSplash} />
  else if (phase === 'create') body = <CreateAccount onCreate={(a, keep) => { setAccount(a); enter(keep) }} />
  else if (phase === 'login' && account) body = <Login account={account} onLogin={enter} />
  else {
    const NavBtn = ([id, label, icon]) => (
      <button key={id} className={'rail-btn' + (screen === id ? ' on' : '')} onClick={() => setScreen(id)} title={label}>
        <Icon name={icon} size={20} />
        <span>{label}</span>
      </button>
    )
    body = (
      <div className={'app' + (wallpaper ? ' wall' : '')}>
        <nav className="rail">
          <div className="rail-logo">A</div>
          {TOP.map(NavBtn)}
          <div className="spacer" />
          {BOTTOM.map(NavBtn)}
        </nav>
        <main className="main">
          <div className={'screen' + (screen === 'editor' ? '' : ' hide')}>
            <Editor ws={ws} client={client} log={log} pushLog={pushLog} clearLog={() => setLog([])} />
          </div>
          {screen === 'home' && account && <Home account={account} setAccount={setAccount} ws={ws} client={client} acc={acc} go={setScreen} onLogout={logout} stay={stay} setStay={setStay2} />}
          {screen === 'hub' && <ScriptHub ws={ws} go={setScreen} />}
          {screen === 'client' && <Client client={client} />}
          {screen === 'account' && <Accounts acc={acc} />}
          {screen === 'dex' && <Dex client={client} />}
          {screen === 'settings' && <Settings st={st} />}
        </main>
      </div>
    )
  }

  return <div className="root" style={vars}>{body}</div>
}

