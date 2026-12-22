import { TOPICS, CHATS, cloth } from './plan.js'
import { buildBank, buildTopics, choices, shuffle, mark, due, lesson, practice, norm, today } from './core.js'
const app = document.querySelector('#app'), live = document.querySelector('#live')
const $ = (s, r = app) => r.querySelector(s), $$ = (s, r = app) => [...r.querySelectorAll(s)]
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';')
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} } }
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>'
const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15a4 4 0 0 0 4-4V6a4 4 0 0 0-8 0v5a4 4 0 0 0 4 4zm7-4a7 7 0 0 1-6 6.9V21h-2v-3.1A7 7 0 0 1 5 11h2a5 5 0 0 0 10 0z"/></svg>'
const art = a => `--art:${cloth(a).replace(/"/g, '&quot;')}`
const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`

/* Progress is kept on this phone or computer only. */
let prog = store.get('cutchi-progress', {}), bank = {}, topics = []
const saveProg = () => store.set('cutchi-progress', prog)
const known = t => t.ready.filter(id => prog[id]).length

/* ---------- Sound ---------- */
const player = new Audio(); let ended = null
player.onended = () => { const f = ended; ended = null; f?.() }
function play(src, then, speed = 1) { if (!src) return then?.(); ended = then || null; player.src = src; player.defaultPlaybackRate = player.playbackRate = speed; player.play().catch(() => {}) }
const SLOW = .6
let turn = 0
const voice = id => { const v = bank[id].voices.filter(v => v.audio); return v.length ? v[turn++ % v.length] : bank[id].voices[0] }
const disc = (id, big = '') => { const has = bank[id].voices.some(v => v.audio); return `<button class="disc ${big}" data-say="${esc(id)}" ${has ? '' : 'disabled'} aria-label="${has ? 'Hear' : 'No recording yet for'} ${esc(bank[id].text)}">${PLAY}</button>` }
app.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b && !b.disabled) play(voice(b.dataset.say).audio) })

/* ---------- Pages ---------- */
function home() {
  const d = due(prog, bank), started = Object.keys(prog).some(id => bank[id])
  const next = topics.find(t => t.ready.length > known(t)), recorded = Object.values(bank).some(b => b.voices[0].audio)
  const go = d.length ? `<a class="btn gold" href="#practise">Practise ${many(d.length, 'word')}</a>` : next ? `<a class="btn gold" href="#learn-${next.id}">${started ? 'Carry on with' : 'Start with'} “${esc(next.name)}”</a>` : `<a class="btn gold" href="#race">Race the clock</a>`
  const line = d.length ? "These are ready to come back. A quick go now makes them stick." : started && !next ? "You've learned every word that's ready. New ones appear here as the family records them." : "The Cutchi spoken in East African families, taught with everyday words."
  app.innerHTML = `<section class="hero art" style="${art((next || TOPICS[0]).art)}"><div><h1>${started ? 'Welcome back' : 'Learn Cutchi the way family says it'}</h1><p>${line}</p>${go}</div></section>
  <div class="page">${recorded ? '' : '<p><b>The recordings are on their way.</b> For now there are a few written words to try. Each topic fills up as family members record it.</p>'}<h2>Topics</h2><ul class="cloths">${[...topics].sort((a, b) => !!b.ready.length - !!a.ready.length).map(t => { const k = known(t), n = t.ready.length; return `<li><a href="#topic-${t.id}" class="${n ? '' : 'wait'}"><div class="art" style="${art(t.art)}"></div><div class="strip"><b>${esc(t.name)}</b><span>${n ? k === n ? `All ${many(n, 'word')} learned` : k ? `${k} of ${n} words learned` : `${many(n, 'word')} to learn` : 'Waiting for recordings'}</span><div class="meter"><i style="width:${n ? k / n * 100 : 0}%"></i></div></div></a></li>` }).join('')}</ul></div>`
}
const wordRow = id => { const w = bank[id], more = [...new Set(w.voices.map(v => v.text))].slice(1), notes = [...new Set(w.voices.map(v => v.note).filter(Boolean))]
  return `<li>${disc(id)}<span><strong>${esc(w.text)}</strong><span>${esc(w.label)}</span>${more.length ? `<small>Also said: ${more.map(esc).join(', ')}</small>` : ''}${notes.map(n => `<small>${esc(n)}</small>`).join('')}</span><span class="side">${prog[id] ? '<em>Learned</em>' : ''}${w.voices.some(v => v.audio) ? `<a class="say" href="#say-${esc(id)}" aria-label="Practise saying ${esc(w.text)}">${MIC}</a>` : ''}</span></li>` }
function topicPage(id) {
  const t = topics.find(t => t.id === id); if (!t) return home()
  const n = t.ready.length, k = known(t), wait = t.words.length - n
  app.innerHTML = `<div class="page"><div class="head art" style="${art(t.art)}"><h1>${esc(t.name)}</h1></div>
  ${n ? `<div class="rowb">${k < n ? `<a class="btn main" href="#learn-${t.id}">Learn ${many(lot(t).length, 'new word')}</a>` : ''}${k ? `<a class="btn" href="#again-${t.id}">Practise this topic</a>` : ''}</div>` : ''}
  <ul class="ws">${t.ready.map(wordRow).join('')}</ul>${wait ? `<p>${n ? `${many(wait, 'more word')} will appear` : `The ${many(wait, 'word')} in this topic will appear`} here once the family has recorded ${wait === 1 ? 'it' : 'them'}.</p>` : ''}</div>`
}
function wordsPage() {
  const list = Object.keys(bank).sort((a, b) => bank[a].en.localeCompare(bank[b].en))
  app.innerHTML = `<div class="page"><h1>Every word so far</h1><div class="find"><label for="q">Search in English or Cutchi</label><input type="text" id="q" autocomplete="off" autocapitalize="off"></div><ul class="ws"></ul></div>`
  const show = () => { const q = norm($('#q').value), l = list.filter(id => !q || norm(bank[id].label).includes(q) || bank[id].voices.some(v => norm(v.text).includes(q))); $('.ws').innerHTML = l.map(wordRow).join('') || '<li style="display:block">No match. That word may not have been recorded yet.</li>' }
  $('#q').oninput = show; show()
}
function lot(t) { const l = t.ready.filter(id => !prog[id]); return l.length > 6 ? l.slice(0, 5) : l.length > 5 ? l.slice(0, 3) : l }

/* ---------- Lessons ---------- */
let run = null
function begin(steps, look, back, title, single = false) { run = { single, steps, i: 0, look, back, title, total: steps.length, slip: new Set(), ids: [...new Set(steps.flatMap(s => s.ids || s.id))] }; document.body.classList.add('busy'); step() }
function frame(body, foot = '') {
  app.innerHTML = `<div class="stage art" style="${art(run.look)}"><section class="sheet"><div class="prog"><button id="quit" aria-label="Leave this lesson">×</button><div class="meter"><i style="width:${run.i / run.steps.length * 100}%"></i></div></div><div class="body">${body}</div><div class="end">${foot}</div></section></div>`
  $('#quit').onclick = () => { location.hash = run.back }
  scrollTo(0, 0)
}
const cont = (t = 'Continue') => `<button class="btn gold" id="next">${t}</button>`
const onward = () => { $('#next').onclick = () => { run.i++; step() }; $('#next').focus({ preventScroll: true }) }
function step() { player.pause(); ended = null; const s = run.steps[run.i]; if (!s) return run.single ? void (location.hash = run.back) : finish(); ({ meet, hear: quiz, read: quiz, pick: quiz, chat: quiz, match, speak })[s.kind](s) }

function meet({ id }) {
  const w = bank[id], v = voice(id)
  frame(`<p class="ask">${v.audio ? 'New word. Listen, then say it out loud.' : 'New word. Say it out loud.'}</p>${v.audio ? `${disc(id, 'big')}<button class="btn" id="slow">Hear it slower</button>` : ''}<h2>${esc(v.text)}</h2>${v.note ? `<p>${esc(v.note)}</p>` : ''}`, `<p><b>${esc(w.en)}</b>${w.hint ? `<br>${esc(w.hint)}` : ''}</p>${cont()}`)
  onward(); play(v.audio); live.textContent = `${v.text} means ${w.label}`
  if (v.audio) $('#slow').onclick = () => play(v.audio, null, SLOW)
}
function quiz(s) {
  const w = bank[s.id], v = voice(s.id), en = s.kind === 'hear' || s.kind === 'read'
  const near = [...run.ids, ...(topics.find(t => t.words.includes(s.id))?.ready || [])]
  const ids = choices(bank, s.id, 4, s.kind === 'chat' ? [] : near).filter(x => x === s.id || !(s.kind === 'chat' && CHATS.flat().includes(x)))
  const from = s.from && voice(s.from)
  const top = { hear: `<p class="ask">What does this mean?</p>${disc(s.id, 'big')}`, read: `<p class="ask">What does this mean?</p><h2>${esc(v.text)}</h2>`, pick: `<p class="ask">How do you say this in Cutchi?</p><h2>${esc(w.en)}</h2>${w.hint ? `<p>${esc(w.hint)}</p>` : ''}`,
    chat: s.from ? `<p class="ask">Someone says this to you. What do you say back?</p><div class="bub">${disc(s.from)}<span><strong>${esc(from.text)}</strong><br>${esc(bank[s.from].label)}</span></div>` : '' }[s.kind]
  frame(`${top}<div class="opts">${ids.map(x => `<button data-id="${esc(x)}" class="${en ? '' : 'cu'}">${esc(en ? bank[x].label : x === s.id ? v.text : bank[x].text)}</button>`).join('')}</div>`, '<p></p>')
  if (s.kind === 'hear') play(v.audio); if (from) play(from.audio)
  $('.opts').onclick = e => {
    const b = e.target.closest('button'); if (!b || $('#next')) return
    const right = b.dataset.id === s.id
    $$('.opts button').forEach(o => { if (o.dataset.id === s.id) o.classList.add('yes'); o.setAttribute('aria-disabled', 'true') })
    if (!right) { b.classList.add('not'); if (!s.again) run.steps.splice(Math.min(run.steps.length, run.i + 4), 0, { ...s, again: true }) }
    if (s.test) { if (!s.again && (!right || prog[s.id]?.due <= today())) mark(prog, s.id, right) } else if (right && !prog[s.id]) mark(prog, s.id, true)
    if (!right) run.slip.add(s.id); saveProg()
    $('.end').innerHTML = `<p>${right ? 'Yes. ' : 'Not quite. '}<b>${esc(v.text)}</b> means ${esc(w.label)}.</p>${cont()}`
    onward(); if (s.kind !== 'hear' || !right) play(v.audio); live.textContent = `${right ? 'Yes' : 'Not quite'}. ${v.text} means ${w.label}`
  }
}
function pairs(ids, done, slip) {
  const seen = new Set(), l = ids.filter(id => !seen.has(bank[id].en) && seen.add(bank[id].en)).slice(0, 6)
  const col = (list, cu) => list.map(id => `<button data-id="${esc(id)}" data-c="${cu ? 1 : 0}" class="${cu ? 'cu' : ''}">${esc(cu ? bank[id].text : bank[id].en)}</button>`).join('')
  let first = null, left = l.length, wait = false
  const box = $('.opts'); box.style.setProperty('--n', l.length); box.innerHTML = col(shuffle(l), true) + col(shuffle(l), false)
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b || wait || b.classList.contains('yes')) return
    if (first && first.dataset.c === b.dataset.c) { first.classList.remove('on'); if (first === b) return first = null }
    b.classList.add('on'); if (b.dataset.c === '1') play(voice(b.dataset.id).audio)
    if (!first || first.dataset.c === b.dataset.c) return first = b
    const a = first; first = null; const good = a.dataset.id === b.dataset.id || norm(bank[a.dataset.id].text) === norm(bank[b.dataset.id].text)
    for (const x of [a, b]) x.className = `${x.dataset.c === '1' ? 'cu ' : ''}${good ? 'yes' : 'not'}`
    if (good) { if (!--left) done() } else { slip?.(a.dataset.id); wait = true; setTimeout(() => { for (const x of [a, b]) x.classList.remove('not'); wait = false }, 600) }
  }
}
function match(s) {
  frame('<p class="ask">Match the pairs</p><div class="opts pairs"></div>', '<p>Tap a Cutchi word, then what it means.</p>')
  pairs(s.ids, () => { $('.end').innerHTML = `<p>All matched.</p>${cont()}`; onward() }, id => run.slip.add(id))
}

/* Say it yourself. This recording stays on the device and is never sent anywhere. */
let mic = null, rec = null
const micOff = () => { try { rec?.state === 'recording' && rec.stop() } catch {} rec = null; mic?.getTracks().forEach(t => t.stop()); mic = null }
function speak({ id }) {
  const w = bank[id], all = w.voices.filter(v => v.audio); let v = voice(id), mine = ''
  frame(`<p class="ask">Your turn to say it</p><h2>${esc(v.text)}</h2><p>${esc(w.label)}</p><div class="rowb" style="justify-content:center"><button class="btn" id="them">Hear the family</button><button class="btn" id="slow">Slower</button>${all.length > 1 ? '<button class="btn" id="other">Another voice</button>' : ''}</div><div class="rowb" style="justify-content:center"><button class="btn main" id="me">Record yourself</button><button class="btn gold" id="both" hidden>Play both</button></div><ul class="ears" hidden><li>Does it have the same number of beats?</li><li>Are the long sounds as long?</li><li>Is the same part the loudest?</li><li>Does it end the same way?</li></ul><p id="msg">Only you can hear this. It isn't saved or sent.</p>`, `<p>${run.single ? 'Try it as many times as you like.' : 'Try again as many times as you like, then move on.'}</p>${cont(run.single ? 'Done' : 'Move on')}`)
  onward(); $('#next').blur(); $('#them').onclick = () => play(v.audio); play(v.audio)
  $('#slow').onclick = () => play(v.audio, null, SLOW)
  if ($('#other')) $('#other').onclick = () => { v = all[(all.indexOf(v) + 1) % all.length]; $('.body h2').textContent = v.text; play(v.audio) }
  const btn = $('#me'); $('#both').onclick = () => play(v.audio, () => play(mine))
  btn.onclick = async () => {
    if (rec) return rec.stop()
    try {
      player.pause(); mic = await navigator.mediaDevices.getUserMedia({ audio: true }); if (!btn.isConnected) return micOff()
      const parts = [], r = rec = new MediaRecorder(mic); r.ondataavailable = e => parts.push(e.data)
      r.onstop = () => { micOff(); if (!btn.isConnected) return; if (mine) URL.revokeObjectURL(mine); mine = URL.createObjectURL(new Blob(parts, { type: r.mimeType })); btn.textContent = 'Try again'; $('#both').hidden = false; $('.ears').hidden = false; play(v.audio, () => play(mine)) }
      r.start(); btn.textContent = 'Tap to stop'; setTimeout(() => r.state === 'recording' && r.stop(), 8000)
    } catch { micOff(); $('#msg').textContent = "The microphone isn't available, so just say it out loud and move on." }
  }
}
function finish() {
  micOff(); const { ids, slip, back, title } = run
  frame(`<h2>${esc(title)}</h2><ul class="score">${ids.map(id => `<li>${esc(bank[id].text)}<small>${esc(bank[id].en)}</small></li>`).join('')}</ul><p>${slip.size ? `Worth another look: ${[...slip].map(id => esc(bank[id].text)).join(', ')}.` : 'You got every one first time.'}</p>`, `<p>These will come back for practice tomorrow or later, just before you'd forget them.</p>${cont('Done')}`)
  $('.meter i').style.width = '100%'; $('#next').onclick = () => { location.hash = back }; $('#next').focus({ preventScroll: true })
}

