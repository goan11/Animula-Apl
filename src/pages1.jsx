import React, { useMemo, useState } from 'react'
import { DEX, HUB, TAG_COLOR } from './data.js'
import { Icon } from './icons.jsx'
import { Steps, Toggle } from './Gate.jsx'

export function PageHead({ title, sub, children }) {
  return (
    <div className="page-head">
      <div>
        <h2>{title}</h2>
        {sub && <div className="muted small">{sub}</div>}
      </div>
      <div className="spacer" />
      {children}
    </div>
  )
}

const extLang = (n) => (n.endsWith('.lua') ? 'Lua' : 'Luau')

/* ---------------- Home ---------------- */
export function Home({ account, setAccount, ws, client, acc, go, onLogout, stay, setStay }) {
  const [edit, setEdit] = useState(false)
  const [draft, setDraft] = useState(account)
  const [pw, setPw] = useState(null)
  const [msg, setMsg] = useState('')
  const handle = '@' + account.name.toLowerCase().replace(/\s+/g, '_') + '_dev'
  const recent = ['untitled.luau', 'hello.luau', 'utils.lua']
    .map((n) => Object.values(ws.files).flat().find((f) => f.name === n))
    .filter(Boolean)
  const running = Object.values(acc.running).filter(Boolean).length
  const attached = client.state === 'attached'

  const saveProfile = () => {
    if (draft.name.trim() && /^\S+@\S+\.\S+$/.test(draft.email)) {
      setAccount({ ...account, name: draft.name.trim(), email: draft.email.trim() })
      setEdit(false)
    }
  }
  const savePw = () => {
    if (pw.length >= 8) {
      setAccount({ ...account, pass: pw })
      setPw(null)
      setMsg('Password updated')
      setTimeout(() => setMsg(''), 2500)
    }
  }

  return (
    <div className="page">
      <PageHead title="Home" sub="Your ANIMULA account" />
      <div className="card profile">
        <div className="banner" />
        <div className="pbody">
          <div className="avatar lg"><span>{account.name[0].toUpperCase()}</span><i className="status-dot" /></div>
          <div className="grow pname">
            {edit ? (
              <div className="row gap8">
                <input className="plain" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                <input className="plain" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
              </div>
            ) : (
              <>
                <div className="row gap8"><span className="big">{account.name}</span><span className="pill ok"><i />Signed in</span></div>
                <div className="muted small">{handle}</div>
              </>
            )}
          </div>
          {edit ? (
            <>
              <button className="btn" onClick={() => { setEdit(false); setDraft(account) }}>Cancel</button>
              <button className="btn primary" onClick={saveProfile}>Save</button>
            </>
          ) : (
            <>
              <button className="btn" onClick={() => { setDraft(account); setEdit(true) }}><Icon name="pencil" size={15} />Edit profile</button>
              <button className="btn red-out" onClick={onLogout}>Log out</button>
            </>
          )}
        </div>
      </div>

      <div className="stats">
        <div className="card stat"><span className="muted small">Client</span><b className={attached ? 'okc' : ''}>{attached ? 'Attached' : client.state === 'waiting' ? 'Waiting' : 'Not attached'}</b></div>
        <div className="card stat"><span className="muted small">Accounts running</span><b>{running} / {acc.accounts.length}</b></div>
        <div className="card stat"><span className="muted small">Scripts saved</span><b>{ws.total}</b></div>
        <div className="card stat"><span className="muted small">Last login</span><b>Today</b></div>
      </div>

      <div className="cols">
        <div className="card grow">
          <div className="row between card-head"><b>Recent scripts</b><button className="link small" onClick={() => go('hub')}>Script Hub</button></div>
          {recent.map((f) => (
            <div className="rrow" key={f.id}>
              <span className="ico-tile"><Icon name="file" size={16} color="var(--accent)" /></span>
              <div className="grow"><div className="rname">{f.name}</div><div className="dim small">{extLang(f.name)} · {f.when || 'Edited today'}</div></div>
              <button className="btn sm" onClick={() => { ws.openFile(f.id); go('editor') }}>Open</button>
            </div>
          ))}
        </div>
        <div className="card side">
          <div className="card-head"><b>Quick actions</b></div>
          {[
            ['plus', 'New script', () => { ws.addFile('Workspace'); go('editor') }],
            ['paperclip', 'Attach client', () => { client.attach(); go('client') }],
            ['book', 'Browse Script Hub', () => go('hub')],
          ].map(([ic, label, fn]) => (
            <button className="qrow" key={label} onClick={fn}>
              <span className="ico-tile"><Icon name={ic} size={16} color="var(--accent)" /></span>
              <span className="grow">{label}</span>
              <Icon name="chevR" size={15} color="var(--muted)" />
            </button>
          ))}
        </div>
      </div>

      <div className="card info">
        <div><div className="muted small">Email</div><div className="mono">{account.email}</div></div>
        <div><div className="muted small">Member since</div><div className="mono">Dec 2026</div></div>
        <div><div className="muted small">Stay signed in</div><div className="row gap8"><Toggle on={stay} onChange={setStay} /><b className="small">{stay ? 'On' : 'Off'}</b></div></div>
        <div className="spacer" />
        {pw === null ? (
          <div className="row gap8">
            {msg && <span className="okc small">{msg}</span>}
            <button className="btn" onClick={() => setPw('')}><Icon name="pencil" size={15} />Change password</button>
          </div>
        ) : (
          <div className="row gap8">
            <input className="plain" type="password" autoFocus placeholder="New password (8+)" value={pw} onChange={(e) => setPw(e.target.value)} />
            <button className="btn primary" onClick={savePw}>Save</button>
            <button className="btn" onClick={() => setPw(null)}>Cancel</button>
          </div>
        )}
      </div>
    </div>
  )
}

