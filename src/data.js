export const ACCOUNTS = [
  { id: 'a1', name: 'BlueFox', handle: '@bluefox_92' },
  { id: 'a2', name: 'RedPanda', handle: '@redpanda_07' },
  { id: 'a3', name: 'NightOwl', handle: '@nightowl_31' },
  { id: 'a4', name: 'SkyRaven', handle: '@skyraven_18' },
  { id: 'a5', name: 'AmberCat', handle: '@ambercat_55' },
]

export const FOLDER_ICON = { Favourites: 'star', Workspace: 'folder', Scripts: 'folder', 'Auto-Execute': 'bolt' }

let uid = 100
export const nid = () => 'f' + uid++

export const INITIAL_FILES = {
  Favourites: [],
  Workspace: [
    { id: 'f1', name: 'untitled.luau', code: "print('workspace ready')", when: 'Edited today' },
    { id: 'f2', name: 'hello.luau', code: 'local name = "world"\nprint("hello " .. name)\n', when: 'Edited today' },
    {
      id: 'f3', name: 'utils.lua', when: 'Yesterday',
      code: '-- small helpers\nlocal M = {}\n\nfunction M.clamp(x, lo, hi)\n  return math.max(lo, math.min(hi, x))\nend\n\nreturn M\n',
    },
  ],
  Scripts: [],
  'Auto-Execute': [],
}

export const HUB = [
  { id: 'h1', name: 'Universal Print', tag: 'BASIC', lang: 'Luau', desc: 'Print a message to the output panel.', code: 'local t = os.date("%H:%M:%S")\nprint("[" .. t .. "] Universal print")\n' },
  { id: 'h2', name: 'Move Helper', tag: 'MOBILITY', lang: 'Lua', desc: 'Snippet slot for movement experiments.', code: 'local function step(dir, size)\n  return dir * (size or 4)\nend\n\nprint(step(2))\n' },
  { id: 'h3', name: 'Camera Utility', tag: 'UTILITY', lang: 'Luau', desc: 'Snippet slot for camera view settings.', code: 'local camera = workspace.CurrentCamera\nprint("FOV:", camera.FieldOfView)\n' },
  { id: 'h4', name: 'Player Info', tag: 'INTEL', lang: 'Luau', desc: 'Show basic session and player details.', code: 'local Players = game:GetService("Players")\nfor _, p in ipairs(Players:GetPlayers()) do\n  print(p.Name)\nend\n' },
  { id: 'h5', name: 'Compatibility Check', tag: 'DIAG', lang: 'Lua', desc: 'List which environment functions exist.', code: 'local names = {"game", "workspace", "task", "typeof"}\nfor _, n in ipairs(names) do\n  print(n, _G[n] ~= nil)\nend\n' },
  { id: 'h6', name: 'Hello World', tag: 'BASIC', lang: 'Lua', desc: 'The smallest script to try the editor.', code: 'print("Hello, world!")\n' },
]

export const TAG_COLOR = { BASIC: 'blue', MOBILITY: 'blue', UTILITY: 'green', INTEL: 'yellow', DIAG: 'red' }

const n = (id, name, children = []) => ({ id, name, children })
export const DEX = n('game', 'DataModel', [
  n('ws', 'Workspace', [n('cam', 'Camera', [n('cp', 'CameraSubject')]), n('ter', 'Terrain', [n('tw', 'Water')]), n('mod', 'Model', [n('part', 'Part')])]),
  n('pl', 'Players', [n('plr', 'BlueFox')]),
  n('li', 'Lighting', [n('atm', 'Atmosphere'), n('sky', 'Sky')]),
  n('rs', 'ReplicatedStorage', [n('rem', 'Remotes')]),
  n('sg', 'StarterGui', [n('sgu', 'ScreenGui')]),
])

export const LIBS = {
  table: [
    { n: 'clear', t: 'LUAU', sig: 'clear(t)', ret: '', d: 'Removes every entry from the table.' },
    { n: 'clone', t: 'LUAU', sig: 'clone(t)', ret: 'table', d: 'Returns a shallow copy of the table.' },
    { n: 'concat', t: 'LUA', sig: 'concat(t, sep?, i?, j?)', ret: 'string', d: 'Joins the array part into one string.' },
    { n: 'find', t: 'LUAU', sig: 'find(t, value, init?)', ret: 'number?', d: 'Index of the first match, or nil when not found.' },
    { n: 'freeze', t: 'LUAU', sig: 'freeze(t)', ret: 'table', d: 'Makes the table read-only.' },
    { n: 'insert', t: 'LUA', sig: 'insert(t, pos?, value)', ret: '', d: 'Inserts a value into the array part.' },
    { n: 'remove', t: 'LUA', sig: 'remove(t, pos?)', ret: 'any', d: 'Removes and returns the value at pos.' },
    { n: 'sort', t: 'LUA', sig: 'sort(t, comp?)', ret: '', d: 'Sorts the array part in place.' },
    { n: 'unpack', t: 'LUA', sig: 'unpack(t, i?, j?)', ret: '...', d: 'Returns the values from i to j.' },
  ],
  string: [
    { n: 'find', t: 'LUA', sig: 'find(s, pattern, init?, plain?)', ret: 'number?', d: 'Position of the first pattern match.' },
    { n: 'format', t: 'LUA', sig: 'format(fmt, ...)', ret: 'string', d: 'Formats values into a string.' },
    { n: 'gsub', t: 'LUA', sig: 'gsub(s, pattern, repl, n?)', ret: 'string, number', d: 'Replaces pattern matches.' },
    { n: 'len', t: 'LUA', sig: 'len(s)', ret: 'number', d: 'Length of the string.' },
    { n: 'split', t: 'LUAU', sig: 'split(s, sep?)', ret: '{string}', d: 'Splits a string into a table.' },
    { n: 'sub', t: 'LUA', sig: 'sub(s, i, j?)', ret: 'string', d: 'Substring from i to j.' },
  ],
  math: [
    { n: 'abs', t: 'LUA', sig: 'abs(x)', ret: 'number', d: 'Absolute value.' },
    { n: 'clamp', t: 'LUAU', sig: 'clamp(x, min, max)', ret: 'number', d: 'Limits x between min and max.' },
    { n: 'floor', t: 'LUA', sig: 'floor(x)', ret: 'number', d: 'Rounds down.' },
    { n: 'max', t: 'LUA', sig: 'max(x, ...)', ret: 'number', d: 'Largest argument.' },
    { n: 'min', t: 'LUA', sig: 'min(x, ...)', ret: 'number', d: 'Smallest argument.' },
    { n: 'random', t: 'LUA', sig: 'random(m?, n?)', ret: 'number', d: 'Pseudo-random number.' },
    { n: 'round', t: 'LUAU', sig: 'round(x)', ret: 'number', d: 'Rounds to the nearest integer.' },
  ],
}
