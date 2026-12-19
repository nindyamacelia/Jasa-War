import config from '@payload-config'
import { getPayload } from 'payload'
import { decryptAccountPassword } from '@/lib/order-account-password'
import { isAllowedAdminUser } from '@/lib/cms-access'

const respond = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer' },
  })

export async function POST(request: Request) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  if (!isAllowedAdminUser(user)) return respond({ error: 'Akses ditolak.' }, 403)

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return respond({ error: 'Permintaan tidak valid.' }, 400)
  }
  if (
    !body ||
    typeof body !== 'object' ||
    !('id' in body) ||
    (typeof body.id !== 'string' && typeof body.id !== 'number')
  ) {
    return respond({ error: 'Pesanan tidak ditemukan.' }, 400)
  }

  const order = await payload.findByID({
    collection: 'pesanan',
    id: body.id,
    overrideAccess: false,
    user,
    depth: 0,
  })
  const customer: unknown = order.customer
  const encrypted =
    customer && typeof customer === 'object' && 'accountPassword' in customer
      ? customer.accountPassword
      : null
  if (typeof encrypted !== 'string' || !encrypted) {
    return respond({ error: 'Password tidak tersedia.' }, 404)
  }
  try {
    return respond({ password: decryptAccountPassword(encrypted) })
  } catch {
    return respond({ error: 'Password tidak dapat ditampilkan.' }, 500)
  }
}