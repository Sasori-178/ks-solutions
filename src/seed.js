import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { v4 as uuidv4 } from 'uuid'
import { dbRead, dbUpdate } from './db.js'

async function seed() {
  console.log('🌱 Seeding KS Solutions database...\n')

  const adminEmail = process.env.ADMIN_EMAIL || 'katlegosesinyi142@gmail.com'
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123!'

  const data = await dbRead()

  if (!data.admins.find((a) => a.email === adminEmail)) {
    const passwordHash = await bcrypt.hash(adminPassword, 12)
    await dbUpdate((d) => d.admins.push({
      id: uuidv4(), email: adminEmail, name: 'Katlego Sesinyi',
      passwordHash, role: 'super',
      createdAt: new Date().toISOString(), lastLogin: null,
    }))
    console.log(`✅ Admin created: ${adminEmail}`)
    console.log(`   Password: ${adminPassword}`)
    console.log('   ⚠️  Change your password after first login!\n')
  } else {
    console.log('ℹ️  Admin already exists, skipping.\n')
  }

  // Update settings with real contact info
  await dbUpdate((d) => {
    d.settings.email = 'katlegosesinyi142@gmail.com'
    d.settings.phone = '+27 63 302 2058'
  })
  console.log('✅ Site settings updated with your contact details\n')

  const freshData = await dbRead()

  if (freshData.projects.length === 0) {
    const projects = [
      {
        id: uuidv4(), title: 'NovaPay Platform', slug: 'novapay-platform',
        client: 'NovaPay', type: 'Web Application', shortDesc: 'Real-time payments dashboard',
        description: 'A full-stack fintech platform processing R50M+ monthly transactions. Built with React, Node.js microservices, and deployed on AWS with auto-scaling.',
        tags: ['Fintech', 'Web App'], techStack: ['React', 'Node.js', 'PostgreSQL', 'AWS', 'Redis'],
        metrics: [{ label: 'Monthly Volume', value: 'R50M+' }, { label: 'Throughput', value: '+340%' }],
        imageUrl: null, liveUrl: null, year: 2025, featured: true, published: true, order: 0,
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      },
      {
        id: uuidv4(), title: 'Terrain Apparel', slug: 'terrain-apparel',
        client: 'Terrain', type: 'E-Commerce', shortDesc: 'Headless Shopify + Next.js store',
        description: 'Custom headless e-commerce on Shopify with a Next.js frontend. Sub-1s load times and 3× conversion uplift within 90 days.',
        tags: ['E-Commerce', 'Retail'], techStack: ['Next.js', 'Shopify', 'Tailwind', 'Vercel'],
        metrics: [{ label: 'Revenue Growth', value: '3× in 90d' }, { label: 'Load Time', value: '<1s' }],
        imageUrl: null, liveUrl: null, year: 2025, featured: true, published: true, order: 1,
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      },
      {
        id: uuidv4(), title: 'CareTrack Web App', slug: 'caretrack',
        client: 'CareTrack Health', type: 'SaaS', shortDesc: 'Patient care coordination platform',
        description: 'Multi-tenant SaaS for patient care coordination across 12 Gauteng clinics. Real-time updates, HIPAA-aligned data handling.',
        tags: ['Healthcare', 'SaaS'], techStack: ['React', 'Node.js', 'PostgreSQL', 'WebSockets'],
        metrics: [{ label: 'Clinics', value: '12' }, { label: 'Patients', value: '4,000+' }],
        imageUrl: null, liveUrl: null, year: 2024, featured: false, published: true, order: 2,
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      },
    ]
    await dbUpdate((d) => projects.forEach((p) => d.projects.push(p)))
    console.log(`✅ ${projects.length} sample projects created\n`)
  }

  if (freshData.testimonials.length === 0) {
    const testimonials = [
      {
        id: uuidv4(), name: 'Sipho Ndlovu', role: 'CTO', company: 'NovaPay',
        quote: 'KS Solutions delivered a platform handling millions in daily transactions — on time and under budget. Exceptional work.',
        rating: 5, avatarUrl: null, projectId: null, published: true, order: 0,
        createdAt: new Date().toISOString(),
      },
      {
        id: uuidv4(), name: 'Lerato Dlamini', role: 'Head of Digital', company: 'Terrain Apparel',
        quote: 'We saw a 3× increase in revenue within 90 days of launching our new site. The team understood our brand and executed flawlessly.',
        rating: 5, avatarUrl: null, projectId: null, published: true, order: 1,
        createdAt: new Date().toISOString(),
      },
    ]
    await dbUpdate((d) => testimonials.forEach((t) => d.testimonials.push(t)))
    console.log(`✅ ${testimonials.length} sample testimonials created\n`)
  }

  console.log('🎉 Seed complete. Run: npm start\n')
  process.exit(0)
}

seed().catch((err) => { console.error(err); process.exit(1) })
