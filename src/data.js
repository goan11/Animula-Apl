export const THEMES = {
  furina: {
    name: 'Furina', sub: 'Hydro blue · default',
    accent: '#4FA8FF', soft: '#9FD8FF', code: '#58BEFF',
    bg: '#0E1626', panel: '#15223A', editor: '#101B30', raised: '#1D2E4C', border: '#263A5E',
  },
  nahida: {
    name: 'Nahida', sub: 'Dendro green',
    accent: '#7BC96F', soft: '#C8E6A0', code: '#8FD97F',
    bg: '#0E1812', panel: '#14251B', editor: '#0F1D15', raised: '#1D3526', border: '#27492F',
  },
  hutao: {
    name: 'Hu Tao', sub: 'Pyro red',
    accent: '#E5533D', soft: '#FFB08A', code: '#FF7A5C',
    bg: '#190F11', panel: '#251519', editor: '#1D1114', raised: '#391D22', border: '#582A31',
  },
}

export function hexToHsl(hex) {
  const n = parseInt(hex.slice(1), 16)
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let h = 0, s = 0
  const l = (max + min) / 2
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h *= 60
  }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)]
}

export function customTheme(hex) {
  const [h, s] = hexToHsl(hex)
  const sat = Math.min(40, Math.max(18, s * 0.5))
  const mix = (p) => {
    const n = parseInt(hex.slice(1), 16)
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * p))
    return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('')
  }
  return {
    name: 'Custom', sub: 'Your color',
    accent: hex, soft: mix(0.5), code: mix(0.25),
    bg: `hsl(${h} ${sat}% 8%)`, panel: `hsl(${h} ${sat - 2}% 12%)`, editor: `hsl(${h} ${sat}% 10%)`,
    raised: `hsl(${h} ${sat - 4}% 18%)`, border: `hsl(${h} ${sat - 6}% 27%)`,
  }
}

export const ACCOUNTS = [
  { id: 'a1', name: 'BlueFox', handle: '@bluefox_92' },
  { id: 'a2', name: 'RedPanda', handle: '@redpanda_07' },
  { id: 'a3', name: 'NightOwl', handle: '@nightowl_31' },
  { id: 'a4', name: 'SkyRaven', handle: '@skyraven_18' },
  { id: 'a5', name: 'AmberCat', handle: '@ambercat_55' },
]

export const FOLDERS = ['Favourites', 'Workspace', 'Scripts', 'Auto-Execute']

let uid = 100
export const nid = () => 'f' + uid++

export const INITIAL_FILES = {
  Favourites: [
    { id: 'f1', name: 'hello.luau', code: 'local name = "ANIMULA"\nprint("Hello from " .. name)\n' },
  ],
  Workspace: [
    { id: 'f2', name: 'untitled.luau', code: 'local list = {3, 1, 2}\n\nprint(#list)\n' },
  ],
  Scripts: [
    {
      id: 'f3', name: 'utils.lua',
      code: '-- small helpers\nlocal M = {}\n\nfunction M.clamp(x, lo, hi)\n  return math.max(lo, math.min(hi, x))\nend\n\nfunction M.round(x, n)\n  local p = 10 ^ (n or 0)\n  return math.floor(x * p + 0.5) / p\nend\n\nreturn M\n',
    },
    {
      id: 'f4', name: 'camera.luau',
      code: 'local camera = workspace.CurrentCamera\nprint("FieldOfView:", camera.FieldOfView)\n',
    },
  ],
  'Auto-Execute': [
    { id: 'f5', name: 'autorun.lua', code: 'print("autorun ready")\n' },
  ],
}

export const HUB = [
  { id: 'h1', name: 'Universal Print', tag: 'BASIC', lang: 'Luau', desc: 'Prints a message to the output with a timestamp.', code: 'local t = os.date("%H:%M:%S")\nprint("[" .. t .. "] Universal print")\n' },
  { id: 'h2', name: 'Move Helper', tag: 'MOBILITY', lang: 'Lua', desc: 'Step helper that returns a scaled direction vector.', code: 'local function step(dir, size)\n  return dir * (size or 4)\nend\n\nprint(step(2))\n' },
  { id: 'h3', name: 'Camera Utility', tag: 'UTILITY', lang: 'Luau', desc: 'Reads the current camera field of view.', code: 'local camera = workspace.CurrentCamera\nprint("FOV:", camera.FieldOfView)\n' },
  { id: 'h4', name: 'Player Info', tag: 'INTEL', lang: 'Luau', desc: 'Lists the players currently in the server.', code: 'local Players = game:GetService("Players")\nfor _, p in ipairs(Players:GetPlayers()) do\n  print(p.Name)\nend\n' },
  { id: 'h5', name: 'Compatibility Check', tag: 'DIAG', lang: 'Lua', desc: 'Checks which common globals are available.', code: 'local names = {"game", "workspace", "task", "typeof"}\nfor _, n in ipairs(names) do\n  print(n, _G[n] ~= nil)\nend\n' },
  { id: 'h6', name: 'Hello World', tag: 'BASIC', lang: 'Lua', desc: 'The classic first script.', code: 'print("Hello, world!")\n' },
]

