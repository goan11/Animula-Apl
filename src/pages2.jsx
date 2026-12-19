import React, { useEffect, useRef, useState } from 'react'
import { Icon } from './icons.jsx'
import { Toggle } from './Gate.jsx'
import { PageHead } from './pages1.jsx'
import { CUSTOM_KEYS, PRESETS, customTheme, hexToHsv, hsvToHex } from './theme.js'

/* ---------------- Accounts ---------------- */
function Modal({ children, onClose }) {
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  )
}

export function Accounts({ acc }) {
  const [modal, setModal] = useState(null)
  const [name, setName] = useState('')
  const [pick, setPick] = useState([])
  const [pq, setPq] = useState('')
  const [q, setQ] = useState('')
  const [gf, setGf] = useState('all')
  const [sort, setSort] = useState('none')
  const [newAcc, setNewAcc] = useState('')
  const [newGrp, setNewGrp] = useState('')

  const byId = (id) => acc.accounts.find((a) => a.id === id)
  const status = (id) => acc.running[id]
  const activeCount = Object.keys(acc.running).length

  const openGroup = () => {
    setName('Group ' + (acc.groups.length + 1))
    setPick([])
    setPq('')
    setModal('group')
  }
  const createGroup = () => {
    if (!name.trim() || !pick.length) return
    acc.addGroup(name.trim(), pick)
    setModal(null)
  }
  const createAccount = () => {
    if (!newAcc.trim()) return
    acc.addAccount(newAcc.trim(), newGrp || acc.groups[0].id)
    setNewAcc('')
    setModal(null)
  }

  const visible = acc.groups.filter((g) => gf === 'all' || g.id === gf)

  return (
    <div className="page full">
      <PageHead title="Accounts" sub={`${acc.accounts.length} accounts · ${acc.groups.length} groups · ${activeCount} running`}>
        <button className="btn" onClick={openGroup}><Icon name="plus" size={16} stroke={2.2} />New group</button>
        <button className="btn primary" onClick={() => { setNewGrp(acc.groups[0] ? acc.groups[0].id : ''); setModal('account') }}><Icon name="plus" size={16} stroke={2.2} />Add account</button>
      </PageHead>
      <div className="filters">
        <div className="search grow"><Icon name="search" size={16} /><input placeholder="Search accounts" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <label className="sel"><select value={gf} onChange={(e) => setGf(e.target.value)}><option value="all">All groups</option>{acc.groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
        <label className="sel"><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="none">Sort</option><option value="name">Name</option><option value="running">Running first</option></select></label>
        <button className="btn" onClick={acc.launchAll}><Icon name="launch" size={15} />Multi-launch</button>
      </div>

      <div className="groups">
        {visible.map((g) => {
          let ids = g.ids.filter((id) => byId(id) && (byId(id).name + byId(id).handle).toLowerCase().includes(q.toLowerCase()))
          if (sort === 'name') ids = [...ids].sort((a, b) => byId(a).name.localeCompare(byId(b).name))
          if (sort === 'running') ids = [...ids].sort((a, b) => (status(b) ? 1 : 0) - (status(a) ? 1 : 0))
          const on = g.ids.some((id) => status(id))
          const runN = g.ids.filter((id) => status(id) === 'running').length
          const open = !acc.collapsed[g.id]
          return (
            <div className={'card group' + (on ? ' on' : '')} key={g.id}>
              <div className="ghead" onClick={() => acc.toggleCollapse(g.id)}>
                <Icon name={open ? 'chevD' : 'chevR'} size={13} />
                <b>{g.name}</b>
                {on ? <span className="pill ok"><i />{runN} of {g.ids.length} running</span> : <span className="dim small">{g.ids.length} accounts</span>}
                <div className="spacer" />
                <span className={'small ' + (on ? 'b' : 'dim')}>{on ? 'On' : 'Off'}</span>
                <span onClick={(e) => e.stopPropagation()}><Toggle on={on} onChange={(v) => acc.toggleGroup(g, v)} /></span>
              </div>
              {open && ids.map((id) => {
                const a = byId(id)
                const st = status(id)
                return (
                  <div className="arow" key={id}>
                    <span className="avatar sm">{a.name[0]}</span>
                    <div className="grow"><div className="aname">{a.name}</div><div className="dim small">{a.handle}</div></div>
                    {st === 'running' && <span className="pill ok"><i />Running</span>}
                    {st === 'launching' && <span className="pill info"><i />Launching...</span>}
                    {st === 'running' ? <button className="btn sm red-out" onClick={() => acc.stop(id)}>Stop</button>
                      : st === 'launching' ? <button className="btn sm" onClick={() => acc.stop(id)}>Cancel</button>
                        : <button className="btn sm" onClick={() => acc.launch(id)}>Launch</button>}
                  </div>
                )
              })}
              {open && !ids.length && <div className="dim small pad">No accounts match.</div>}
            </div>
          )
        })}
        <button className="dashed" onClick={() => { setNewGrp(acc.groups[0] ? acc.groups[0].id : ''); setModal('account') }}>+ Add account</button>
      </div>

      <div className="card multibar">
        <span className="row gap8"><Toggle on={acc.multi} onChange={acc.setMulti} /><b>Multi-instance</b></span>
        <div className="spacer" />
        <span className="muted small">Launcher</span>
        <label className="sel wide"><select value={acc.launcher} onChange={(e) => acc.setLauncher(e.target.value)}><option>Default</option><option>Roblox Player</option><option>Custom path</option></select></label>
      </div>

      {modal === 'group' && (
        <Modal onClose={() => setModal(null)}>
          <button className="mclose" onClick={() => setModal(null)}><Icon name="x" size={16} /></button>
          <h3>New group</h3>
          <p className="muted small">Turning a group on launches every account in it.</p>
          <label className="fld"><span>Group name</span><div className="inp focus"><input autoFocus value={name} onChange={(e) => setName(e.target.value)} /></div></label>
          <div className="row between"><span className="muted small">Accounts</span><span className="muted small">{pick.length} selected</span></div>
          <div className="search"><Icon name="search" size={15} /><input placeholder="Search accounts" value={pq} onChange={(e) => setPq(e.target.value)} /></div>
          <div className="picks">
            {acc.accounts.filter((a) => a.name.toLowerCase().includes(pq.toLowerCase())).map((a) => {
              const on = pick.includes(a.id)
              return (
                <button type="button" key={a.id} className={'pick' + (on ? ' on' : '')} onClick={() => setPick(on ? pick.filter((x) => x !== a.id) : [...pick, a.id])}>
                  <span className={'cb' + (on ? ' on' : '')}>{on && <Icon name="check" size={12} stroke={3} color="#06101F" />}</span>
                  <span className="avatar xs">{a.name[0]}</span>
                  <span>{a.name}</span>
                </button>
              )
            })}
          </div>
          <div className="row gap8 end">
            <button className="btn" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn primary" disabled={!name.trim() || !pick.length} onClick={createGroup}>Create group</button>
          </div>
        </Modal>
      )}
      {modal === 'account' && (
        <Modal onClose={() => setModal(null)}>
          <button className="mclose" onClick={() => setModal(null)}><Icon name="x" size={16} /></button>
          <h3>Add account</h3>
          <p className="muted small">The account joins the group you pick.</p>
          <label className="fld"><span>Username</span><div className="inp focus"><input autoFocus placeholder="username" value={newAcc} onChange={(e) => setNewAcc(e.target.value)} /></div></label>
          <label className="fld"><span>Group</span><div className="inp"><select value={newGrp} onChange={(e) => setNewGrp(e.target.value)}>{acc.groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></div></label>
          <div className="row gap8 end">
            <button className="btn" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn primary" disabled={!newAcc.trim()} onClick={createAccount}>Add account</button>
          </div>
        </Modal>
      )}
    </div>
  )
}

/* ---------------- Settings ---------------- */
function Picker({ value, onChange }) {
  const [hue, setHue] = useState(hexToHsv(value)[0])
  const [, s, v] = hexToHsv(value)
  useEffect(() => {
    const [h, ss, vv] = hexToHsv(value)
    if (ss > 0.02 && vv > 0.02) setHue(h)
  }, [value])
  const area = useRef(null)
  const bar = useRef(null)
  const pickSV = (e) => {
    const r = area.current.getBoundingClientRect()
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
    onChange(hsvToHex(hue, x, 1 - y))
  }
  const pickH = (e) => {
    const r = bar.current.getBoundingClientRect()
    const h = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * 360
    setHue(h)
    onChange(hsvToHex(h, s, v))
  }
  const drag = (fn) => ({
    onPointerDown: (e) => { e.currentTarget.setPointerCapture(e.pointerId); fn(e) },
    onPointerMove: (e) => { if (e.buttons) fn(e) },
  })
  return (
    <>
      <div ref={area} className="sv" style={{ background: `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(${hue} 100% 50%))` }} {...drag(pickSV)}>
        <i style={{ left: s * 100 + '%', top: (1 - v) * 100 + '%' }} />
      </div>
      <div className="muted small hue-l">Hue</div>
      <div ref={bar} className="hue" {...drag(pickH)}><i style={{ left: (hue / 360) * 100 + '%' }} /></div>
    </>
  )
}

export function Settings({ st }) {
  const [tab, setTab] = useState('General')
  const [row, setRow] = useState('editor')
  const file = useRef(null)
  const onWall = (e) => {
    const f = e.target.files && e.target.files[0]
    if (!f) return
    const r = new FileReader()
    r.onload = () => st.setWallpaper(String(r.result))
    r.readAsDataURL(f)
    e.target.value = ''
  }
  const cust = customTheme(st.custom)
  const cards = [...Object.entries(PRESETS).map(([k, t]) => [k, t]), ['custom', { name: 'Custom', sub: 'Your colors', ...cust, prev: [cust.accent, cust.soft] }]]
  const rowLabel = CUSTOM_KEYS.find(([k]) => k === row)[1]
  return (
    <div className="page full">
      <PageHead title="Settings" sub="Window, client and theme">
        <div className="segf lg">
          {['General', 'Theme'].map((t) => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}
        </div>
      </PageHead>
      {tab === 'General' ? (
        <>
          <div className="cap sec">WINDOW</div>
          <div className="card srow">
            <span className="ico-tile lg"><Icon name="pin" size={18} color="var(--accent)" /></span>
            <div className="grow"><b>Show On Top</b><div className="muted small">Keep the ANIMULA window above other windows.</div></div>
            <span className="muted small">{st.showOnTop ? 'On' : 'Off'}</span>
            <Toggle on={st.showOnTop} onChange={st.setShowOnTop} />
          </div>
          <div className="cap sec">CLIENT</div>
          <div className="card srow">
            <span className="ico-tile lg"><Icon name="bolt" size={18} color="var(--accent)" /></span>
            <div className="grow"><b>Auto Inject</b><div className="muted small">Attach automatically when a client is detected.</div></div>
            <span className="muted small">{st.autoInject ? 'On' : 'Off'}</span>
            <Toggle on={st.autoInject} onChange={st.setAutoInject} />
          </div>
          <div className="dashed static">More options coming soon</div>
        </>
      ) : (
        <div className="theme-page">
          <div className="themes">
            {cards.map(([k, t]) => (
              <button key={k} className={'theme-card' + (st.theme === k ? ' on' : '')} onClick={() => st.setTheme(k)}>
                <span className="prev" style={{ background: t.editor, '--pa': t.accent, '--ps': t.soft }}>
                  <i style={{ background: t.bg }} />
                  <b style={{ background: t.accent }} /><u style={{ background: t.panel }} /><s style={{ background: t.soft }} />
                </span>
                <span className="tname">{t.name}</span>
                <span className="muted small">{t.sub}</span>
                {st.theme === k && <span className="tcheck"><Icon name="check" size={13} stroke={3} color="#06101F" /></span>}
              </button>
            ))}
          </div>
          <div className="row gap8 cc-head"><b>Custom color</b><span className="muted small">applies to the whole UI</span></div>
          <div className="cc">
            <div className="cc-list">
              {CUSTOM_KEYS.map(([k, label]) => (
                <button key={k} className={'cc-row' + (row === k ? ' on' : '')} onClick={() => setRow(k)}>
                  <span className="grow">{label}</span>
                  <span className="mono dim small">{st.custom[k].toLowerCase()}</span>
                  <span className="swatch" style={{ background: st.custom[k] }} />
                </button>
              ))}
              <div className="row gap8 cc-act">
                <button className="btn" onClick={st.resetCustom}>Reset</button>
                <button className="btn primary" onClick={st.saveCustom}>{st.savedMsg ? 'Saved' : 'Save theme'}</button>
              </div>
            </div>
            <div className="cc-right">
            <div className="card pick-panel">
              <div className="row between"><b>{rowLabel}</b><span className="mono dim small">{st.custom[row].toLowerCase()}</span></div>
              <Picker value={st.custom[row]} onChange={(hex) => st.setCustomColor(row, hex)} />
            </div>
          <div className="card wall">
              <span className="wthumb" style={st.wallpaper ? { backgroundImage: `url("${st.wallpaper}")` } : undefined} />
              <div className="grow"><b>Wallpaper</b><div className="muted small">Use your own image</div></div>
              {st.wallpaper && <button className="btn" onClick={() => st.setWallpaper(null)}>Remove</button>}
              <button className="btn" onClick={() => file.current && file.current.click()}>Choose...</button>
              <input ref={file} type="file" accept="image/*" hidden onChange={onWall} />
            </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
