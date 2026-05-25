import { Router } from 'express'
import { body } from 'express-validator'
import { v4 as uuidv4 } from 'uuid'
import { dbRead, dbUpdate } from '../db.js'
import { validate } from '../middleware/validate.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()

router.get('/', async (req, res) => {
  const data = await dbRead()
  let projects = data.projects.filter((p) => p.published)
  if (req.query.featured === 'true') projects = projects.filter((p) => p.featured)
  if (req.query.tag) projects = projects.filter((p) => p.tags?.includes(req.query.tag))
  res.json(projects.sort((a, b) => (a.order ?? 99) - (b.order ?? 99)))
})

router.get('/all', authenticate, async (req, res) => {
  const data = await dbRead()
  res.json(data.projects.sort((a, b) => (a.order ?? 99) - (b.order ?? 99)))
})

router.get('/:slug', async (req, res) => {
  const data = await dbRead()
  const p = data.projects.find((p) => p.slug === req.params.slug && p.published)
  if (!p) return res.status(404).json({ error: 'Not found' })
  res.json(p)
})

router.post('/', authenticate,
  [
    body('title').trim().isLength({ min: 2, max: 100 }),
    body('slug').trim().matches(/^[a-z0-9-]+$/),
    body('client').trim().isLength({ min: 1, max: 100 }),
    body('type').trim().isLength({ min: 1 }),
    body('description').trim().isLength({ min: 10 }),
  ],
  validate,
  async (req, res) => {
    const data = await dbRead()
    if (data.projects.find((p) => p.slug === req.body.slug)) return res.status(409).json({ error: 'Slug in use' })
    const project = {
      id: uuidv4(), title: req.body.title, slug: req.body.slug,
      client: req.body.client, type: req.body.type,
      description: req.body.description, shortDesc: req.body.shortDesc || '',
      tags: req.body.tags || [], techStack: req.body.techStack || [],
      metrics: req.body.metrics || [], imageUrl: req.body.imageUrl || null,
      liveUrl: req.body.liveUrl || null, year: req.body.year || new Date().getFullYear(),
      featured: req.body.featured ?? false, published: req.body.published ?? false,
      order: req.body.order ?? data.projects.length,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    }
    await dbUpdate((d) => d.projects.push(project))
    res.status(201).json(project)
  }
)

router.put('/:id', authenticate, async (req, res) => {
  const data = await dbRead()
  const exists = data.projects.find((p) => p.id === req.params.id)
  if (!exists) return res.status(404).json({ error: 'Not found' })
  if (req.body.slug && req.body.slug !== exists.slug) {
    if (data.projects.find((p) => p.slug === req.body.slug && p.id !== req.params.id))
      return res.status(409).json({ error: 'Slug in use' })
  }
  await dbUpdate((d) => {
    const p = d.projects.find((p) => p.id === req.params.id)
    if (p) Object.assign(p, req.body, { id: req.params.id, updatedAt: new Date().toISOString() })
  })
  res.json((await dbRead()).projects.find((p) => p.id === req.params.id))
})

router.delete('/:id', authenticate, async (req, res) => {
  const data = await dbRead()
  if (!data.projects.find((p) => p.id === req.params.id)) return res.status(404).json({ error: 'Not found' })
  await dbUpdate((d) => { d.projects = d.projects.filter((p) => p.id !== req.params.id) })
  res.json({ message: 'Deleted' })
})

export default router
