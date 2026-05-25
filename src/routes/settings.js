import { Router } from 'express'
import { dbRead, dbUpdate } from '../db.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()

router.get('/', async (req, res) => {
  const data = await dbRead()
  const { email, phone, address, siteTitle, tagline, socialLinks } = data.settings
  res.json({ email, phone, address, siteTitle, tagline, socialLinks })
})

router.put('/', authenticate, async (req, res) => {
  await dbUpdate((d) => { d.settings = { ...d.settings, ...req.body } })
  const data = await dbRead()
  res.json(data.settings)
})

export default router
