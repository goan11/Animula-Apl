import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ACCOUNTS } from './data.js'
import { Icon } from './icons.jsx'
import { CreateAccount, Login, Splash } from './Gate.jsx'
import Editor from './Editor.jsx'
import { Client, Dex, Home, ScriptHub } from './pages1.jsx'
import { Accounts, Settings } from './pages2.jsx'
import { CUSTOM_DEFAULT, PRESETS, customTheme, themeVars } from './theme.js'
import { useWorkspace } from './workspace.js'

const store = {
  get(k) { try { return window.localStorage.getItem(k) } catch { return null } },
  set(k, v) { try { window.localStorage.setItem(k, v) } catch { /* storage unavailable */ } },
  del(k) { try { window.localStorage.removeItem(k) } catch { /* storage unavailable */ } },
}
const readJson = (k) => { try { const r = store.get(k); return r ? JSON.parse(r) : null } catch { return null } }

const TOP = [
  ['home', 'Home', 'home'],
  ['editor', 'Editor', 'code'],
  ['hub', 'Script Hub', 'book'],
  ['client', 'Client', 'user'],
  ['account', 'Account', 'users'],
]
const BOTTOM = [
  ['dex', 'Dex', 'network'],
  ['settings', 'Settings', 'settings'],
]

const INFO = { name: 'BlueFox', handle: '@bluefox_92', userId: '4829174035', pid: '18244', placeId: '920587237' }

async function winCall(fn) {
  if (!window.__TAURI_INTERNALS__) return
  try {
    const { getCurrentWindow } = await import('@tauri-apps/api/window')
    getCurrentWindow()[fn]()
  } catch { /* not running inside the desktop app */ }
}

function TitleBar() {
  return (
    <div className="titlebar" data-tauri-drag-region onDoubleClick={() => winCall('toggleMaximize')}>
      <span className="tb-logo" data-tauri-drag-region />
      <span className="tb-name" data-tauri-drag-region>ANIMULA</span>
      <div className="spacer" data-tauri-drag-region />
      <button className="wc" onClick={() => winCall('minimize')} aria-label="Minimize"><Icon name="min" size={16} stroke={1.6} /></button>
      <button className="wc" onClick={() => winCall('toggleMaximize')} aria-label="Maximize"><Icon name="max" size={13} stroke={1.6} /></button>
      <button className="wc" onClick={() => winCall('close')} aria-label="Close"><Icon name="close" size={17} stroke={1.6} /></button>
    </div>
  )
}

function useClient(pushLog) {
  const [state, setState] = useState('none')
  const [step, setStep] = useState(0)
  const [since, setSince] = useState('')
  const ref = useRef('none')
  const timers = useRef([])
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  const attach = useCallback(() => {
    if (ref.current !== 'none') return
    ref.current = 'waiting'
    setState('waiting')
    setStep(1)
    timers.current.push(setTimeout(() => setStep(2), 1100))
    timers.current.push(setTimeout(() => {
      ref.current = 'attached'
      setSince(new Date().toLocaleTimeString('en-GB'))
      setState('attached')
      pushLog('Client attached: ' + INFO.name, 'ok')
    }, 2300))
  }, [pushLog])
  const detach = useCallback(() => {
    clear()
    const was = ref.current
    ref.current = 'none'
    setState('none')
    setStep(0)
    if (was === 'attached') pushLog('Client closed')
  }, [pushLog])
  useEffect(() => () => clear(), [])
  return { state, step, since, info: INFO, attach, detach }
}

function useAccounts() {
  const [accounts, setAccounts] = useState(ACCOUNTS)
  const [multi, setMultiState] = useState(true)
  const [launcher, setLauncher] = useState('Default')
  const [groups, setGroups] = useState([
    { id: 'g1', name: 'Group 1', ids: ['a1', 'a2', 'a3'] },
    { id: 'g2', name: 'Group 2', ids: ['a4', 'a5'] },
  ])
  const [collapsed, setCollapsed] = useState({ g2: true })
  const [running, setRunning] = useState({ a1: 'running', a2: 'running', a3: 'launching' })
  const timers = useRef({})

  const finish = (id, ms) => {
    clearTimeout(timers.current[id])
    timers.current[id] = setTimeout(() => setRunning((r) => (r[id] === 'launching' ? { ...r, [id]: 'running' } : r)), ms)
  }
  useEffect(() => {
    finish('a3', 3000)
    const t = timers.current
    return () => Object.values(t).forEach(clearTimeout)
  }, [])

  const launch = (id) => {
    setRunning((r) => (multi ? { ...r, [id]: 'launching' } : { [id]: 'launching' }))
    finish(id, 1600)
  }
  const stop = (id) => {
    clearTimeout(timers.current[id])
    setRunning((r) => { const n = { ...r }; delete n[id]; return n })
  }
  const toggleGroup = (g, on) => {
    if (on) {
      const ids = multi ? g.ids : g.ids.slice(0, 1)
      setRunning((r) => {
        const next = multi ? { ...r } : {}
        ids.forEach((id) => { if (!next[id]) next[id] = 'launching' })
        return next
      })
      ids.forEach((id, i) => finish(id, 1400 + i * 500))
    } else {
      g.ids.forEach((id) => clearTimeout(timers.current[id]))
      setRunning((r) => { const n = { ...r }; g.ids.forEach((id) => delete n[id]); return n })
    }
  }
  const launchAll = () => {
    const ids = multi ? accounts.map((a) => a.id) : accounts.slice(0, 1).map((a) => a.id)
    setRunning((r) => { const n = multi ? { ...r } : {}; ids.forEach((id) => { if (!n[id]) n[id] = 'launching' }); return n })
    ids.forEach((id, i) => finish(id, 1200 + i * 400))
  }
  const setMulti = (v) => {
    setMultiState(v)
    if (!v) setRunning((r) => { const first = Object.keys(r)[0]; return first ? { [first]: r[first] } : {} })
  }
  const addGroup = (name, ids) => setGroups((g) => [...g, { id: 'g' + Date.now(), name, ids }])
  const addAccount = (name, gid) => {
    const id = 'a' + Date.now()
    const handle = '@' + name.toLowerCase().replace(/\s+/g, '_') + '_' + (10 + Math.floor(Math.random() * 89))
    setAccounts((a) => [...a, { id, name, handle }])
    setGroups((gs) => gs.map((g) => (g.id === gid ? { ...g, ids: [...g.ids, id] } : g)))
  }
  const toggleCollapse = (gid) => setCollapsed((c) => ({ ...c, [gid]: !c[gid] }))
  return { accounts, multi, setMulti, launcher, setLauncher, groups, collapsed, running, launch, stop, toggleGroup, launchAll, addGroup, addAccount, toggleCollapse }
}