/* ---------------- Script Hub ---------------- */
export function ScriptHub({ ws, go }) {
  const [lang, setLang] = useState('All')
  const [view, setView] = useState('grid')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('Sort')
  const [tag, setTag] = useState('All')
  const [stars, setStars] = useState({})
  const tags = ['All', ...Array.from(new Set(HUB.map((h) => h.tag)))]
  const list = useMemo(() => {
    const l = HUB.filter((h) => (lang === 'All' || h.lang === lang) && (tag === 'All' || h.tag === tag) && h.name.toLowerCase().includes(q.toLowerCase()))
    if (sort === 'Name') return [...l].sort((a, b) => a.name.localeCompare(b.name))
    if (sort === 'Tag') return [...l].sort((a, b) => a.tag.localeCompare(b.tag))
    return l
  }, [lang, q, sort, tag])
  const load = (h) => {
    ws.addFile('Workspace', h.name.toLowerCase().replace(/\s+/g, '_') + (h.lang === 'Lua' ? '.lua' : '.luau'), h.code)
    go('editor')
  }
  return (
    <div className="page">
      <PageHead title="Script Hub" sub="Local snippet library · Lua / Luau">
        <button className="btn primary" onClick={() => { ws.addFile('Workspace'); go('editor') }}><Icon name="plus" size={16} stroke={2.2} />New snippet</button>
      </PageHead>
      <div className="filters">
        <div className="search grow"><Icon name="search" size={16} /><input placeholder="Search snippets" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div className="segf">
          {['All', 'Lua', 'Luau'].map((l) => <button key={l} className={lang === l ? 'on' : ''} onClick={() => setLang(l)}>{l}</button>)}
        </div>
        <label className="sel"><select value={tag} onChange={(e) => setTag(e.target.value)}>{tags.map((t) => <option key={t} value={t}>{t === 'All' ? 'Tag' : t}</option>)}</select></label>
        <label className="sel"><select value={sort} onChange={(e) => setSort(e.target.value)}><option>Sort</option><option>Name</option><option>Tag</option></select></label>
        <div className="vt">
          <button className={view === 'grid' ? 'on' : ''} onClick={() => setView('grid')} title="Grid"><Icon name="grid" size={16} /></button>
          <button className={view === 'list' ? 'on' : ''} onClick={() => setView('list')} title="List"><Icon name="list" size={16} /></button>
        </div>
      </div>
      <div className={view === 'grid' ? 'hub-grid' : 'hub-list'}>
        {list.map((h) => (
          <div className="card hub" key={h.id}>
            <div className="row between">
              <span className={'tagc ' + (TAG_COLOR[h.tag] || 'blue')}>{h.tag}</span>
              <span className={'lang ' + (h.lang === 'Lua' ? 'lua' : 'luau')}>{h.lang.toUpperCase()}</span>
            </div>
            <div className="hub-name">{h.name}</div>
            <div className="muted small hub-desc">{h.desc}</div>
            <div className="hub-act">
              <button className="btn" onClick={() => load(h)}><Icon name="code" size={16} />Load</button>
              <button className="btn sq" onClick={() => setStars({ ...stars, [h.id]: !stars[h.id] })} title="Favourite">
                <Icon name="star" size={16} fill={stars[h.id] ? 'var(--warn)' : 'none'} color={stars[h.id] ? 'var(--warn)' : 'currentColor'} />
              </button>
            </div>
          </div>
        ))}
        {list.length === 0 && <div className="muted">No snippets match.</div>}
      </div>
      <div className="muted small foot-note">Showing {list.length} of {HUB.length} snippets</div>
    </div>
  )
}

