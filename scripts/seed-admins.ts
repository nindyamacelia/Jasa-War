import config from '../src/payload.config'
import { getPayload } from 'payload'

const seedPassword = process.env.ADMIN_SEED_PASSWORD
if (!seedPassword?.trim()) {
  throw new Error('Set ADMIN_SEED_PASSWORD before running the admin seed.')
}

const adminEmails = ['nindyanv06@gmail.com', 'nindya.nova25@mhs.uinjkt.ac.id']

const payload = await getPayload({ config })

for (const email of adminEmails) {
  const existing = await payload.find({
    collection: 'admins',
    where: { email: { equals: email } },
    limit: 1,
    overrideAccess: true,
  })
  if (existing.docs.length) {
    console.info(`Admin account already exists: ${email}`)
    continue
  }
  const adminData = { email, password: seedPassword }
  await payload.create({
    collection: 'admins',
    data: adminData,
    overrideAccess: true,
  })
  console.info(`Created admin account: ${email}`)
}
