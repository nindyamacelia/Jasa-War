import config from '@payload-config'
import { getPayload, type AdminViewServerProps } from 'payload'
import { isAllowedAdminUser } from '@/lib/cms-access'
import {
  OrdersDashboardClient,
  type DashboardSummary,
  type OrderRow,
} from './OrdersDashboardClient'

const statuses = [
  ['received', 'Pesanan diterima'],
  ['verified', 'Data diverifikasi'],
  ['missed', 'Tiket missed'],
  ['secured', 'Tiket didapat'],
  ['payment', 'Menunggu pembayaran'],
  ['done', 'Selesai'],
] as const
const events = ['Meet & Greet', '2-Shot', 'Video Call', 'Konser'] as const

export async function OrdersDashboard({ initPageResult }: AdminViewServerProps) {
  const { req } = initPageResult
  if (!isAllowedAdminUser(req.user)) {
    return <main className="p-8 text-rose-700">Akses admin tidak diizinkan.</main>
  }

  const payload = await getPayload({ config })
  const counts = await Promise.all([
    payload.count({ collection: 'pesanan', overrideAccess: false, user: req.user }),
    ...statuses.map(([status]) =>
      payload.count({
        collection: 'pesanan',
        where: { status: { equals: status } },
        overrideAccess: false,
        user: req.user,
      }),
    ),
    ...events.map((event) =>
      payload.count({
        collection: 'pesanan',
        where: { event: { equals: event } },
        overrideAccess: false,
        user: req.user,
      }),
    ),
  ])
  const result = await payload.find({
    collection: 'pesanan',
    depth: 0,
    limit: 40,
    sort: '-createdAt',
    overrideAccess: false,
    user: req.user,
    select: {
      id: true,
      code: true,
      event: true,
      eventDate: true,
      status: true,
      fee: true,
      createdAt: true,
    },
  })

  const summary: DashboardSummary = {
    total: counts[0].totalDocs,
    statuses: statuses.map(([value, label], index) => ({
      value,
      label,
      count: counts[index + 1].totalDocs,
    })),
    events: events.map((label, index) => ({
      label,
      count: counts[index + statuses.length + 1].totalDocs,
    })),
  }
  const rows: OrderRow[] = result.docs.map((doc) => ({
    id: doc.id,
    code: doc.code ?? '',
    event: doc.event,
    eventDate: doc.eventDate,
    status: doc.status ?? 'received',
    fee: doc.fee ?? null,
    createdAt: doc.createdAt,
  }))

  return <OrdersDashboardClient initialRows={rows} initialSummary={summary} />
}
