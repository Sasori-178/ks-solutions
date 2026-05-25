import { Router } from 'express'
import { body } from 'express-validator'
import { v4 as uuidv4 } from 'uuid'
import { dbRead, dbUpdate } from '../db.js'
import { validate } from '../middleware/validate.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()

router.get('/', async (req, res) => {
  const data = await dbRead()
  res.json(data.testimonials.filter((t) => t.published).sort((a, b) => (a.order ?? 99) - (b.order ?? 99)))
})

router.get('/all', authenticate, async (req, res) => {
  const data = await dbRead()
  res.json(data.testimonials)
})

router.post('/', authenticate,
  [
    body('name').trim().isLength({ min: 2, max: 100 }),
    body('role').trim().isLength({ min: 2, max: 100 }),
    body('company').trim().isLength({ min: 1, max: 100 }),
    body('quote').trim().isLength({ min: 10, max: 1000 }),
    body('rating').optional().isInt({ min: 1, max: 5 }),
  ],
  validate,
  async (req, res) => {
    const data = await dbRead()
    const t = {
      id: uuidv4(), name: req.body.name, role: req.body.role,
      company: req.body.company, quote: req.body.quote,
      rating: req.body.rating ?? 5, avatarUrl: req.body.avatarUrl || null,
      projectId: req.body.projectId || null, published: req.body.published ?? false,
      order: req.body.order ?? data.testimonials.length,
      createdAt: new Date().toISOString(),
    }
    await dbUpdate((d) => d.testimonials.push(t))
    res.status(201).json(t)
  }
)

router.put('/:id', authenticate, async (req, res) => {
  const data = await dbRead()
  if (!data.testimonials.find((t) => t.id === req.params.id)) return res.status(404).json({ error: 'Not found' })
  await dbUpdate((d) => {
    const t = d.testimonials.find((t) => t.id === req.params.id)
    if (t) Object.assign(t, req.body, { id: req.params.id })
  })
  res.json((await dbRead()).testimonials.find((t) => t.id === req.params.id))
})

router.delete('/:id', authenticate, async (req, res) => {
  const data = await dbRead()
  if (!data.testimonials.find((t) => t.id === req.params.id)) return res.status(404).json({ error: 'Not found' })
  await dbUpdate((d) => { d.testimonials = d.testimonials.filter((t) => t.id !== req.params.id) })
  res.json({ message: 'Deleted' })
})

export default router
