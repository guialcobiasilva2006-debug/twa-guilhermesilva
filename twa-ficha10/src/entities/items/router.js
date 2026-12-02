import { Router } from 'express'
import { validate } from '../../validate.js'
import { notFound } from '../../errors.js'
import '../authors/model.js'
import { Item } from './model.js'
import { itemSchema, itemPatchSchema, listQuerySchema } from './schema.js'

const router = Router()
const opts = { returnDocument: 'after', runValidators: true }

router.get('/', async (req, res) => {
  const { q, category, page, limit = 20 } = listQuerySchema.parse(req.query)
  const filter = {}
  if (q) filter.name = { $regex: q, $options: 'i' }
  if (category) filter.category = category

  const query = Item.find(filter).sort('name')
  if (page === undefined) return res.json(await query)

  const count = await Item.countDocuments(filter)
  const pages = Math.max(1, Math.ceil(count / limit))
  if (page > pages) throw notFound(`page ${page} of ${pages}`)

  const results = await query.skip((page - 1) * limit).limit(limit)
  res.json({ count, page, pages, results })
})

router.get('/:id', async (req, res) => {
  const item = await Item.findById(req.params.id)
    .populate('author', 'name country')
    .orFail(notFound('item not found'))
  res.json(item)
})

router.post('/', validate(itemSchema), async (req, res) => {
  const item = await Item.create(req.body)
  res.status(201).location(`/api/items/${item._id}`).json(item)
})

router.put('/:id', validate(itemSchema), async (req, res) => {
  const item = await Item.findByIdAndUpdate(req.params.id, req.body, opts)
    .orFail(notFound('item not found'))
  res.json(item)
})

router.patch('/:id', validate(itemPatchSchema), async (req, res) => {
  const item = await Item.findByIdAndUpdate(req.params.id, req.body, opts)
    .orFail(notFound('item not found'))
  res.json(item)
})

router.delete('/:id', async (req, res) => {
  await Item.findByIdAndDelete(req.params.id).orFail(notFound('item not found'))
  res.status(204).end()
})

export default router
