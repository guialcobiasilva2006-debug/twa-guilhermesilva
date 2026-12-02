export const config = {
  port: Number(process.env.PORT) || 3001,
  mongoUri: process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/twa-ficha10',
  env: process.env.NODE_ENV ?? 'development',
}
