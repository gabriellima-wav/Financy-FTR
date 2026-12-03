import 'reflect-metadata'
import 'dotenv/config'
import { ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { AppModule } from './app.module'

function allowedOrigins() {
  return (process.env.FRONTEND_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  app.use((_req: IncomingMessage, res: ServerResponse, next: (error?: unknown) => void) => {
    res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('X-Frame-Options', 'DENY')
    res.setHeader('Referrer-Policy', 'no-referrer')
    next()
  })
  const origins = allowedOrigins()
  app.enableCors({
    origin(origin, callback) {
      if (!origin || origins.includes(origin)) return callback(null, true)
      return callback(new Error('Origem não permitida'))
    },
    methods: ['POST', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type'],
    maxAge: 86400,
  })
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  )
  app.enableShutdownHooks()
  await app.listen(Number(process.env.PORT || 4000), process.env.HOST || '127.0.0.1')
}
void bootstrap()
