const bcrypt = require('bcrypt')
const config = require('../src/config/env')
const prisma = require('../src/config/prisma')

async function seedAdmin() {
  const { adminName, adminEmail, adminPassword } = config

  if (!adminName || !adminEmail || !adminPassword) {
    throw new Error(
      'ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD must be set in server/.env'
    )
  }

  const normalizedEmail = adminEmail.trim().toLowerCase()
  const existing = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true, email: true, role: true },
  })

  if (existing) {
    if (existing.role !== 'admin') {
      await prisma.user.update({
        where: { id: existing.id },
        data: { role: 'admin' },
      })
      console.log(`Updated existing user ${normalizedEmail} to admin role`)
    } else {
      console.log(`Admin user ${normalizedEmail} already exists`)
    }
    return
  }

  const passwordHash = await bcrypt.hash(adminPassword, 10)
  await prisma.user.create({
    data: {
      name: adminName.trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'admin',
    },
  })

  console.log(`Created admin user ${normalizedEmail}`)
}

seedAdmin()
  .catch((error) => {
    console.error('Seed failed:', error.message)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
