import { Low } from 'lowdb'
import { JSONFile } from 'lowdb'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { mkdir } from 'fs/promises'

const __dirname = dirname(fileURLToPath(import.meta.url))

const defaultData = {
  admins: [],
  contacts: [],
  enquiries: [],
  testimonials: [],
  projects: [],
  settings: {
    siteTitle: 'KS Solutions',
    tagline: 'We Code The Web',
    email: 'katlegosesinyi142@gmail.com',
    phone: '+27 63 302 2058',
    address: 'Johannesburg, South Africa',
    socialLinks: {
      github: 'https://github.com/kssolutions',
      linkedin: 'https://linkedin.com/company/kssolutions',
      instagram: 'https://instagram.com/kssolutions',
    },
  },
}

let _db

async function getDb() {
  if (!_db) {
    const dataDir = join(__dirname, '../data')
    await mkdir(dataDir, { recursive: true })
    const adapter = new JSONFile(join(dataDir, 'db.json'))
    _db = new Low(adapter, defaultData)
    await _db.read()
    _db.data = { ...defaultData, ..._db.data }
    await _db.write()
  }
  return _db
}

export async function dbRead() {
  const db = await getDb()
  return db.data
}

export async function dbUpdate(fn) {
  const db = await getDb()
  fn(db.data)
  await db.write()
}