/* ---------------- Client ---------------- */
export function Client({ client }) {
  const [spin, setSpin] = useState(false)
  const i = client.info
  if (client.state !== 'attached') {
    const waiting = client.state === 'waiting'
    return (
      <div className="page full">
        <PageHead title="Client" sub="Profile of the attached client" />
        <div className="card empty-card">
          {waiting ? <span className="ring" /> : <span className="circle"><Icon name="user" size={30} color="var(--muted)" /></span>}
          <h3>{waiting ? 'Waiting for Roblox...' : 'No client attached'}</h3>
          <p className="muted small">{waiting ? 'Open Roblox and join a game. ANIMULA attaches on its own.' : 'Press Attach, then open Roblox. The profile shows up here once it is attached.'}</p>
          {waiting ? (
            <>
              <Steps items={['Bridge ready', 'Looking for Roblox', 'Attaching']} at={client.step} />
              <button className="btn wide-btn" onClick={client.detach}>Cancel</button>
            </>
          ) : (
            <button className="btn primary" onClick={client.attach}><Icon name="paperclip" size={16} />Attach</button>
          )}
        </div>
      </div>
    )
  }
  return (
    <div className="page">
      <PageHead title="Client" sub="Profile of the attached client" />
      <div className="card cprofile">
        <div className="avatar xl"><span>{i.name[0]}</span><i className="status-dot" /></div>
        <div className="grow">
          <div className="row gap8"><span className="big xl">{i.name}</span><span className="pill ok"><i />Attached</span></div>
          <div className="muted small">{i.handle}</div>
        </div>
        <button className="btn primary" onClick={() => { setSpin(true); setTimeout(() => setSpin(false), 700) }}><Icon name="refresh" size={16} className={spin ? 'spinning' : ''} />Get Name</button>
        <button className="btn red-out" onClick={client.detach}>Detach</button>
      </div>
      <div className="stats">
        <div className="card stat"><span className="muted small">User ID</span><b>{i.userId}</b></div>
        <div className="card stat"><span className="muted small">Process ID</span><b>{i.pid}</b></div>
        <div className="card stat"><span className="muted small">Attached since</span><b>{client.since}</b></div>
        <div className="card stat"><span className="muted small">Place ID</span><b>{i.placeId}</b></div>
      </div>
      <div className="cols">
        <div className="card grow">
          <div className="cap">SESSION</div>
          {[['Status', 'Attached', 'g'], ['DataModel', 'Ready', 'g'], ['ScriptContext', 'Ready', 'g'], ['Workspace', 'Ready', 'g'], ['VTable', 'Ready', 'g'], ['PlaceId', i.placeId, 'w'], ['GameLoaded', 'true', 'g']].map(([k, v, c]) => (
            <div className="kv" key={k}><span>{k}</span><span className={'mono ' + c}>{v}</span></div>
          ))}
        </div>
        <div className="card grow">
          <div className="cap">BRIDGE</div>
          <div className="mono">kitty_new.dll</div>
          <div className="muted small bridge-sub">compiled from source</div>
          <div className="cap">CAPABILITIES</div>
          {[['Env bridge', 'Available', 'g'], ['Decompiler', 'Available', 'g'], ['Multi-client', 'Off', 'w'], ['sUNC/UNC', 'Unmeasured', 'm']].map(([k, v, c]) => (
            <div className="kv" key={k}><span>{k}</span><span className={'mono ' + c}>{v}</span></div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ---------------- Dex ---------------- */
function findNode(n, id, parents = []) {
  if (n.id === id) return { n, parents }
  for (const c of n.children) {
    const r = findNode(c, id, [...parents, n])
    if (r) return r
  }
  return null
}
function allIds(n, out = {}) {
  out[n.id] = true
  n.children.forEach((c) => allIds(c, out))
  return out
}

function Node({ n, depth, sel, setSel, open, toggle, q }) {
  const kids = n.children
  const isOpen = open[n.id]
  const match = !q || n.name.toLowerCase().includes(q.toLowerCase())
  const sub = kids.map((c) => <Node key={c.id} n={c} depth={depth + 1} sel={sel} setSel={setSel} open={open} toggle={toggle} q={q} />)
  return (
    <>
      {match && (
        <div className={'dex-row' + (sel === n.id ? ' on' : '')} style={{ paddingLeft: 10 + depth * 18 }} onClick={() => setSel(n.id)}>
          <span className="tw" onClick={(e) => { e.stopPropagation(); if (kids.length) toggle(n.id) }}>
            {kids.length ? <Icon name={isOpen ? 'chevD' : 'chevR'} size={14} /> : null}
          </span>
          <Icon name="cube" size={16} color="var(--accent)" />
          <span className="dname">{n.name}</span>
        </div>
      )}
      {(isOpen || q) && sub}
    </>
  )
}

export function Dex({ client }) {
  const [open, setOpen] = useState({ game: true, ws: true })
  const [sel, setSel] = useState('mod')
  const [q, setQ] = useState('')
  const [spin, setSpin] = useState(false)
  const [copied, setCopied] = useState(false)
  if (client.state !== 'attached') {
    return (
      <div className="page full">
        <PageHead title="Dex" sub="Instance explorer · current session" />
        <div className="card empty-card">
          <span className="circle"><Icon name="network" size={30} color="var(--muted)" /></span>
          <h3>No client attached</h3>
          <p className="muted small">Attach a client to browse its instances.</p>
          <button className="btn primary" disabled={client.state === 'waiting'} onClick={client.attach}><Icon name="paperclip" size={16} />Attach</button>
        </div>
      </div>
    )
  }
  const hit = findNode(DEX, sel) || findNode(DEX, 'mod')
  const node = hit.n
  const parent = hit.parents.length ? hit.parents[hit.parents.length - 1].name : '—'
  const path = [...hit.parents.slice(1).map((p) => p.name), node.name].join('.') || node.name
  const props = [['Name', node.name], ['ClassName', node.name === 'Model' ? 'Model' : node.name], ['Parent', parent === '—' ? 'nil' : parent], ['Archivable', 'true']]
  if (node.name === 'Model') props.push(['PrimaryPart', 'Part'])
  const copy = () => {
    try { navigator.clipboard.writeText(path) } catch { /* clipboard unavailable */ }
    setCopied(true)
    setTimeout(() => setCopied(false), 1200)
  }
  return (
    <div className="page full">
      <PageHead title="Dex" sub="Instance explorer · current session">
        <button className="btn" onClick={() => { setSpin(true); setTimeout(() => setSpin(false), 700) }}><Icon name="refresh" size={16} className={spin ? 'spinning' : ''} />Refresh</button>
      </PageHead>
      <div className="dex">
        <div className="card tree">
          <div className="search"><Icon name="search" size={16} /><input placeholder="Search instances" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <div className="tree-scroll">
            <Node n={DEX} depth={0} sel={sel} setSel={setSel} open={open} toggle={(id) => setOpen({ ...open, [id]: !open[id] })} q={q} />
          </div>
        </div>
        <div className="card props">
          <div className="row gap8"><Icon name="cube" size={20} color="var(--accent)" /><b className="big">{node.name}</b><span className="pill acc"><i />Read-only</span></div>
          <div className="mono dim small ppath">{path}</div>
          <div className="cap">PROPERTIES</div>
          {props.map(([k, v]) => <div className="kv prop" key={k}><span className="muted">{k}</span><span className="mono">{v}</span></div>)}
          <div className="spacer" />
          <div className="row gap8">
            <button className="btn" onClick={copy}><Icon name="copy" size={15} />{copied ? 'Copied' : 'Copy path'}</button>
            <button className="btn" onClick={() => setOpen(allIds(DEX))}>Expand all</button>
          </div>
        </div>
      </div>
    </div>
  )
}
