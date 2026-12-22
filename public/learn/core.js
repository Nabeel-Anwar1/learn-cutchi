// Which words are ready, what to ask next, and when to bring a word back. No page code here, so it can be tested.
import { WORDS } from '../words.js'
import { TOPICS, STARTERS } from './plan.js'
export const norm = s => String(s ?? '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim()
export const shuffle = (a, rnd = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

/* One entry per word, with every approved voice for it. */
export function buildBank(approved) {
  const bank = {}
  for (const r of approved) {
    if (!r?.word || !r.cutchi || !r.en) continue
    const w = WORDS.find(x => x.id === r.word)
    const b = bank[r.word] ||= { id: r.word, en: w?.en || r.en, hint: w?.hint || '', voices: [] }
    b.voices.push({ text: r.cutchi, audio: r.audio || '', note: r.note || '' })
  }
  for (const b of Object.values(bank)) b.voices.sort((x, y) => !!y.audio - !!x.audio)
  for (const id in STARTERS) if (!bank[id]) { const w = WORDS.find(x => x.id === id); bank[id] = { id, en: w.en, hint: w.hint, voices: [{ text: STARTERS[id], audio: '', note: '' }] } }
  const twice = {}; for (const b of Object.values(bank)) twice[b.en] = (twice[b.en] || 0) + 1
  for (const b of Object.values(bank)) { b.text = b.voices[0].text; b.label = twice[b.en] > 1 && b.hint ? `${b.en} (${b.hint.toLowerCase()})` : b.en }
  return bank
}
export function buildTopics(bank) {
  const own = Object.keys(bank).filter(id => id.startsWith('own-')).sort()
  const all = own.length ? [...TOPICS, { id: 'more', name: 'More from the family', art: ['steps', '#7a1f5c', '#ffb81f', '#ffffff'], words: own }] : TOPICS
  return all.map(t => ({ ...t, ready: t.words.filter(id => bank[id]) }))
}

/* Wrong choices never share a meaning or a spelling with the right one. */
export function choices(bank, id, n = 4, near = []) {
  const w = bank[id], used = new Set([w.en]), said = new Set(w.voices.map(v => norm(v.text))), out = []
  const pool = [...shuffle(near.filter(x => bank[x])), ...shuffle(Object.keys(bank))]
  for (const x of pool) {
    const o = bank[x]; if (out.length >= n - 1) break
    if (x === id || used.has(o.en) || o.voices.some(v => said.has(norm(v.text)))) continue
    used.add(o.en); o.voices.forEach(v => said.add(norm(v.text))); out.push(x)
  }
  return shuffle([id, ...out])
}

/* Bring a word back after 1, 3, 7, 16 and 35 days. A slip sends it back to tomorrow. */
export const GAPS = [0, 1, 3, 7, 16, 35]
export const today = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5)
export function mark(prog, id, right, day = today()) {
  const p = prog[id] || { box: 0, due: day }
  const box = right ? Math.min(GAPS.length - 1, p.box + 1) : 1
  prog[id] = { box, due: day + GAPS[box] }
}
export const due = (prog, bank, day = today()) => Object.keys(prog).filter(id => bank[id] && prog[id].due <= day).sort((a, b) => prog[a].due - prog[b].due || prog[a].box - prog[b].box)

/* A lesson: meet a word, use it soon after, then mix them all up. */
export function lesson(bank, ids, chats = []) {
  const s = [], ask = (id, i) => ({ kind: bank[id].voices[0].audio && i % 2 === 0 ? 'hear' : i % 3 === 1 ? 'read' : 'pick', id })
  ids.forEach((id, i) => { s.push({ kind: 'meet', id }); if (i) s.push(ask(ids[i - 1], i - 1)) })
  s.push(ask(ids.at(-1), ids.length - 1))
  if (new Set(ids.map(id => bank[id].en)).size >= 3) s.push({ kind: 'match', ids })
  shuffle(ids).forEach((id, i) => s.push({ kind: bank[id].voices[0].audio && i % 2 ? 'hear' : 'pick', id }))
  const spoken = ids.filter(id => bank[id].voices[0].audio); for (const id of shuffle(spoken).slice(0, 2)) s.push({ kind: 'speak', id })
  for (const [a, b] of chats) if (ids.includes(b) && bank[a]) s.push({ kind: 'chat', id: b, from: a })
  return s
}
export const practice = (bank, ids) => {
  const s = shuffle(ids).map((id, i) => ({ kind: bank[id].voices[0].audio && i % 2 === 0 ? 'hear' : i % 4 === 1 ? 'read' : 'pick', id, test: true }))
  const spoken = ids.filter(id => bank[id].voices[0].audio); if (spoken.length) s.push({ kind: 'speak', id: shuffle(spoken)[0] })
  return s
}