export const DEX = {
  id: 'game', name: 'DataModel', cls: 'DataModel', open: true,
  children: [
    {
      id: 'ws', name: 'Workspace', cls: 'Workspace', open: true,
      children: [
        { id: 'cam', name: 'Camera', cls: 'Camera', children: [] },
        { id: 'ter', name: 'Terrain', cls: 'Terrain', children: [] },
        { id: 'mod', name: 'Model', cls: 'Model', parent: 'Workspace', children: [{ id: 'part', name: 'Part', cls: 'Part', children: [] }] },
      ],
    },
    { id: 'pl', name: 'Players', cls: 'Players', children: [] },
    { id: 'li', name: 'Lighting', cls: 'Lighting', children: [] },
    { id: 'rs', name: 'ReplicatedStorage', cls: 'ReplicatedStorage', children: [] },
    { id: 'sg', name: 'StarterGui', cls: 'StarterGui', children: [] },
  ],
}

export const LIBS = {
  table: [
    { n: 'clear', t: 'LUAU', sig: 'clear(t)', d: 'Removes every entry from the table.' },
    { n: 'clone', t: 'LUAU', sig: 'clone(t) -> table', d: 'Returns a shallow copy of the table.' },
    { n: 'concat', t: 'LUA', sig: 'concat(t, sep?, i?, j?) -> string', d: 'Joins the array part into one string.' },
    { n: 'find', t: 'LUAU', sig: 'find(t, value, init?) -> number?', d: 'Index of the first match, or nil when not found.' },
    { n: 'freeze', t: 'LUAU', sig: 'freeze(t) -> table', d: 'Makes the table read-only.' },
    { n: 'insert', t: 'LUA', sig: 'insert(t, pos?, value)', d: 'Inserts a value into the array part.' },
    { n: 'remove', t: 'LUA', sig: 'remove(t, pos?) -> any', d: 'Removes and returns the value at pos.' },
    { n: 'sort', t: 'LUA', sig: 'sort(t, comp?)', d: 'Sorts the array part in place.' },
    { n: 'unpack', t: 'LUA', sig: 'unpack(t, i?, j?) -> ...', d: 'Returns the values from i to j.' },
  ],
  string: [
    { n: 'find', t: 'LUA', sig: 'find(s, pattern, init?, plain?) -> number?', d: 'Position of the first pattern match.' },
    { n: 'format', t: 'LUA', sig: 'format(fmt, ...) -> string', d: 'Formats values into a string.' },
    { n: 'gsub', t: 'LUA', sig: 'gsub(s, pattern, repl, n?) -> string, number', d: 'Replaces pattern matches.' },
    { n: 'len', t: 'LUA', sig: 'len(s) -> number', d: 'Length of the string.' },
    { n: 'split', t: 'LUAU', sig: 'split(s, sep?) -> {string}', d: 'Splits a string into a table.' },
    { n: 'sub', t: 'LUA', sig: 'sub(s, i, j?) -> string', d: 'Substring from i to j.' },
  ],
  math: [
    { n: 'abs', t: 'LUA', sig: 'abs(x) -> number', d: 'Absolute value.' },
    { n: 'clamp', t: 'LUAU', sig: 'clamp(x, min, max) -> number', d: 'Limits x between min and max.' },
    { n: 'floor', t: 'LUA', sig: 'floor(x) -> number', d: 'Rounds down.' },
    { n: 'max', t: 'LUA', sig: 'max(x, ...) -> number', d: 'Largest argument.' },
    { n: 'min', t: 'LUA', sig: 'min(x, ...) -> number', d: 'Smallest argument.' },
    { n: 'random', t: 'LUA', sig: 'random(m?, n?) -> number', d: 'Pseudo-random number.' },
    { n: 'round', t: 'LUAU', sig: 'round(x) -> number', d: 'Rounds to the nearest integer.' },
  ],
}
