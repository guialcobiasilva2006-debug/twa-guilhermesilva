import express from 'express'
import itemsRouter from './entities/items/router.js'
import { errorHandler, notFound } from './errors.js'
import authorsRouter from './entities/authors/router.js'

export const app = express()

app.use((req, res, next) => {
  console.log(req.method, req.originalUrl)
  next()
})

app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ ok: true, time: new Date() })
})

app.use('/api/items', itemsRouter)

app.use((req, res, next) => {
  next(notFound(`no route for ${req.method} ${req.originalUrl}`))
})

app.use(errorHandler)

app.use('/api/authors', authorsRouter)