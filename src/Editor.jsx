import React, { useEffect, useMemo, useRef, useState } from 'react'
import { FOLDERS, LIBS } from './data.js'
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

function langOf(name) {
  return name && name.endsWith('.lua') ? 'Lua' : 'Luau'
}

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

function Suggest({ sug }) {
  const sel = sug.items[sug.idx]
  return (
    <div className="sugpos" style={{ top: 8 + (sug.ln + 1) * 20 + 2, left: `calc(12px + ${sug.col}ch)` }}>
      <div className="suggest">
        <div className="sug-main">
          <ul>
            {sug.items.map((it, i) => (
              <li key={it.n} className={i === sug.idx ? 'sel' : ''}>
                <span className="sug-ico">ƒ</span>
                <span className="sug-name">{it.n}</span>
                <span className={'tag ' + it.t.toLowerCase()}>{it.t}</span>
              </li>
            ))}
          </ul>
          <div className="sug-detail">
            <div className="sug-sig">{sug.lib}.{sel.sig}</div>
            <div className="muted small">{sel.d}</div>
          </div>
        </div>
        <div className="sug-legend">
          <span><b className="tag lua">LUA</b> Lua and Luau</span>
          <span><b className="tag luau">LUAU</b> Luau only</span>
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
    const caretPos = sug.start + item.n.length
    onChange(next)
    setSug(null)
    requestAnimationFrame(() => {
      if (ta.current) {
        ta.current.focus()
        ta.current.setSelectionRange(caretPos, caretPos)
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
    <div className="code">
      <div className="code-scroll">
        <div className="gutter">
          {lines.map((_, i) => (
            <div key={i} className={i + 1 === caret.ln ? 'cur' : ''}>{i + 1}</div>
          ))}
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
  )
}

export default function Editor({ ws, client, log, pushLog, clearLog }) {
  const { files, tabs, active, dirty } = ws
  const [collapsed, setCollapsed] = useState({})
  const [selId, setSelId] = useState(null)
  const [renId, setRenId] = useState(null)
  const [renVal, setRenVal] = useState('')
  const [menu, setMenu] = useState(null)
  const [over, setOver] = useState(null)
  const [caret, setCaret] = useState({ ln: 1, col: 1 })
  const fileInput = useRef(null)

  const cur = active ? ws.find(active) : null

  useEffect(() => {
    const close = () => setMenu(null)
    window.addEventListener('click', close)
    return () => window.removeEventListener('click', close)
  }, [])

  const startRename = (id) => {
    const f = ws.find(id)
    if (!f) return
    setRenId(id)
    setRenVal(f.name)
  }
  const commitRename = () => {
    if (renId) ws.rename(renId, renVal)
    setRenId(null)
  }

  const RenameInput = () => (
    <input
      className="ren"
      autoFocus
      value={renVal}
      onFocus={(e) => e.target.select()}
      onChange={(e) => setRenVal(e.target.value)}
      onBlur={commitRename}
      onKeyDown={(e) => {
        if (e.key === 'Enter') commitRename()
        if (e.key === 'Escape') setRenId(null)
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

  return (
    <div className="editor">
      <aside className="explorer">
        <div className="panel-title">EXPLORER</div>
        {FOLDERS.map((folder) => (
          <div key={folder} className={'folder' + (over === folder ? ' over' : '')}
            onDragOver={(e) => { e.preventDefault(); setOver(folder) }}
            onDragLeave={() => setOver(null)}
            onDrop={(e) => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData('text/plain'); if (id) ws.move(id, folder) }}>
            <div className="folder-head" onClick={() => setCollapsed({ ...collapsed, [folder]: !collapsed[folder] })}>
              <Icon name={collapsed[folder] ? 'chevR' : 'chevD'} size={14} />
              <Icon name={folder === 'Favourites' ? 'star' : 'folder'} size={15} color="var(--soft)" />
              <span className="fname">{folder}</span>
              <button className="plus" title={'New file in ' + folder} onClick={(e) => { e.stopPropagation(); ws.addFile(folder) }}>
                <Icon name="plus" size={12} stroke={1.8} color="#FFFFFF" />
              </button>
            </div>
            {!collapsed[folder] && files[folder].map((f) => (
              <div key={f.id} tabIndex={0}
                className={'file' + (active === f.id ? ' active' : '') + (selId === f.id ? ' sel' : '')}
                draggable
                onDragStart={(e) => e.dataTransfer.setData('text/plain', f.id)}
                onClick={() => { setSelId(f.id); ws.openFile(f.id) }}
                onKeyDown={(e) => { if (e.key === 'F2') startRename(f.id); if (e.key === 'Delete') ws.remove(f.id) }}
                onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); setSelId(f.id); setMenu({ x: e.clientX, y: e.clientY, id: f.id, folder }) }}>
                <Icon name="file" size={14} color="var(--muted)" />
                {renId === f.id ? RenameInput() : <span className="fname">{f.name}</span>}
              </div>
            ))}
          </div>
        ))}
      </aside>

      <section className="edmain">
        <div className="tabs">
          {tabs.map((id) => {
            const f = ws.find(id)
            if (!f) return null
            return (
              <div key={id} className={'tab' + (id === active ? ' active' : '')} onClick={() => ws.setActive(id)}
                onDoubleClick={() => startRename(id)}>
                {renId === id ? RenameInput() : <span>{f.name}</span>}
                {dirty[id] && <i className="dot" />}
                <button className="x" onClick={(e) => { e.stopPropagation(); ws.closeTab(id) }}><Icon name="x" size={12} /></button>
              </div>
            )
          })}
        </div>

        <div className="toolbar">
          <button className={'btn attach' + (attached ? ' done' : '')} disabled={waiting || attached} onClick={client.attach}>
            {waiting ? <><span className="spin" />Attaching…</> : attached ? <><Icon name="check" size={14} />Attached</> : <><Icon name="link" size={14} />Attach</>}
          </button>
          <div className="seg">
            <button disabled={!attached || !cur} onClick={execute}><Icon name="play" size={13} />Execute</button>
            <button disabled={!cur} onClick={() => cur && ws.updateCode(cur.id, '')}>Clear</button>
            <button onClick={() => fileInput.current && fileInput.current.click()}><Icon name="folderOpen" size={14} />Open</button>
            <button disabled={!cur} onClick={() => { if (cur) { ws.save(cur.id); pushLog(`Saved ${cur.name}`) } }}><Icon name="save" size={14} />Save</button>
          </div>
          <input ref={fileInput} type="file" accept=".lua,.luau,.txt" hidden onChange={onOpen} />
          <div className="spacer" />
          {attached && <div className="chip"><i className="dot ok" />{client.info.name} · PID {client.info.pid}</div>}
          <button className="btn danger" disabled={!attached && !waiting} onClick={client.detach}>Close Client</button>
        </div>

        {cur ? (
          <CodeArea key={cur.id} file={cur} caret={caret} onCaret={setCaret} onChange={(v) => ws.updateCode(cur.id, v)} />
        ) : (
          <div className="code empty muted">No file open. Pick one in the explorer or press + on a folder.</div>
        )}

        <div className="output">
          <div className="out-head">
            <span>OUTPUT</span>
            <button className="link small" onClick={clearLog}>Clear</button>
          </div>
          <div className="out-body">
            {log.length === 0 && <div className="dim">{attached ? 'Ready. Press Execute to run the current script.' : 'Attach a client to enable Execute.'}</div>}
            {log.map((l, i) => <div key={i} className={l.kind}>{l.text}</div>)}
          </div>
        </div>

        <div className="status">
          <span>Ln {caret.ln}, Col {caret.col} · {langOf(cur && cur.name)}</span>
          <span className="spacer" />
          <span>{cur ? (dirty[cur.id] ? 'Unsaved changes' : 'Saved') : ''}</span>
        </div>
      </section>

      {menu && (
        <div className="menu" style={{ left: menu.x, top: menu.y }} onClick={(e) => e.stopPropagation()}>
          <button onClick={() => { startRename(menu.id); setMenu(null) }}><span>Rename</span><kbd>F2</kbd></button>
          <div className="has-sub">
            <button><span>Move to</span><Icon name="chevR" size={12} /></button>
            <div className="submenu">
              {FOLDERS.filter((x) => x !== menu.folder).map((x) => (
                <button key={x} onClick={() => { ws.move(menu.id, x); setMenu(null) }}>{x}</button>
              ))}
            </div>
          </div>
          <button onClick={() => { ws.addToFavourites(menu.id); setMenu(null) }}><span>Add to Favourites</span></button>
          <button onClick={() => { ws.duplicate(menu.id); setMenu(null) }}><span>Duplicate</span></button>
          <div className="sep" />
          <button className="red" onClick={() => { ws.remove(menu.id); setMenu(null) }}><span>Delete</span><kbd>Del</kbd></button>
        </div>
      )}
    </div>
  )
}