/* ---------- Race the clock ---------- */
let clock = 0
function race() {
  const best = store.get('cutchi-race', 0), pool = Object.keys(bank), l = shuffle(pool.filter(id => prog[id])), ids = [...l, ...shuffle(pool.filter(id => !prog[id]))].slice(0, 9)
  app.innerHTML = `<div class="page" style="width:min(720px,100% - 36px)"><h1>Race the clock</h1><p>Match each Cutchi word to its meaning as fast as you can.${best ? ` Your best is <b>${best.toFixed(1)} seconds</b>.` : ''}</p><p class="ask" id="t" style="font:700 44px/1 var(--show)">0.0</p><div class="opts pairs"></div><div><button class="btn main" id="go">Start</button></div></div>`
  $('#go').onclick = () => {
    const t0 = performance.now(); $('#go').hidden = true; clearInterval(clock)
    clock = setInterval(() => { const t = $('#t'); t ? t.textContent = ((performance.now() - t0) / 1000).toFixed(1) : clearInterval(clock) }, 100)
    pairs(ids, () => {
      clearInterval(clock); const s = Math.round((performance.now() - t0) / 100) / 10, win = !best || s < best; if (win) store.set('cutchi-race', s)
      race(); $('#t').textContent = `${s.toFixed(1)} seconds${win && best ? ', your best yet' : ''}`; $('#go').textContent = 'Go again'; $('#go').focus({ preventScroll: true })
    })
  }
}

