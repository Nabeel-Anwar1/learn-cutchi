// Checks the API against a local copy of Netlify's storage: node test/run.mjs   (add --serve to keep it running)
import { BlobsServer } from '@netlify/blobs/server'
import { createServer } from 'node:http'
import { mkdtemp, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, extname } from 'node:path'
const blobs = new BlobsServer({ directory: await mkdtemp(join(tmpdir(), 'cutchi-')), token: 't' })
const { port } = await blobs.start()
const at = `http://localhost:${port}`
process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify({ edgeURL: at, uncachedEdgeURL: at, siteID: 'local', token: 't' })).toString('base64')
globalThis.Netlify = { env: { get: k => (k === 'REVIEW_CODE' ? 'local-test-code' : process.env[k]) } }
const { default: handler } = await import('../netlify/functions/api.mts')
const root = new URL('../public', import.meta.url).pathname
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' }
const web = createServer(async (q, r) => {
  const chunks = []; for await (const c of q) chunks.push(c)
  if (q.url.startsWith('/api')) {
    const res = await handler(new Request('http://localhost:8899' + q.url, { method: q.method, headers: q.headers, body: chunks.length ? Buffer.concat(chunks) : undefined })).catch(e => (console.error(e), new Response('{}', { status: 500 })))
    r.writeHead(res.status, Object.fromEntries(res.headers)); return r.end(Buffer.from(await res.arrayBuffer()))
  }
  let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html'
  try { const f = await readFile(join(root, p)); r.writeHead(200, { 'Content-Type': types[extname(p)] || 'application/octet-stream' }); r.end(f) } catch { r.writeHead(404); r.end() }
}).listen(8899)
if (!process.argv.includes('--serve')) {
  let bad = 0
  const ok = (n, got, want) => { const y = JSON.stringify(got) === JSON.stringify(want); if (!y) bad++; console.log(y ? 'ok ' : 'BAD', n, y ? '' : `got ${JSON.stringify(got)} want ${JSON.stringify(want)}`) }
  const call = (m, p, key, body) => handler(new Request('http://x/api/' + p, { method: m, headers: { 'x-key': key || '', ...(body && !(body instanceof FormData) ? { 'content-type': 'application/json' } : {}) }, body: body instanceof FormData ? body : body && JSON.stringify(body) }))
  const R = 'local-test-code', wav = new Blob([Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(200)])]), form = o => { const f = new FormData(); for (const k in o) f.set(k, o[k]); return f }
  ok('no key is refused', (await call('GET', 'me')).status, 401)
  ok('made-up key is refused', (await call('GET', 'me', 'a'.repeat(24))).status, 401)
  ok('wrong review code is refused', (await call('GET', 'review/all', 'wrong')).status, 401)
  const p = await (await call('POST', 'review/person', R, { name: 'Ann' })).json(), q = await (await call('POST', 'review/person', R, { name: 'Bob' })).json()
  ok('a personal link cannot open the review page', (await call('GET', 'review/all', p.token)).status, 401)
  ok('empty answer is refused', (await call('POST', 'answer', p.token, form({ word: 'door' }))).status, 400)
  ok('a file that is not a recording is refused', (await call('POST', 'answer', p.token, form({ word: 'door', audio: new Blob(['<html>']) }))).status, 400)
  const a = await (await call('POST', 'answer', p.token, form({ word: 'door', text: 'darvaajo', audio: wav }))).json()
  ok('saved', [a.text, !!a.audio], ['darvaajo', true])
  ok('own recording plays', (await call('GET', 'mine/' + a.audio, p.token)).status, 200)
  ok("someone else's recording does not", (await call('GET', 'mine/' + a.audio, q.token)).status, 404)
  ok('nothing public before approval', await (await call('GET', 'words')).json(), [])
  const id = `door~${p.id}`
  ok('sound not public before approval', (await call('GET', 'sound/' + id)).status, 404)
  await call('POST', 'review/approve', R, { word: 'door', person: p.id, en: 'Door', cutchi: 'darvaajo' })
  ok('public after approval, without the name', await (await call('GET', 'words')).json(), [{ word: 'door', en: 'Door', cutchi: 'darvaajo', note: '', audio: `/api/sound/${id}` }])
  ok('sound public after approval', (await call('GET', 'sound/' + id)).status, 200)
  const b = await (await call('POST', 'answer', p.token, form({ word: 'door', text: 'darvajo', audio: wav }))).json()
  ok('old recording is cleared', (await call('GET', 'mine/' + a.audio, p.token)).status, 404)
  ok('approved version is unchanged by a re-record', (await (await call('GET', 'words')).json())[0].cutchi, 'darvaajo')
  ok('spelling can change without losing audio', (await (await call('POST', 'answer', p.token, form({ word: 'door', text: 'x', keep: '1' }))).json()).audio, b.audio)
  await call('POST', 'review/unapprove', R, { word: 'door', person: p.id })
  ok('taken out again', [await (await call('GET', 'words')).json(), (await call('GET', 'sound/' + id)).status], [[], 404])
  await call('POST', 'review/approve', R, { word: 'door', person: p.id, en: 'Door', cutchi: 'x' }); await call('DELETE', 'review/answer', R, { word: 'door', person: p.id })
  ok('deleted for good', [(await call('GET', 'sound/' + id)).status, (await call('GET', 'mine/' + b.audio, p.token)).status, (await (await call('GET', 'me', p.token)).json()).answers], [404, 404, {}])
  await call('DELETE', 'review/person', R, { token: q.token })
  ok('link turned off', (await call('GET', 'me', q.token)).status, 401)
  console.log(bad ? `${bad} failed` : 'All passed'); web.close(); await blobs.stop(); process.exit(bad ? 1 : 0)
}
