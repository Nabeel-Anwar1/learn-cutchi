// Checks the course plan and the teaching logic: node test/plan.mjs
import { WORDS } from '../public/words.js'
import { TOPICS, CHATS, cloth } from '../public/learn/plan.js'
import * as C from '../public/learn/core.js'
let bad = 0
const ok = (n, got, want = true) => { const y = JSON.stringify(got) === JSON.stringify(want); if (!y) bad++; console.log(y ? 'ok ' : 'BAD', n, y ? '' : `got ${JSON.stringify(got)} want ${JSON.stringify(want)}`) }
const placed = TOPICS.flatMap(t => t.words)
ok('every word is in one topic', [...placed].sort(), WORDS.map(w => w.id).sort())
ok('every pattern draws', TOPICS.every(t => cloth(t.art).includes('svg') && !cloth(t.art).includes('undefined')))
const empty = C.buildBank([])
ok('starter words only, before any recordings', Object.keys(empty).length, 8)
const full = C.buildBank(WORDS.map(w => ({ word: w.id, en: w.en, cutchi: 'x' + w.id, audio: '/a' })).concat([{ word: 'door', en: 'Door', cutchi: 'other door', audio: '' }, { word: 'own-1', en: 'Naughty', cutchi: 'zz', audio: '' }]))
ok('a recording replaces the starter word', full.door.voices.map(v => v.text), ['xdoor', 'other door'])
ok('same English is told apart', full['grandmother-m'].label, "Grandmother (your mother's mother)")
ok('added words get their own topic', C.buildTopics(full).at(-1).ready, ['own-1'])
let clash = 0
for (let i = 0; i < 40; i++) for (const id in full) { const c = C.choices(full, id); if (c.length !== 4 || !c.includes(id) || new Set(c.map(x => full[x].en)).size !== 4) clash++ }
ok('choices never clash', clash, 0)
const same = C.buildBank([{ word: 'yes', en: 'Yes', cutchi: 'Ha!' }, { word: 'now', en: 'Now', cutchi: 'ha' }])
ok('two meanings with one spelling are never offered together', Array.from({ length: 60 }, () => C.choices(same, 'yes')).some(c => c.includes('now')), false)
const p = {}; C.mark(p, 'door', true, 100); ok('first right answer comes back tomorrow', p.door, { box: 1, due: 101 })
C.mark(p, 'door', true, 101); C.mark(p, 'door', true, 104); ok('then after a week', p.door, { box: 3, due: 111 })
C.mark(p, 'door', false, 111); ok('a slip goes back to tomorrow', p.door, { box: 1, due: 112 })
ok('due list', [C.due(p, full, 111), C.due(p, full, 112)], [[], ['door']])
const l = C.lesson(full, ['hello', 'reply-hello', 'how-are-you', 'im-fine'], CHATS)
ok('every word is met before it is asked', l.every((s, i) => s.kind === 'meet' || s.kind === 'match' || l.slice(0, i).some(x => x.kind === 'meet' && x.id === s.id)))
ok('greetings end in a short chat', l.filter(s => s.kind === 'chat').map(s => s.id), ['reply-hello', 'im-fine'])
ok('no listening questions without a recording', C.lesson(empty, ['door', 'window', 'hat']).some(s => s.kind === 'hear' || s.kind === 'speak'), false)
ok('two words to say in each lesson, one in practice', [l, C.practice(full, ['hello', 'door'])].map(x => x.filter(s => s.kind === 'speak').length), [2, 1])
console.log(bad ? `${bad} failed` : 'All passed'); process.exit(bad ? 1 : 0)
