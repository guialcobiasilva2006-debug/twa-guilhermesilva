import assert from 'node:assert/strict'

const BASE = process.env.BASE || 'http://localhost:3000/api'
const json = { 'Content-Type': 'application/json' }

let res = await fetch(`${BASE}/items`)
assert.equal(res.status, 200)
const all = await res.json()
assert.ok(all.length >= 8)
const [first] = all

res = await fetch(`${BASE}/items/${first._id}`)
assert.equal(res.status, 200)

res = await fetch(`${BASE}/items?q=puzzle`)
assert.equal((await res.json()).length, 2)

res = await fetch(`${BASE}/items/000000000000000000000000`)
assert.equal(res.status, 404)
assert.ok((await res.json()).error)

res = await fetch(`${BASE}/items/abc`)
assert.equal(res.status, 404)
assert.ok((await res.json()).error)

res = await fetch(`${BASE}/items`, {
  method: 'POST',
  headers: json,
  body: JSON.stringify({ name: 'ab', price: -1 }),
})
assert.equal(res.status, 400)
assert.deepEqual(Object.keys((await res.json()).errors).sort(), ['name', 'price'])

res = await fetch(`${BASE}/items`, {
  method: 'POST',
  headers: json,
  body: JSON.stringify({ name: 'UniqueChessGame', price: 19.9, category: 'game' }),
})
assert.equal(res.status, 201)
const created = await res.json()
assert.equal(created.name, 'UniqueChessGame')
assert.ok(created._id)
assert.ok(created.createdAt)

res = await fetch(`${BASE}/items/${created._id}`)
assert.equal((await res.json()).name, 'UniqueChessGame')

res = await fetch(`${BASE}/items?q=UniqueChessGame`)
assert.equal((await res.json()).length, 1)

res = await fetch(`${BASE}/items/${created._id}`, { method: 'DELETE' })
assert.equal(res.status, 204)

res = await fetch(`${BASE}/items/${created._id}`, { method: 'DELETE' })
assert.equal(res.status, 404)
