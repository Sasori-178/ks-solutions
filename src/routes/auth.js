import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { body } from 'express-validator'
import { dbRead, dbUpdate } from '../db.js'
import { validate } from '../middleware/validate.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()

router.post('/login',
  [body('email').isEmail().normalizeEmail(), body('password').notEmpty()],
  validate,
  async (req, res) => {
    try {
      const { email, password } = req.body
      const data = await dbRead()
      const admin = data.admins.find((a) => a.email === email)
      if (!admin) return res.status(401).json({ error: 'Invalid credentials' })

      const valid = await bcrypt.compare(password, admin.passwordHash)
      if (!valid) return res.status(401).json({ error: 'Invalid credentials' })

      const token = jwt.sign(
        { id: admin.id, email: admin.email, role: admin.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      )
      await dbUpdate((d) => {
        const a = d.admins.find((a) => a.id === admin.id)
        if (a) a.lastLogin = new Date().toISOString()
      })
      res.json({ token, admin: { id: admin.id, email: admin.email, name: admin.name, role: admin.role } })
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Login failed' })
    }
  }
)

router.get('/me', authenticate, async (req, res) => {
  const data = await dbRead()
  const admin = data.admins.find((a) => a.id === req.admin.id)
  if (!admin) return res.status(404).json({ error: 'Not found' })
  res.json({ id: admin.id, email: admin.email, name: admin.name, role: admin.role })
})

router.post('/change-password', authenticate,
  [body('currentPassword').notEmpty(), body('newPassword').isLength({ min: 8 })],
  validate,
  async (req, res) => {
    const { currentPassword, newPassword } = req.body
    const data = await dbRead()
    const admin = data.admins.find((a) => a.id === req.admin.id)
    if (!admin) return res.status(404).json({ error: 'Not found' })
    const valid = await bcrypt.compare(currentPassword, admin.passwordHash)
    if (!valid) return res.status(401).json({ error: 'Current password incorrect' })
    const hash = await bcrypt.hash(newPassword, 12)
    await dbUpdate((d) => { const a = d.admins.find((a) => a.id === req.admin.id); if (a) a.passwordHash = hash })
    res.json({ message: 'Password updated' })
  }
)

export default router
