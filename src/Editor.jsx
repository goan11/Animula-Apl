import React, { useEffect, useMemo, useRef, useState } from 'react'
import { FOLDER_ICON, LIBS } from './data.js'
import { Icon } from './icons.jsx'

const KW = new Set('and break do else elseif end false for function if in local nil not or repeat return then true until while continue'.split(' '))
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function highlight(src) {
  const re = /(--[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z_0-9]*)(\s*\()?/g
  let out = ''
  let last = 0
  let m
  while ((m = re.exec(src))) {
    out += esc(src.slice(last, m.index))
    if (m[1]) out += `<span class="tc">${esc(m[1])}</span>`
    else if (m[2]) out += `<span class="ts">${esc(m[2])}</span>`
    else if (m[3]) out += `<span class="tn">${m[3]}</span>`
    else {
      const w = m[4]
      if (KW.has(w)) out += `<span class="tk">${w}</span>`
      else if (m[5]) out += `<span class="tf">${w}</span>${esc(m[5])}`
      else out += esc(w)
    }
    last = re.lastIndex
  }
  return out + esc(src.slice(last))
}

const langOf = (name) => (name && name.endsWith('.lua') ? 'Lua' : 'Luau')

function computeSug(value, pos, prev) {
  const before = value.slice(0, pos)
  const m = /\b(table|string|math)\.([A-Za-z_]*)$/.exec(before)
  if (!m) return null
  const items = LIBS[m[1]].filter((i) => i.n.startsWith(m[2]))
  if (!items.length) return null
  const lineStart = before.lastIndexOf('\n') + 1
  const ln = before.split('\n').length - 1
  const idx = prev && prev.lib === m[1] && prev.idx < items.length ? prev.idx : 0
  return { lib: m[1], items, idx, ln, col: pos - m[2].length - lineStart, start: pos - m[2].length, pos }
}

const LangTag = ({ t }) => <span className={'lang ' + (t === 'LUAU' ? 'luau' : 'lua')}>{t}</span>

function Suggest({ sug }) {
  const sel = sug.items[sug.idx]
  return (
    <div className="sugpos" style={{ top: 8 + (sug.ln + 1) * 20 + 4, left: `calc(10px + ${sug.col}ch - 6px)` }}>
      <div className="sug-list">
        {sug.items.map((it, i) => (
          <div key={it.n} className={'sug-row' + (i === sug.idx ? ' on' : '')}>
            <span className="sug-ico">ƒ</span>
            <span className="sug-name">{it.n}</span>
            <LangTag t={it.t} />
          </div>
        ))}
      </div>
      <div className="sug-detail">
        <div className="row between">
          <b className="mono">{sug.lib}.{sel.n}</b>
          <LangTag t={sel.t} />
        </div>
        <div className="sug-sig mono">{sel.sig}{sel.ret ? <><br />-&gt; {sel.ret}</> : null}</div>
        <div className="muted small">{sel.d}</div>
        <div className="sug-legend">
          <div><LangTag t="LUA" /><span>Lua and Luau</span></div>
          <div><LangTag t="LUAU" /><span>Luau only</span></div>
        </div>
      </div>
    </div>
  )
}

function CodeArea({ file, onChange, onCaret, caret }) {
  const ta = useRef(null)
  const [sug, setSug] = useState(null)
  const lines = file.code.split('\n')
  const maxLen = lines.reduce((n, l) => Math.max(n, l.length), 0)
  const html = useMemo(() => highlight(file.code) + '\n', [file.code])

  const readCaret = (el) => {
    const before = el.value.slice(0, el.selectionStart)
    const ln = before.split('\n').length
    const col = el.selectionStart - (before.lastIndexOf('\n') + 1) + 1
    onCaret({ ln, col })
    return el.selectionStart
  }

  const accept = (item) => {
    const v = file.code
    const next = v.slice(0, sug.start) + item.n + v.slice(sug.pos)
    const p = sug.start + item.n.length
    onChange(next)
    setSug(null)
    requestAnimationFrame(() => {
      if (ta.current) {
        ta.current.focus()
        ta.current.setSelectionRange(p, p)
        readCaret(ta.current)
      }
    })
  }

  const onKeyDown = (e) => {
    if (sug) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setSug({ ...sug, idx: (sug.idx + 1) % sug.items.length }); return }
      if (e.key === 'ArrowUp') { e.preventDefault(); setSug({ ...sug, idx: (sug.idx - 1 + sug.items.length) % sug.items.length }); return }
      if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); accept(sug.items[sug.idx]); return }
      if (e.key === 'Escape') { e.preventDefault(); setSug(null); return }
    }
    if (e.key === 'Tab') {
      e.preventDefault()
      const el = e.target
      const s = el.selectionStart
      onChange(file.code.slice(0, s) + '  ' + file.code.slice(el.selectionEnd))
      requestAnimationFrame(() => el.setSelectionRange(s + 2, s + 2))
    }
  }

  const sync = (e) => {
    const pos = readCaret(e.target)
    setSug((prev) => computeSug(e.target.value, pos, prev))
  }

  return (
    <div className="code-wrap">
      <div className="code">
        <div className="code-scroll" style={{ '--gw': `calc(${String(lines.length).length}ch + 16px)` }}>
          <div className="gutter">
            {lines.map((_, i) => <div key={i} className={i + 1 === caret.ln ? 'cur' : ''}>{i + 1}</div>)}
          </div>
          <div className="code-body" style={{ height: lines.length * 20 + 16, width: `calc(${maxLen}ch + 60px)` }}>
            <div className="line-hl" style={{ top: 8 + (caret.ln - 1) * 20 }} />
            <pre className="hl" dangerouslySetInnerHTML={{ __html: html }} />
            <textarea
              ref={ta}
              value={file.code}
              spellCheck={false}
              wrap="off"
              autoCapitalize="off"
              autoCorrect="off"
              onChange={(e) => { onChange(e.target.value); sync(e) }}
              onKeyDown={onKeyDown}
              onKeyUp={(e) => { if (!['ArrowDown', 'ArrowUp', 'Enter', 'Tab', 'Escape'].includes(e.key) || !sug) readCaret(e.target) }}
              onClick={sync}
              onBlur={() => setSug(null)}
            />
            {sug && <Suggest sug={sug} />}
          </div>
        </div>
      </div>
      <div className="caret-info">Ln {caret.ln}, Col {caret.col} · {langOf(file.name)}</div>
    </div>
  )
}

