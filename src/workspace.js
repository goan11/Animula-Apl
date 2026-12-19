import { useCallback, useState } from 'react'
import { INITIAL_FILES, nid } from './data.js'

export function useWorkspace() {
  const [files, setFiles] = useState(INITIAL_FILES)
  const [tabs, setTabs] = useState(['f1', 'f2'])
  const [active, setActive] = useState('f1')
  const [dirty, setDirty] = useState({})

  const find = useCallback(
    (id) => {
      for (const folder of Object.keys(files)) {
        const f = files[folder].find((x) => x.id === id)
        if (f) return { ...f, folder }
      }
      return null
    },
    [files]
  )

  const mapFiles = (fn) =>
    setFiles((cur) => {
      const next = {}
      for (const k of Object.keys(cur)) next[k] = fn(cur[k], k)
      return next
    })

  const openFile = (id) => {
    setTabs((t) => (t.includes(id) ? t : [...t, id]))
    setActive(id)
  }

  const closeTab = (id) => {
    setTabs((t) => {
      const i = t.indexOf(id)
      const next = t.filter((x) => x !== id)
      if (active === id) setActive(next[Math.max(0, i - 1)] || null)
      return next
    })
  }

  const updateCode = (id, code) => {
    mapFiles((list) => list.map((f) => (f.id === id ? { ...f, code } : f)))
    setDirty((d) => ({ ...d, [id]: true }))
  }

  const save = (id) => setDirty((d) => ({ ...d, [id]: false }))

  const rename = (id, name) => {
    const clean = name.trim()
    if (!clean) return
    mapFiles((list) => list.map((f) => (f.id === id ? { ...f, name: clean } : f)))
  }

  const move = (id, to) => {
    const f = find(id)
    if (!f || f.folder === to) return
    setFiles((cur) => {
      const next = {}
      for (const k of Object.keys(cur)) next[k] = cur[k].filter((x) => x.id !== id)
      next[to] = [...next[to], { id: f.id, name: f.name, code: f.code, when: f.when }]
      return next
    })
  }

  const remove = (id) => {
    mapFiles((list) => list.filter((f) => f.id !== id))
    closeTab(id)
  }

  const duplicate = (id) => {
    const f = find(id)
    if (!f) return
    const dot = f.name.lastIndexOf('.')
    const name = dot > 0 ? f.name.slice(0, dot) + ' copy' + f.name.slice(dot) : f.name + ' copy'
    const copy = { id: nid(), name, code: f.code, when: 'Edited today' }
    setFiles((cur) => ({ ...cur, [f.folder]: [...cur[f.folder], copy] }))
    openFile(copy.id)
  }

  const addToFavourites = (id) => {
    const f = find(id)
    if (!f || f.folder === 'Favourites') return
    if (files.Favourites.some((x) => x.name === f.name)) return
    setFiles((cur) => ({ ...cur, Favourites: [...cur.Favourites, { id: nid(), name: f.name, code: f.code, when: f.when }] }))
  }

  const addFile = (folder = 'Workspace', name, code = '') => {
    const id = nid()
    setFiles((cur) => {
      let n = name
      if (!n) {
        const taken = new Set(Object.values(cur).flat().map((x) => x.name))
        let i = 1
        n = 'script1.luau'
        while (taken.has(n)) n = 'script' + ++i + '.luau'
      }
      return { ...cur, [folder]: [...cur[folder], { id, name: n, code, when: 'Edited today' }] }
    })
    setTabs((t) => [...t, id])
    setActive(id)
    return id
  }

  const addFolder = () => {
    setFiles((cur) => {
      let i = 1
      let n = 'New folder'
      while (cur[n]) n = 'New folder ' + ++i
      return { ...cur, [n]: [] }
    })
  }

  const total = Object.values(files).reduce((n, l) => n + l.length, 0)

  return {
    files, tabs, active, dirty, total,
    find, openFile, closeTab, setActive, updateCode, save, rename, move, remove, duplicate, addToFavourites, addFile, addFolder,
  }
}
