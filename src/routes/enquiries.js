import { Router } from 'express'
import { body } from 'express-validator'
import { v4 as uuidv4 } from 'uuid'
import { dbRead, dbUpdate } from '../db.js'
import { validate } from '../middleware/validate.js'
import { authenticate } from '../middleware/auth.js'
import { sendEnquiryNotification, sendAutoReply } from '../services/email.js'

const router = Router()
const PROJECT_TYPES = ['Web Application', 'E-Commerce Store', 'Marketing Website', 'API / Backend', 'Mobile App', 'Other']
const BUDGETS = ['R10,000 – R25,000', 'R25,000 – R60,000', 'R60,000 – R150,000', 'R150,000+']
const TIMELINES = ['ASAP', '1–2 months', '3–6 months', '6+ months', 'Flexible']
const STATUSES = ['new', 'reviewing', 'quoted', 'won', 'lost', 'on-hold']

router.post('/',
  [
    body('name').trim().isLength({ min: 2, max: 100 }),
    body('email').isEmail().normalizeEmail(),
    body('projectType').isIn(PROJECT_TYPES),
    body('budget').isIn(BUDGETS),
    body('description').trim().isLength({ min: 20, max: 5000 }),
    body('timeline').optional().isIn(TIMELINES),
    body('company').optional().trim().isLength({ max: 100 }),
    body('phone').optional().trim().isLength({ max: 20 }),
  ],
  validate,
  async (req, res) => {
    try {
      const { name, email, projectType, budget, description, timeline, company, phone } = req.body
      const enquiry = {
        id: uuidv4(), name, email, projectType, budget, description,
        timeline: timeline || null, company: company || null, phone: phone || null,
        status: 'new', priority: 'normal',
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
        notes: '', quotedAmount: null, quotedAt: null, ip: req.ip,
      }
      await dbUpdate((d) => d.enquiries.push(enquiry))
      Promise.all([sendEnquiryNotification(enquiry), sendAutoReply(email, name)]).catch(console.error)
      res.status(201).json({ message: "Enquiry submitted! We'll get back to you within 24 hours.", id: enquiry.id })
    } catch (err) { console.error(err); res.status(500).json({ error: 'Failed to submit' }) }
  }
)

router.get('/', authenticate, async (req, res) => {
  const data = await dbRead()
  const { status, priority, projectType, page = 1, limit = 20 } = req.query
  let enquiries = [...data.enquiries].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  if (status) enquiries = enquiries.filter((e) => e.status === status)
  if (priority) enquiries = enquiries.filter((e) => e.priority === priority)
  if (projectType) enquiries = enquiries.filter((e) => e.projectType === projectType)
  const total = enquiries.length
  const start = (parseInt(page) - 1) * parseInt(limit)
  res.json({ total, page: parseInt(page), limit: parseInt(limit), items: enquiries.slice(start, start + parseInt(limit)) })
})

router.get('/stats', authenticate, async (req, res) => {
  const data = await dbRead()
  const enquiries = data.enquiries
  const byStatus = STATUSES.reduce((a, s) => { a[s] = enquiries.filter((e) => e.status === s).length; return a }, {})
  const byType = PROJECT_TYPES.reduce((a, t) => { a[t] = enquiries.filter((e) => e.projectType === t).length; return a }, {})
  const byBudget = BUDGETS.reduce((a, b) => { a[b] = enquiries.filter((e) => e.budget === b).length; return a }, {})
  const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 30)
  const last30days = enquiries.filter((e) => new Date(e.createdAt) >= cutoff).length
  res.json({ total: enquiries.length, last30days, byStatus, byType, byBudget })
})

router.get('/:id', authenticate, async (req, res) => {
  const data = await dbRead()
  const e = data.enquiries.find((e) => e.id === req.params.id)
  if (!e) return res.status(404).json({ error: 'Not found' })
  res.json(e)
})

router.patch('/:id', authenticate,
  [
    body('status').optional().isIn(STATUSES),
    body('priority').optional().isIn(['low', 'normal', 'high', 'urgent']),
    body('notes').optional().isString(),
    body('quotedAmount').optional().isNumeric(),
  ],
  validate,
  async (req, res) => {
    const data = await dbRead()
    if (!data.enquiries.find((e) => e.id === req.params.id)) return res.status(404).json({ error: 'Not found' })
    const { status, priority, notes, quotedAmount } = req.body
    await dbUpdate((d) => {
      const e = d.enquiries.find((e) => e.id === req.params.id)
      if (!e) return
      if (status) e.status = status
      if (priority) e.priority = priority
      if (notes !== undefined) e.notes = notes
      if (quotedAmount !== undefined) { e.quotedAmount = quotedAmount; e.quotedAt = new Date().toISOString() }
      e.updatedAt = new Date().toISOString()
    })
    res.json((await dbRead()).enquiries.find((e) => e.id === req.params.id))
  }
)

router.delete('/:id', authenticate, async (req, res) => {
  const data = await dbRead()
  if (!data.enquiries.find((e) => e.id === req.params.id)) return res.status(404).json({ error: 'Not found' })
  await dbUpdate((d) => { d.enquiries = d.enquiries.filter((e) => e.id !== req.params.id) })
  res.json({ message: 'Deleted' })
})

export default router
