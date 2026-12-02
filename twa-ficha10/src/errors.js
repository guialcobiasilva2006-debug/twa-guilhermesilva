import { z, ZodError } from 'zod'
import mongoose from 'mongoose'

const { ValidationError, CastError } = mongoose.Error

export const mongoErrors = (err) =>
  Object.fromEntries(
    Object.entries(err.errors).map(([field, e]) => [field, e.message])
  )


export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export const notFound = (what = 'not found') => new HttpError(404, what)

export const fieldErrors = (zodError) =>
  Object.fromEntries(
    Object.entries(z.flattenError(zodError).fieldErrors).map(([field, msgs]) => [
      field,
      msgs[0],
    ])
  )

export function errorHandler(err, req, res, next) {
  if (err instanceof ZodError) {
    return res.status(400).json({ errors: fieldErrors(err) })
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'invalid JSON body' })
  }

  if (err instanceof ValidationError) {
  return res.status(400).json({ errors: mongoErrors(err) })
}
if (err instanceof CastError && err.path === '_id') {
  return res.status(404).json({ error: 'not found' })
}
  const status = err.status ?? 500
  if (status >= 500) console.error(err)
  res.status(status).json({
    error: status >= 500 ? 'internal error' : err.message,
  })
}