export default function App() {
  const [account, setAccountState] = useState(() => readJson('animula_account'))
  const [phase, setPhase] = useState('splash')
  const [stay, setStayState] = useState(true)
  const [screen, setScreen] = useState('home')
  const [termOpen, setTermOpen] = useState(false)

  const [theme, setTheme] = useState('furina')
  const [custom, setCustom] = useState(() => ({ ...CUSTOM_DEFAULT, ...(readJson('animula_custom') || {}) }))
  const [savedMsg, setSavedMsg] = useState(false)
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

  const afterSplash = useCallback(() => {
    if (account && store.get('animula_session') === '1') setPhase('app')
    else setPhase(account ? 'login' : 'create')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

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

  const t = theme === 'custom' ? customTheme(custom) : PRESETS[theme]
  const vars = { ...themeVars(t), ...(wallpaper ? { '--wall': `url("${wallpaper}")` } : {}) }

  useEffect(() => { document.body.style.background = t.bg }, [t.bg])

  // Show On Top only does something inside the desktop (Tauri) app.
  useEffect(() => {
    if (!window.__TAURI_INTERNALS__) return
    import('@tauri-apps/api/window')
      .then(({ getCurrentWindow }) => getCurrentWindow().setAlwaysOnTop(showOnTop))
      .catch(() => {})
  }, [showOnTop])

  const st = useMemo(() => ({
    theme, setTheme, custom, wallpaper, setWallpaper, showOnTop, setShowOnTop, autoInject, savedMsg,
    setAutoInject: (v) => { setAutoInject(v); if (v) client.attach() },
    setCustomColor: (k, hex) => { setCustom((c) => ({ ...c, [k]: hex })); setTheme('custom') },
    resetCustom: () => setCustom({ ...CUSTOM_DEFAULT }),
    saveCustom: () => { store.set('animula_custom', JSON.stringify(custom)); setSavedMsg(true); setTimeout(() => setSavedMsg(false), 1400) },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [theme, custom, wallpaper, showOnTop, autoInject, savedMsg, client.attach])

  let body
  if (phase === 'splash') body = <Splash onDone={afterSplash} />
  else if (phase === 'create') body = <CreateAccount canLogin={!!account} onLogin={() => setPhase('login')} onCreate={(a, keep) => { setAccount(a); enter(keep) }} />
  else if (phase === 'login' && account) body = <Login account={account} onLogin={enter} onCreate={() => setPhase('create')} />
  else {
    const NavBtn = ([id, label, icon]) => (
      <button key={id} className={'rail-btn' + (screen === id ? ' on' : '')} onClick={() => setScreen(id)}>
        <Icon name={icon} size={22} stroke={1.7} />
        <span>{label}</span>
      </button>
    )
    const dot = client.state === 'attached' ? 'ok' : client.state === 'waiting' ? 'warn' : ''
    const statusText = client.state === 'attached' ? 'Attached to ' + client.info.handle : client.state === 'waiting' ? 'Waiting for Roblox...' : 'Not attached'
    body = (
      <>
        <div className={'app' + (wallpaper ? ' wall' : '')}>
          <nav className="rail">
            {TOP.map(NavBtn)}
            <div className="spacer" />
            {BOTTOM.map(NavBtn)}
          </nav>
          <main className="main">
            <div className={'screen' + (screen === 'editor' ? '' : ' hide')}>
              <Editor ws={ws} client={client} log={log} pushLog={pushLog} clearLog={() => setLog([])} term={{ open: termOpen, setOpen: setTermOpen }} />
            </div>
            {screen === 'home' && account && <Home account={account} setAccount={setAccount} ws={ws} client={client} acc={acc} go={setScreen} onLogout={logout} stay={stay} setStay={setStay2} />}
            {screen === 'hub' && <ScriptHub ws={ws} go={setScreen} />}
            {screen === 'client' && <Client client={client} />}
            {screen === 'account' && <Accounts acc={acc} />}
            {screen === 'dex' && <Dex client={client} />}
            {screen === 'settings' && <Settings st={st} />}
          </main>
        </div>
        <div className="statusbar">
          {screen === 'editor' && (
            <button className="term-btn" onClick={() => setTermOpen(!termOpen)}>
              <Icon name={termOpen ? 'chevD' : 'chevU'} size={12} stroke={2.4} />Terminal
            </button>
          )}
          <span className={'sdot ' + dot} />
          <span>{statusText}</span>
        </div>
      </>
    )
  }

  return (
    <div className="root" style={vars}>
      <TitleBar />
      <div className="window-body">{body}</div>
    </div>
  )
}
