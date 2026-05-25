import { Router } from 'express'
import { dbRead } from '../db.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()

router.get('/', authenticate, async (req, res) => {
  const data = await dbRead()
  const { contacts, enquiries, projects, testimonials } = data
  const last30 = new Date(); last30.setDate(last30.getDate() - 30)
  const last7 = new Date(); last7.setDate(last7.getDate() - 7)
  const since = (arr, d) => arr.filter((i) => new Date(i.createdAt) >= d).length
  res.json({
    contacts: { total: contacts.length, new: contacts.filter((c) => c.status === 'new').length, last30days: since(contacts, last30), last7days: since(contacts, last7) },
    enquiries: { total: enquiries.length, new: enquiries.filter((e) => e.status === 'new').length, reviewing: enquiries.filter((e) => e.status === 'reviewing').length, quoted: enquiries.filter((e) => e.status === 'quoted').length, won: enquiries.filter((e) => e.status === 'won').length, last30days: since(enquiries, last30), last7days: since(enquiries, last7) },
    projects: { total: projects.length, published: projects.filter((p) => p.published).length, featured: projects.filter((p) => p.featured).length },
    testimonials: { total: testimonials.length, published: testimonials.filter((t) => t.published).length },
  })
})

export default router
