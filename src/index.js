import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { mkdir } from 'fs/promises'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

import authRoutes from './routes/auth.js'
import contactRoutes from './routes/contacts.js'
import enquiryRoutes from './routes/enquiries.js'
import projectRoutes from './routes/projects.js'
import testimonialRoutes from './routes/testimonials.js'
import settingsRoutes from './routes/settings.js'
import dashboardRoutes from './routes/dashboard.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
await mkdir(join(__dirname, '../data'), { recursive: true })

const app = express()
const PORT = process.env.PORT || 3000

app.set('trust proxy', 1)

// Relaxed helmet — no host filtering
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
}))

// Open CORS — works for browser requests from any origin
app.use(cors({
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}))

app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true }))

const globalLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 300, standardHeaders: true, legacyHeaders: false })
const submitLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 10, message: { error: 'Too many submissions. Please try again in an hour.' } })
const authLimiter   = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: { error: 'Too many login attempts.' } })
app.use(globalLimiter)

// ── API routes ──────────────────────────────────────
app.get('/health', (req, res) => res.json({
  status: 'ok',
  service: 'KS Solutions API',
  version: '1.0.0',
  env: process.env.NODE_ENV || 'development',
  timestamp: new Date().toISOString(),
  uptime: Math.round(process.uptime()) + 's',
}))

app.use('/api/auth',         authLimiter,   authRoutes)
app.use('/api/contacts',     submitLimiter, contactRoutes)
app.use('/api/enquiries',    submitLimiter, enquiryRoutes)
app.use('/api/projects',                   projectRoutes)
app.use('/api/testimonials',               testimonialRoutes)
app.use('/api/settings',                   settingsRoutes)
app.use('/api/dashboard',                  dashboardRoutes)

// ── Serve frontend ───────────────────────────────────
const publicDir = join(__dirname, '../public')
app.use(express.static(publicDir))
app.get('/{*path}', (req, res) => {
  res.sendFile(join(publicDir, 'index.html'))
})

// ── Error handler ────────────────────────────────────
app.use((err, req, res, _next) => {
  console.error(`[${new Date().toISOString()}] ${err.message}`)
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
  })
})

app.listen(PORT, () => {
  console.log(`\n🚀 KS Solutions running on port ${PORT}`)
  console.log(`   ENV: ${process.env.NODE_ENV || 'development'}\n`)
})
