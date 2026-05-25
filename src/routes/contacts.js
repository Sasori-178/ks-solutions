import { Router } from 'express'
import { body } from 'express-validator'
import { v4 as uuidv4 } from 'uuid'
import { dbRead, dbUpdate } from '../db.js'
import { validate } from '../middleware/validate.js'
import { authenticate } from '../middleware/auth.js'
import { sendContactNotification, sendAutoReply } from '../services/email.js'

const router = Router()

router.post('/',
  [
    body('name').trim().isLength({ min: 2, max: 100 }),
    body('email').isEmail().normalizeEmail(),
    body('message').trim().isLength({ min: 10, max: 2000 }),
    body('phone').optional().trim().isLength({ max: 20 }),
    body('company').optional().trim().isLength({ max: 100 }),
  ],
  validate,
  async (req, res) => {
    try {
      const { name, email, message, phone, company } = req.body
      const contact = {
        id: uuidv4(), name, email, message,
        phone: phone || null, company: company || null,
        status: 'new', createdAt: new Date().toISOString(),
        readAt: null, repliedAt: null, notes: '', ip: req.ip,
      }
      await dbUpdate((d) => d.contacts.push(contact))
      Promise.all([sendContactNotification(contact), sendAutoReply(email, name)]).catch(console.error)
      res.status(201).json({ message: "Message received! We'll get back to you within 24 hours.", id: contact.id })
    } catch (err) { console.error(err); res.status(500).json({ error: 'Failed to submit' }) }
  }
)

router.get('/', authenticate, async (req, res) => {
  const data = await dbRead()
  const { status, page = 1, limit = 20 } = req.query
  let contacts = [...data.contacts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  if (status) contacts = contacts.filter((c) => c.status === status)
  const total = contacts.length
  const start = (parseInt(page) - 1) * parseInt(limit)
  res.json({ total, page: parseInt(page), limit: parseInt(limit), items: contacts.slice(start, start + parseInt(limit)) })
})

router.get('/:id', authenticate, async (req, res) => {
  const data = await dbRead()
  const contact = data.contacts.find((c) => c.id === req.params.id)
  if (!contact) return res.status(404).json({ error: 'Not found' })
  if (contact.status === 'new') {
    await dbUpdate((d) => {
      const c = d.contacts.find((c) => c.id === req.params.id)
      if (c) { c.status = 'read'; c.readAt = new Date().toISOString() }
    })
  }
  const updated = (await dbRead()).contacts.find((c) => c.id === req.params.id)
  res.json(updated)
})

router.patch('/:id', authenticate, async (req, res) => {
  const data = await dbRead()
  if (!data.contacts.find((c) => c.id === req.params.id)) return res.status(404).json({ error: 'Not found' })
  const { status, notes } = req.body
  await dbUpdate((d) => {
    const c = d.contacts.find((c) => c.id === req.params.id)
    if (!c) return
    if (status) { c.status = status; if (status === 'replied') c.repliedAt = new Date().toISOString() }
    if (notes !== undefined) c.notes = notes
  })
  res.json((await dbRead()).contacts.find((c) => c.id === req.params.id))
})

router.delete('/:id', authenticate, async (req, res) => {
  const data = await dbRead()
  if (!data.contacts.find((c) => c.id === req.params.id)) return res.status(404).json({ error: 'Not found' })
  await dbUpdate((d) => { d.contacts = d.contacts.filter((c) => c.id !== req.params.id) })
  res.json({ message: 'Deleted' })
})

export default router