/* ---------- Moving around ---------- */
function route() {
  clearInterval(clock); micOff(); player.pause(); ended = null; document.body.classList.remove('busy')
  const [page, id] = (location.hash.slice(1) || 'home').split(/-(.*)/s), t = topics.find(t => t.id === id)
  if (page === 'learn' && t && lot(t).length) return begin(lesson(bank, lot(t), CHATS), t.art, '#topic-' + t.id, 'Lesson done')
  if (page === 'again' && t && known(t)) return begin(practice(bank, shuffle(t.ready.filter(x => prog[x])).slice(0, 14)), t.art, '#topic-' + t.id, 'Practice done')
  if (page === 'practise') { const d = due(prog, bank).slice(0, 12); if (d.length) return begin(practice(bank, d), TOPICS[0].art, '#home', 'Practice done') }
  if (page === 'say' && bank[id]?.voices.some(v => v.audio)) return begin([{ kind: 'speak', id }], (topics.find(t => t.words.includes(id)) || TOPICS[0]).art, '#words', '', true)
  page === 'topic' || page === 'learn' || page === 'again' ? topicPage(id) : page === 'words' || page === 'say' ? wordsPage() : page === 'race' ? race() : home()
  const cur = page === 'say' ? '#words' : page === 'words' || page === 'race' ? '#' + page : '#home'
  document.querySelectorAll('.bar nav a').forEach(a => a.getAttribute('href') === cur ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'))
  scrollTo(0, 0)
}
addEventListener('hashchange', route)
addEventListener('keydown', e => { if (/^[1-4]$/.test(e.key) && !e.metaKey && !e.ctrlKey && document.body.classList.contains('busy')) $$('.opts:not(.pairs) button')[e.key - 1]?.click() })

let list
try { const r = await fetch('/api/words'); if (!r.ok) throw 0; list = await r.json(); store.set('cutchi-words', list) } catch { list = store.get('cutchi-words', []) }
bank = buildBank(list); topics = buildTopics(bank); route()
