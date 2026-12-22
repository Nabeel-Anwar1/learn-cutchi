// One small API for the recording page, the review page and, later, the app.
// Each answer is stored under its own key, so two people saving at once can't overwrite each other.
//   p/{token}            a person who has been sent a link: { id, name, made }
//   a/{personId}/{word}  their answer: { text, note, en, audio, skip, at }
//   s/{personId}/{file}  their recording (WAV)
//   ok/{word}~{personId} an approved answer: { en, cutchi, note, audio, at }
//   pub/{word}~{personId}.wav  the approved recording, the only audio anyone can fetch without a link
import { getStore } from '@netlify/blobs'
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'

const store = () => getStore({ name: 'cutchi', consistency: 'strong' })
const say = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
const no = (status: number, error: string) => say({ error }, status)
const clean = (v: unknown, max: number) => String(v ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max)
const same = (a: string, b: string) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest())
const WORD = /^[a-z0-9-]{1,60}$/
const PERSON = /^[a-z0-9]{8}$/

async function all(prefix: string) {
  const s = store()
  const { blobs } = await s.list({ prefix })
  const out: [string, any][] = []
  for (let i = 0; i < blobs.length; i += 40)
    out.push(...(await Promise.all(blobs.slice(i, i + 40).map(async b => [b.key.slice(prefix.length), await s.get(b.key, { type: 'json' })] as [string, any]))))
  return out.filter(([, v]) => v)
}
const wav = (data: ArrayBuffer | null, cache = 'no-store') =>
  data ? new Response(data, { headers: { 'Content-Type': 'audio/wav', 'Cache-Control': cache } }) : no(404, 'No recording')