export default function Editor({ ws, client, log, pushLog, clearLog, term }) {
  const { files, tabs, active, dirty } = ws
  const folders = Object.keys(files)
  const [collapsed, setCollapsed] = useState({ Scripts: true, 'Auto-Execute': true })
  const [selId, setSelId] = useState(null)
  const [ren, setRen] = useState(null) // { id, where }
  const [renVal, setRenVal] = useState('')
  const [menu, setMenu] = useState(null)
  const [over, setOver] = useState(null)
  const [dragging, setDragging] = useState(null)
  const [q, setQ] = useState('')
  const [caret, setCaret] = useState({ ln: 1, col: 1 })
  const fileInput = useRef(null)

  const cur = active ? ws.find(active) : null

  useEffect(() => {
    const close = () => setMenu(null)
    window.addEventListener('click', close)
    return () => window.removeEventListener('click', close)
  }, [])

  const startRename = (id, where) => {
    const f = ws.find(id)
    if (!f) return
    setRen({ id, where })
    setRenVal(f.name)
  }
  const commitRename = () => {
    if (ren) ws.rename(ren.id, renVal)
    setRen(null)
  }
  const renameInput = (cls) => (
    <input
      className={'ren ' + (cls || '')}
      autoFocus
      value={renVal}
      onFocus={(e) => { const d = e.target.value.lastIndexOf('.'); e.target.setSelectionRange(0, d > 0 ? d : e.target.value.length) }}
      onChange={(e) => setRenVal(e.target.value)}
      onBlur={commitRename}
      onKeyDown={(e) => {
        if (e.key === 'Enter') commitRename()
        if (e.key === 'Escape') setRen(null)
      }}
      onClick={(e) => e.stopPropagation()}
    />
  )

  const execute = () => {
    if (!cur || client.state !== 'attached') return
    const t = new Date().toLocaleTimeString('en-GB')
    pushLog(`[${t}] Executed ${cur.name}`, 'ok')
    const re = /print\(\s*(["'])(.*?)\1\s*\)/g
    let m
    while ((m = re.exec(cur.code))) pushLog('> ' + m[2])
    term.setOpen(true)
  }

  const onOpen = (e) => {
    const f = e.target.files && e.target.files[0]
    if (!f) return
    const r = new FileReader()
    r.onload = () => ws.addFile('Workspace', f.name, String(r.result))
    r.readAsText(f)
    e.target.value = ''
  }

  const attached = client.state === 'attached'
  const waiting = client.state === 'waiting'
  const filter = (l) => l.filter((f) => f.name.toLowerCase().includes(q.toLowerCase()))

  return (
    <div className="editor">
      <aside className="explorer">
        <div className="ex-head">
          <span>EXPLORER</span>
          <span className="ex-tools">
            <button title="New file" onClick={() => ws.addFile('Workspace')}><Icon name="filePlus" size={16} /></button>
            <button title="New folder" onClick={ws.addFolder}><Icon name="folderPlus" size={16} /></button>
            <button title="Collapse all" onClick={() => setCollapsed(Object.fromEntries(folders.map((f) => [f, true])))}><Icon name="collapse" size={16} /></button>
          </span>
        </div>
        <div className="ex-search"><Icon name="search" size={15} /><input placeholder="Search files" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div className="ex-tree">
          {folders.map((folder) => {
            const list = filter(files[folder])
            const isOver = over === folder && dragging
            const open = !collapsed[folder] || (q && list.length)
            return (
              <div key={folder} className={'folder' + (isOver ? ' over' : '')}
                onDragOver={(e) => { e.preventDefault(); setOver(folder) }}
                onDragLeave={() => setOver(null)}
                onDrop={(e) => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData('text/plain'); if (id) ws.move(id, folder); setDragging(null) }}>
                <div className="folder-head" onClick={() => setCollapsed({ ...collapsed, [folder]: !collapsed[folder] })}>
                  <Icon name={open ? 'chevD' : 'chevR'} size={14} />
                  <Icon name={FOLDER_ICON[folder] || 'folder'} size={17} color={folder === 'Favourites' ? 'var(--warn)' : 'var(--muted)'} fill={folder === 'Favourites' ? 'var(--warn)' : 'none'} />
                  <span className="fname">{folder}</span>
                  <button className="plus" title={'New file in ' + folder} onClick={(e) => { e.stopPropagation(); ws.addFile(folder) }}>
                    <Icon name="plus" size={14} stroke={2.2} color="#FFFFFF" />
                  </button>
                </div>
                {open && folder === 'Favourites' && !list.length && (
                  <div className="folder-hint">{isOver ? 'Drop to move to Favourites' : 'Drag files here to pin them.'}</div>
                )}
                {open && list.map((f) => (
                  <div key={f.id} tabIndex={0}
                    className={'file' + (active === f.id ? ' active' : '') + (dragging === f.id ? ' ghost' : '') + (menu && menu.id === f.id ? ' ctx' : '')}
                    draggable
                    onDragStart={(e) => { e.dataTransfer.setData('text/plain', f.id); setDragging(f.id) }}
                    onDragEnd={() => { setDragging(null); setOver(null) }}
                    onClick={() => { setSelId(f.id); ws.openFile(f.id) }}
                    onKeyDown={(e) => { if (e.key === 'F2') startRename(f.id, 'ex'); if (e.key === 'Delete') ws.remove(f.id) }}
                    onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); setSelId(f.id); setMenu({ x: e.clientX, y: e.clientY, id: f.id, folder }) }}>
                    <Icon name="file" size={15} color={active === f.id ? 'var(--accent)' : 'var(--muted)'} />
                    {ren && ren.id === f.id && ren.where === 'ex' ? renameInput() : <span className="fname">{f.name}</span>}
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      </aside>

      <section className="edmain">
        <div className="tabs">
          {tabs.map((id) => {
            const f = ws.find(id)
            if (!f) return null
            return (
              <div key={id} className={'tab' + (id === active ? ' active' : '')} onClick={() => ws.setActive(id)}
                onDoubleClick={() => startRename(id, 'tab')}>
                <Icon name="file" size={15} color={id === active ? 'var(--accent)' : 'var(--muted)'} />
                {ren && ren.id === id && ren.where === 'tab' ? renameInput('in-tab') : <span>{f.name}</span>}
                {dirty[id] && <i className="dot" />}
                <button className="x" onClick={(e) => { e.stopPropagation(); ws.closeTab(id) }}><Icon name="x" size={14} stroke={2.2} /></button>
              </div>
            )
          })}
          <button className="tab-add" title="New file" onClick={() => ws.addFile('Workspace')}><Icon name="plus" size={16} /></button>
        </div>

        <div className="toolbar">
          <button className={'btn attach' + (attached ? ' done' : waiting ? ' wait' : '')} disabled={waiting || attached} onClick={client.attach}>
            {waiting ? <><span className="spin" />Attaching...</> : attached ? <><Icon name="check" size={16} stroke={2.4} />Attached</> : <><Icon name="paperclip" size={16} />Attach</>}
          </button>
          <div className="seg">
            <button className={attached && cur ? 'exec' : ''} disabled={!attached || !cur} onClick={execute}><Icon name="play" size={14} />Execute</button>
            <button disabled={!cur} onClick={() => cur && ws.updateCode(cur.id, '')}><Icon name="trash" size={15} />Clear</button>
            <button onClick={() => fileInput.current && fileInput.current.click()}><Icon name="external" size={15} />Open</button>
            <button disabled={!cur} onClick={() => { if (cur) { ws.save(cur.id); pushLog(`Saved ${cur.name}`) } }}><Icon name="save" size={15} />Save</button>
          </div>
          <input ref={fileInput} type="file" accept=".lua,.luau,.txt" hidden onChange={onOpen} />
          <div className="spacer" />
          <button className="btn closec" onClick={client.detach}><Icon name="x" size={15} stroke={2.4} />Close Client</button>
        </div>

        {cur ? (
          <CodeArea key={cur.id} file={cur} caret={caret} onCaret={setCaret} onChange={(v) => ws.updateCode(cur.id, v)} />
        ) : (
          <div className="code-wrap empty muted">No file open. Pick one in the explorer or press + on a folder.</div>
        )}

        {term.open && (
          <div className="terminal">
            <div className="term-head">
              <span>TERMINAL</span>
              <span className="row gap8">
                <button className="link small" onClick={clearLog}>Clear</button>
                <button className="link small" onClick={() => term.setOpen(false)}><Icon name="chevD" size={14} /></button>
              </span>
            </div>
            <div className="term-body">
              {log.length === 0 && <div className="dim">{attached ? 'Ready. Press Execute to run the current script.' : 'Attach a client to enable Execute.'}</div>}
              {log.map((l, i) => <div key={i} className={l.kind}>{l.text}</div>)}
            </div>
          </div>
        )}
      </section>

      {menu && (
        <div className="menu" style={{ left: Math.min(menu.x, window.innerWidth - 440), top: Math.min(menu.y, window.innerHeight - 240) }} onClick={(e) => e.stopPropagation()}>
          <button onClick={() => { startRename(menu.id, 'ex'); setMenu(null) }}><Icon name="pencil" size={15} /><span>Rename</span><kbd>F2</kbd></button>
          <div className="has-sub">
            <button className="hot"><Icon name="move" size={15} /><span>Move to</span><Icon name="chevR" size={11} /></button>
            <div className="submenu">
              {folders.map((x) => (
                <button key={x} disabled={x === menu.folder} onClick={() => { ws.move(menu.id, x); setMenu(null) }}>
                  <Icon name={FOLDER_ICON[x] || 'folder'} size={15} color={x === 'Favourites' ? 'var(--warn)' : 'currentColor'} fill={x === 'Favourites' ? 'var(--warn)' : 'none'} />
                  <span>{x}</span>
                  {x === menu.folder && <Icon name="check" size={14} />}
                </button>
              ))}
            </div>
          </div>
          <button onClick={() => { ws.addToFavourites(menu.id); setMenu(null) }}><Icon name="star" size={15} /><span>Add to Favourites</span></button>
          <button onClick={() => { ws.duplicate(menu.id); setMenu(null) }}><Icon name="copy" size={15} /><span>Duplicate</span></button>
          <div className="sep" />
          <button className="red" onClick={() => { ws.remove(menu.id); setMenu(null) }}><Icon name="trash" size={15} /><span>Delete</span><kbd>Del</kbd></button>
        </div>
      )}
    </div>
  )
}
