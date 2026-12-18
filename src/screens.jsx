import React, { useMemo, useRef, useState } from 'react'
import { ACCOUNTS, DEX, HUB, THEMES } from './data.js'
import { Icon } from './icons.jsx'
import { Toggle } from './Gate.jsx'

function Title({ children, right }) {
  return (
    <div className="page-head">
      <h2>{children}</h2>
      <div className="spacer" />
      {right}
    </div>
  )
}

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

  const saveProfile = () => {
    if (draft.name.trim() && /^\S+@\S+\.\S+$/.test(draft.email)) {
      setAccount({ ...account, name: draft.name.trim(), email: draft.email.trim() })
      setEdit(false)
    }
  }
  const savePw = () => {
    if (pw.length >= 6) { setAccount({ ...account, pass: pw }); setPw(null); setMsg('Password updated') ; setTimeout(() => setMsg(''), 2500) }
  }

  return (
    <div className="page">
      <Title>Home</Title>
      <div className="card profile">
        <div className="avatar">{account.name[0].toUpperCase()}</div>
        <div className="grow">
          {edit ? (
            <div className="row gap">
              <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              <input value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
            </div>
          ) : (
            <>
              <div className="big">{account.name}</div>
              <div className="muted">{handle} · {account.email}</div>
            </>
          )}
        </div>
        <span className="pill ok">Signed in</span>
        {edit ? (
          <>
            <button className="btn" onClick={() => { setEdit(false); setDraft(account) }}>Cancel</button>
            <button className="btn primary" onClick={saveProfile}>Save</button>
          </>
        ) : (
          <>
            <button className="btn" onClick={() => { setDraft(account); setEdit(true) }}><Icon name="edit" size={14} />Edit profile</button>
            <button className="btn" onClick={onLogout}><Icon name="power" size={14} />Log out</button>
          </>
        )}
      </div>

      <div className="stats">
        <div className="card stat"><span className="muted">Client</span><b className={client.state === 'attached' ? 'okc' : ''}>{client.state === 'attached' ? 'Attached' : client.state === 'waiting' ? 'Waiting' : 'Not attached'}</b></div>
        <div className="card stat"><span className="muted">Accounts running</span><b>{running}/{ACCOUNTS.length}</b></div>
        <div className="card stat"><span className="muted">Scripts saved</span><b>{ws.total}</b></div>
        <div className="card stat"><span className="muted">Last login</span><b>Today</b></div>
      </div>

      <div className="cols">
        <div className="card grow">
          <div className="card-title">Recent scripts</div>
          {recent.map((f) => (
            <div className="list-row" key={f.id}>
              <Icon name="file" size={15} color="var(--muted)" />
              <span className="grow">{f.name}</span>
              <button className="btn sm" onClick={() => { ws.openFile(f.id); go('editor') }}>Open</button>
            </div>
          ))}
        </div>
        <div className="card side">
          <div className="card-title">Quick actions</div>
          <button className="btn wide" onClick={() => { ws.addFile('Workspace'); go('editor') }}><Icon name="plus" size={14} />New script</button>
          <button className="btn wide" onClick={() => go('client')}><Icon name="link" size={14} />Attach client</button>
          <button className="btn wide" onClick={() => go('hub')}><Icon name="hub" size={14} />Browse Script Hub</button>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Account</div>
        <div className="kv"><span className="muted">Email</span><span>{account.email}</span></div>
        <div className="kv"><span className="muted">Member since</span><span>Dec 2026</span></div>
        <div className="kv"><span className="muted">Stay signed in</span><Toggle on={stay} onChange={setStay} /></div>
        <div className="kv">
          <span className="muted">Password</span>
          {pw === null ? (
            <span className="row gap">{msg && <span className="okc small">{msg}</span>}<button className="btn sm" onClick={() => setPw('')}>Change password</button></span>
          ) : (
            <span className="row gap">
              <input type="password" autoFocus placeholder="New password (6+)" value={pw} onChange={(e) => setPw(e.target.value)} />
              <button className="btn sm primary" onClick={savePw}>Save</button>
              <button className="btn sm" onClick={() => setPw(null)}>Cancel</button>
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

/* ---------------- Script Hub ---------------- */
export function ScriptHub({ ws, go }) {
  const [lang, setLang] = useState('All')
  const [view, setView] = useState('grid')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('Name')
  const [tag, setTag] = useState('All')
  const tags = ['All', ...Array.from(new Set(HUB.map((h) => h.tag)))]
  const list = useMemo(() => {
    let l = HUB.filter((h) => (lang === 'All' || h.lang === lang) && (tag === 'All' || h.tag === tag) && h.name.toLowerCase().includes(q.toLowerCase()))
    l = [...l].sort((a, b) => (sort === 'Name' ? a.name.localeCompare(b.name) : a.tag.localeCompare(b.tag)))
    return l
  }, [lang, q, sort, tag])
  const load = (h) => {
    const ext = h.lang === 'Lua' ? '.lua' : '.luau'
    ws.addFile('Workspace', h.name.toLowerCase().replace(/\s+/g, '_') + ext, h.code)
    go('editor')
  }
  return (
    <div className="page">
      <Title right={<button className="btn primary" onClick={() => { ws.addFile('Workspace'); go('editor') }}><Icon name="plus" size={14} />New snippet</button>}>Script Hub</Title>
      <div className="filters">
        <div className="seg">
          {['All', 'Lua', 'Luau'].map((l) => <button key={l} className={lang === l ? 'on' : ''} onClick={() => setLang(l)}>{l}</button>)}
        </div>
        <div className="search"><Icon name="search" size={14} /><input placeholder="Search scripts" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select value={tag} onChange={(e) => setTag(e.target.value)}>{tags.map((t) => <option key={t}>{t === 'All' ? 'Tag: All' : t}</option>)}</select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}><option>Name</option><option>Tag</option></select>
        <div className="seg icons">
          <button className={view === 'grid' ? 'on' : ''} onClick={() => setView('grid')} title="Grid"><Icon name="grid" size={15} /></button>
          <button className={view === 'list' ? 'on' : ''} onClick={() => setView('list')} title="List"><Icon name="list" size={15} /></button>
        </div>
      </div>
      <div className={view === 'grid' ? 'hub-grid' : 'hub-list'}>
        {list.map((h) => (
          <div className="card hub" key={h.id}>
            <div className="row gap">
              <span className="tag basic">{h.tag}</span>
              <span className={'tag ' + (h.lang === 'Lua' ? 'lua' : 'luau')}>{h.lang.toUpperCase()}</span>
            </div>
            <div className="hub-name">{h.name}</div>
            <div className="muted small grow">{h.desc}</div>
            <button className="btn sm" onClick={() => load(h)}>Open in editor</button>
          </div>
        ))}
        {list.length === 0 && <div className="muted">No scripts match.</div>}
      </div>
    </div>
  )
}

/* ---------------- Client ---------------- */
export function Client({ client }) {
  const [shown, setShown] = useState(false)
  const i = client.info
  if (client.state === 'none') {
    return (
      <div className="page">
        <Title>Client</Title>
        <div className="empty-card card">
          <Icon name="client" size={44} color="var(--dim)" />
          <h3>No client attached</h3>
          <p className="muted">Open Roblox, then press Attach. Session details appear here once it is connected.</p>
          <button className="btn primary" onClick={client.attach}><Icon name="link" size={14} />Attach</button>
        </div>
      </div>
    )
  }
  if (client.state === 'waiting') {
    return (
      <div className="page">
        <Title>Client</Title>
        <div className="empty-card card">
          <span className="spin big" />
          <h3>Waiting for Roblox…</h3>
          <p className="muted">Looking for a running client. This usually takes a few seconds.</p>
          <button className="btn" onClick={client.detach}>Cancel</button>
        </div>
      </div>
    )
  }
  return (
    <div className="page">
      <Title right={<><button className="btn" onClick={() => setShown(!shown)}>Get Name</button><button className="btn danger" onClick={client.detach}>Detach</button></>}>Client</Title>
      {shown && <div className="banner">Name: <b>{i.name}</b> ({i.handle})</div>}
      <div className="card profile">
        <div className="avatar">{i.name[0]}</div>
        <div className="grow">
          <div className="big">{i.name}</div>
          <div className="muted">{i.handle}</div>
        </div>
        <span className="pill ok">Attached</span>
      </div>
      <div className="stats">
        <div className="card stat"><span className="muted">User ID</span><b>{i.userId}</b></div>
        <div className="card stat"><span className="muted">Process ID</span><b>{i.pid}</b></div>
        <div className="card stat"><span className="muted">Attached since</span><b>{client.since}</b></div>
        <div className="card stat"><span className="muted">Place ID</span><b>{i.placeId}</b></div>
      </div>
      <div className="cols">
        <div className="card grow">
          <div className="card-title">Session</div>
          <div className="kv"><span className="muted">Status</span><span className="okc">Attached</span></div>
          {['DataModel', 'ScriptContext', 'Workspace', 'VTable'].map((k) => <div className="kv" key={k}><span className="muted">{k}</span><span className="okc">Ready</span></div>)}
          <div className="kv"><span className="muted">PlaceId</span><span>{i.placeId}</span></div>
          <div className="kv"><span className="muted">GameLoaded</span><span>true</span></div>
        </div>
        <div className="card grow">
          <div className="card-title">Bridge</div>
          <div className="kv"><span className="muted">Module</span><span className="mono">kitty_new.dll</span></div>
          <div className="kv"><span className="muted">Build</span><span>compiled from source</span></div>
          <div className="kv"><span className="muted">Env bridge</span><span className="okc">Available</span></div>
          <div className="kv"><span className="muted">Decompiler</span><span className="okc">Available</span></div>
          <div className="kv"><span className="muted">Multi-client</span><span className="dim">Off</span></div>
          <div className="kv"><span className="muted">sUNC / UNC</span><span className="dim">Unmeasured</span></div>
        </div>
      </div>
    </div>
  )
}

/* ---------------- Dex ---------------- */
const PROPS = {
  Model: [['Name', 'Model'], ['ClassName', 'Model'], ['Parent', 'Workspace'], ['Archivable', 'true'], ['PrimaryPart', 'Part']],
  Part: [['Name', 'Part'], ['ClassName', 'Part'], ['Parent', 'Model'], ['Archivable', 'true'], ['Anchored', 'true'], ['Size', '4, 1, 2']],
}
function propsFor(n, parent) {
  return PROPS[n.cls] || [['Name', n.name], ['ClassName', n.cls], ['Parent', parent || 'game'], ['Archivable', 'true']]
}

function Node({ n, depth, sel, setSel, open, toggle, parent }) {
  const isOpen = open[n.id] ?? n.open ?? false
  return (
    <>
      <div className={'dex-row' + (sel.n.id === n.id ? ' sel' : '')} style={{ paddingLeft: 8 + depth * 16 }}
        onClick={() => setSel({ n, parent })}>
        <span className="tw" onClick={(e) => { e.stopPropagation(); if (n.children.length) toggle(n.id, isOpen) }}>
          {n.children.length ? <Icon name={isOpen ? 'chevD' : 'chevR'} size={12} /> : null}
        </span>
        <span className="cls" />
        <span>{n.name}</span>
        <span className="dim small">{n.cls !== n.name ? n.cls : ''}</span>
      </div>
      {isOpen && n.children.map((c) => <Node key={c.id} n={c} depth={depth + 1} sel={sel} setSel={setSel} open={open} toggle={toggle} parent={n.name} />)}
    </>
  )
}

export function Dex({ client }) {
  const [open, setOpen] = useState({})
  const [sel, setSel] = useState({ n: DEX.children[0].children[2], parent: 'Workspace' })
  if (client.state !== 'attached') {
    return (
      <div className="page">
        <Title>Dex</Title>
        <div className="empty-card card">
          <Icon name="dex" size={44} color="var(--dim)" />
          <h3>Nothing to explore yet</h3>
          <p className="muted">Attach a client to browse the instance tree.</p>
          <button className="btn primary" onClick={client.attach} disabled={client.state === 'waiting'}>{client.state === 'waiting' ? 'Attaching…' : 'Attach'}</button>
        </div>
      </div>
    )
  }
  const rows = propsFor(sel.n, sel.parent)
  return (
    <div className="page">
      <Title right={<span className="pill">Read only</span>}>Dex</Title>
      <div className="dex">
        <div className="card tree">
          <Node n={DEX} depth={0} sel={sel} setSel={setSel} open={open} toggle={(id, o) => setOpen({ ...open, [id]: !o })} parent="" />
        </div>
        <div className="card props">
          <div className="card-title">Properties · {sel.n.name}</div>
          {rows.map(([k, v]) => <div className="kv" key={k}><span className="muted">{k}</span><span className="mono">{v}</span></div>)}
        </div>
      </div>
    </div>
  )
}

/* ---------------- Account ---------------- */
function Modal({ children, onClose }) {
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  )
}

export function Accounts({ acc }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [pick, setPick] = useState([])
  const groupOn = (g) => g.ids.length > 0 && g.ids.every((id) => acc.running[id])
  const create = () => {
    if (!name.trim() || !pick.length) return
    acc.addGroup(name.trim(), pick)
    setOpen(false); setName(''); setPick([])
  }
  return (
    <div className="page">
      <Title right={<button className="btn primary" onClick={() => setOpen(true)}><Icon name="plus" size={14} />Create group</button>}>Accounts</Title>
      <div className="card row between">
        <div>
          <div className="card-title tight">Multi-instance</div>
          <div className="muted small">Run more than one group at the same time.</div>
        </div>
        <div className="row gap">
          <select value={acc.launcher} onChange={(e) => acc.setLauncher(e.target.value)}>
            <option>Default launcher</option><option>Roblox Player</option><option>Custom path</option>
          </select>
          <Toggle on={acc.multi} onChange={acc.setMulti} />
        </div>
      </div>
      {acc.groups.map((g) => (
        <div className="card" key={g.id}>
          <div className="row between">
            <div className="card-title tight">{g.name} <span className="dim small">· {g.ids.length} accounts</span></div>
            <Toggle on={groupOn(g)} onChange={(v) => acc.toggleGroup(g, v)} />
          </div>
          {g.ids.map((id) => {
            const a = ACCOUNTS.find((x) => x.id === id)
            const on = !!acc.running[id]
            return (
              <div className="list-row" key={id}>
                <div className="avatar sm">{a.name[0]}</div>
                <div className="grow"><div>{a.name}</div><div className="dim small">{a.handle}</div></div>
                <span className={'pill' + (on ? ' ok' : '')}>{on ? 'Running' : 'Stopped'}</span>
                <button className="btn sm" onClick={() => acc.toggleOne(id)}>{on ? 'Stop' : 'Launch'}</button>
              </div>
            )
          })}
        </div>
      ))}
      {open && (
        <Modal onClose={() => setOpen(false)}>
          <h3>Create group</h3>
          <label>Group name<input autoFocus value={name} onChange={(e) => setName(e.target.value)} /></label>
          <div className="muted small">Accounts</div>
          <div className="picks">
            {ACCOUNTS.map((a) => (
              <label className="pick" key={a.id}>
                <input type="checkbox" checked={pick.includes(a.id)} onChange={() => setPick(pick.includes(a.id) ? pick.filter((x) => x !== a.id) : [...pick, a.id])} />
                <span>{a.name}</span><span className="dim small">{a.handle}</span>
              </label>
            ))}
          </div>
          <div className="row gap end">
            <button className="btn" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn primary" onClick={create} disabled={!name.trim() || !pick.length}>Create</button>
          </div>
        </Modal>
      )}
    </div>
  )
}

/* ---------------- Settings ---------------- */
export function Settings({ st }) {
  const [tab, setTab] = useState('General')
  const file = useRef(null)
  const onWall = (e) => {
    const f = e.target.files && e.target.files[0]
    if (!f) return
    const r = new FileReader()
    r.onload = () => st.setWallpaper(String(r.result))
    r.readAsDataURL(f)
    e.target.value = ''
  }
  return (
    <div className="page">
      <Title>Settings</Title>
      <div className="seg tabs-seg">
        {['General', 'Theme'].map((t) => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}
      </div>
      {tab === 'General' ? (
        <div className="card">
          <div className="kv big-row"><div><div>Show On Top</div><div className="muted small">Keep ANIMULA above other windows.</div></div><Toggle on={st.showOnTop} onChange={st.setShowOnTop} /></div>
          <div className="kv big-row"><div><div>Auto Inject</div><div className="muted small">Attach automatically when Roblox starts.</div></div><Toggle on={st.autoInject} onChange={st.setAutoInject} /></div>
        </div>
      ) : (
        <>
          <div className="themes">
            {['furina', 'nahida', 'hutao'].map((k) => {
              const t = THEMES[k]
              return (
                <button key={k} className={'theme-card' + (st.theme === k ? ' on' : '')} onClick={() => st.setTheme(k)}>
                  <span className="sw" style={{ background: `linear-gradient(135deg, ${t.accent}, ${t.soft})` }} />
                  <b>{t.name}</b><span className="muted small">{t.sub}</span>
                </button>
              )
            })}
            <button className={'theme-card' + (st.theme === 'custom' ? ' on' : '')} onClick={() => st.setTheme('custom')}>
              <span className="sw" style={{ background: `linear-gradient(135deg, ${st.custom}, #ffffff55)` }} />
              <b>Custom</b><span className="muted small">Pick any color</span>
            </button>
          </div>
          {st.theme === 'custom' && (
            <div className="card row gap">
              <input type="color" value={st.custom} onChange={(e) => st.setCustom(e.target.value)} />
              <input className="hex" value={st.custom} onChange={(e) => /^#[0-9a-fA-F]{6}$/.test(e.target.value) && st.setCustom(e.target.value)} />
              <span className="muted small">Controls the whole UI.</span>
            </div>
          )}
          <div className="card row between">
            <div>
              <div>Wallpaper</div>
              <div className="muted small">Optional background image behind the interface.</div>
            </div>
            <div className="row gap">
              {st.wallpaper && <button className="btn sm" onClick={() => st.setWallpaper(null)}>Remove</button>}
              <button className="btn" onClick={() => file.current && file.current.click()}><Icon name="image" size={14} />Choose image</button>
              <input ref={file} type="file" accept="image/*" hidden onChange={onWall} />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