export default async (req: Request) => {
  const url = new URL(req.url)
  const path = url.pathname.replace(/^\/api\/?/, '').split('/')
  const route = `${req.method} ${path[0]}`
  const s = store()
  const key = req.headers.get('x-key') ?? ''

  /* Open to everyone: only what has been approved, and never who said it. */
  if (route === 'GET words') {
    const list = await all('ok/')
    return say(list.map(([id, v]) => ({ word: id.split('~')[0], en: v.en, cutchi: v.cutchi, note: v.note, audio: v.audio ? `/api/sound/${id}` : null })))
  }
  if (route === 'GET sound') {
    const [w, p] = (path[1] ?? '').split('~')
    if (!WORD.test(w ?? '') || !PERSON.test(p ?? '')) return no(404, 'No recording')
    return wav(await s.get(`pub/${w}~${p}.wav`, { type: 'arrayBuffer' }), 'public, max-age=300')
  }

  /* Review page: needs the code that Nabeel sets in Netlify as REVIEW_CODE. */
  if (path[0] === 'review') {
    const code = Netlify.env.get('REVIEW_CODE') ?? ''
    if (code.length < 10) return no(503, 'setup')
    if (!same(key, code)) return no(401, 'That code is not right.')
    const what = `${req.method} ${path[1] ?? ''}`
    if (what === 'GET all') {
      const [people, answers, ok] = await Promise.all([all('p/'), all('a/'), all('ok/')])
      return say({
        people: people.map(([token, v]) => ({ token, ...v })),
        answers: answers.map(([k, v]) => ({ person: k.split('/')[0], word: k.split('/')[1], ...v })),
        approved: Object.fromEntries(ok),
      })
    }
    if (what === 'GET sound') {
      if (!PERSON.test(path[2] ?? '') || !/^[a-z0-9.-]{1,90}$/.test(path[3] ?? '')) return no(404, 'No recording')
      return wav(await s.get(`s/${path[2]}/${path[3]}`, { type: 'arrayBuffer' }))
    }
    const body = await req.json().catch(() => ({})) as any
    if (what === 'POST person') {
      const name = clean(body.name, 40)
      if (!name) return no(400, 'Type their name first.')
      const token = randomBytes(18).toString('base64url')
      const person = { id: randomBytes(4).toString('hex'), name, made: Date.now() }
      await s.setJSON(`p/${token}`, person)
      return say({ token, ...person })
    }
    if (what === 'DELETE person') {
      if (!/^[\w-]{24}$/.test(body.token ?? '')) return no(400, 'Unknown link')
      await s.delete(`p/${body.token}`)
      return say({ done: true })
    }
    const { word, person } = body
    if (!WORD.test(word ?? '') || !PERSON.test(person ?? '')) return no(400, 'Unknown answer')
    const id = `${word}~${person}`
    if (what === 'POST approve') {
      const a = await s.get(`a/${person}/${word}`, { type: 'json' }) as any
      if (!a) return no(404, 'That answer has gone.')
      const cutchi = clean(body.cutchi, 120), en = clean(body.en, 120)
      if (!cutchi || !en) return no(400, 'Add a spelling before approving.')
      if (a.audio) await s.set(`pub/${id}.wav`, (await s.get(`s/${person}/${a.audio}`, { type: 'arrayBuffer' }))!)
      else await s.delete(`pub/${id}.wav`)
      const ok = { en, cutchi, note: clean(body.note, 300), audio: a.audio || '', at: Date.now() }
      await s.setJSON(`ok/${id}`, ok)
      return say(ok)
    }
    if (what === 'DELETE answer') {
      const a = await s.get(`a/${person}/${word}`, { type: 'json' }) as any
      await Promise.all([s.delete(`ok/${id}`), s.delete(`pub/${id}.wav`), s.delete(`a/${person}/${word}`), a?.audio && s.delete(`s/${person}/${a.audio}`)])
      return say({ done: true })
    }
    if (what === 'POST unapprove') {
      await Promise.all([s.delete(`ok/${id}`), s.delete(`pub/${id}.wav`)])
      return say({ done: true })
    }
    return no(404, 'Not found')
  }

  /* Recording page: needs a personal link. */
  if (!/^[\w-]{24}$/.test(key)) return no(401, 'link')
  const me = await s.get(`p/${key}`, { type: 'json' }) as any
  if (!me) return no(401, 'link')

  if (route === 'GET me') return say({ name: me.name, answers: Object.fromEntries(await all(`a/${me.id}/`)) })
  if (route === 'GET mine') {
    if (!/^[a-z0-9.-]{1,90}$/.test(path[1] ?? '')) return no(404, 'No recording')
    return wav(await s.get(`s/${me.id}/${path[1]}`, { type: 'arrayBuffer' }))
  }
  if (route === 'POST answer') {
    const f = await req.formData().catch(() => null)
    const word = String(f?.get('word') ?? '')
    if (!f || !WORD.test(word)) return no(400, 'Something was missing. Try again.')
    const own = word.startsWith('own-')
    const old = await s.get(`a/${me.id}/${word}`, { type: 'json' }) as any
    if (own && !old && (await s.list({ prefix: `a/${me.id}/own-` })).blobs.length >= 300) return no(400, 'That list is full.')
    const a = { text: clean(f.get('text'), 120), note: clean(f.get('note'), 300), en: own ? clean(f.get('en'), 120) : '', audio: f.get('keep') ? old?.audio ?? '' : '', skip: !!f.get('skip'), at: Date.now() }
    const file = f.get('audio')
    if (file instanceof Blob && file.size) {
      if (file.size > 1_500_000) return no(413, 'That recording is too long. Keep it under 20 seconds.')
      const data = await file.arrayBuffer()
      if (Buffer.from(data, 0, 4).toString() !== 'RIFF') return no(400, "That recording couldn't be read. Try again.")
      a.audio = `${word}-${Date.now()}.wav`
      await s.set(`s/${me.id}/${a.audio}`, data)
    }
    if (own && !a.en) return no(400, 'Type the English first.')
    if (!a.skip && !a.audio && !a.text) return no(400, 'Record it or type it first.')
    await s.setJSON(`a/${me.id}/${word}`, a)
    if (old?.audio && old.audio !== a.audio) await s.delete(`s/${me.id}/${old.audio}`)
    return say(a)
  }
  return no(404, 'Not found')
}

export const config = { path: '/api/*' }
