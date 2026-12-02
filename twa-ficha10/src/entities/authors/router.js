import { Router } from 'express'
import { notFound } from '../../errors.js'
import { Author } from './model.js'

const router = Router()

router.get('/', async (req, res) => {
  const authors = await Author.find().sort('name')
  res.json(authors)
})

router.get('/:id', async (req, res) => {
  const author = await Author.findById(req.params.id).orFail(notFound('author not found'))
  res.json(author)
})

export default router
