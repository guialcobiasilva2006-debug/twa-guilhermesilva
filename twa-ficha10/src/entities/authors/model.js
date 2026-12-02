import mongoose from 'mongoose'

const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    country: { type: String, minlength: 2, maxlength: 2 },
  },
  { timestamps: true }
)

export const Author = mongoose.model('Author', schema)
