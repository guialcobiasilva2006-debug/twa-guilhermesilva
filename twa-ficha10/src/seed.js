import { readFile } from 'node:fs/promises'
import mongoose from 'mongoose'
import { connectDb } from './db.js'
import { Author } from './entities/authors/model.js'
import { Item } from './entities/items/model.js'

const data = JSON.parse(
  await readFile(new URL('../data/items.json', import.meta.url), 'utf8')
)

await connectDb()

const byName = new Map()
for (const { author } of data) {
  if (author?.name) byName.set(author.name, author)
}

await Author.deleteMany({})
const authors = await Author.insertMany([...byName.values()])
const idOf = new Map(authors.map((a) => [a.name, a._id]))

await Item.deleteMany({})
const docs = await Item.insertMany(
  data.map(({ id, author, ...item }) => ({
    ...item,
    author: author?.name ? idOf.get(author.name) : undefined,
  }))
)

console.log(`authors: ${authors.length} items: ${docs.length}`)
await mongoose.disconnect()
